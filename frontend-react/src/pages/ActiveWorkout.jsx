import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import StatCard from "../components/StatCard";
import RestTimer from "../components/RestTimer";
import LoadingSpinner from "../components/LoadingSpinner";
import { getRoutines } from "../services/routineService";
import { createWorkout } from "../services/workoutService";

const FALLBACK_ROUTINE = {
    id: 0,
    name: "Push Day Hypertrophy",
    day: "Monday",
    exercises: [
        { id: 101, name: "Barbell Bench Press", muscleGroup: "Chest", sets: 3, reps: 8, rest: 90 },
        { id: 102, name: "Incline Dumbbell Press", muscleGroup: "Chest", sets: 3, reps: 10, rest: 75 },
    ],
};

function buildInitialExercises(routine) {
    return (routine.exercises || []).map((ex) => {
        const setCount = Number(ex.sets) || 3;
        const setRows = [];
        for (let i = 1; i <= setCount; i++) {
            setRows.push({
                id: `${ex.id}-${i}`,
                setNumber: i,
                previous: `60 kg × ${ex.reps || 8}`,
                weight: 60,
                reps: Number(ex.reps) || 8,
                done: false,
            });
        }
        return {
            id: ex.id,
            name: ex.name,
            muscleGroup: ex.muscleGroup || "Chest",
            sets: setRows,
        };
    });
}

export default function ActiveWorkout() {
    const navigate = useNavigate();

    const [routines, setRoutines] = useState([]);
    const [routine, setRoutine] = useState(null);
    const [exerciseLogs, setExerciseLogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    const [elapsedSeconds, setElapsedSeconds] = useState(0);
    const [isTimerRunning, setIsTimerRunning] = useState(true);

    const fetchWorkoutRoutine = async () => {
        try {
            const apiRoutines = await getRoutines();
            setRoutines(apiRoutines);

            const saved = localStorage.getItem("activeRoutine");
            const selected = saved
                ? JSON.parse(saved)
                : apiRoutines[0] || FALLBACK_ROUTINE;

            setRoutine(selected);
            setExerciseLogs(buildInitialExercises(selected));
        } catch (err) {
            setError(
                err.message || "Could not load routines from the mock API server."
            );
            const saved = localStorage.getItem("activeRoutine");
            const fallback = saved ? JSON.parse(saved) : FALLBACK_ROUTINE;
            setRoutine(fallback);
            setExerciseLogs(buildInitialExercises(fallback));
        } finally {
            setLoading(false);
        }
    };

    const handleRetry = () => {
        setLoading(true);
        setError("");
        fetchWorkoutRoutine();
    };

    useEffect(() => {
        fetchWorkoutRoutine();
    }, []);

    useEffect(() => {
        if (!isTimerRunning || loading) return;
        const interval = setInterval(() => {
            setElapsedSeconds((prev) => prev + 1);
        }, 1000);
        return () => clearInterval(interval);
    }, [isTimerRunning, loading]);

    const handleSwitchRoutine = (routineId) => {
        const chosen = routines.find((r) => String(r.id) === routineId);
        if (!chosen) return;
        setRoutine(chosen);
        setExerciseLogs(buildInitialExercises(chosen));
        localStorage.setItem("activeRoutine", JSON.stringify(chosen));
        setElapsedSeconds(0);
    };

    const formatElapsed = (totalSeconds) => {
        const hrs = String(Math.floor(totalSeconds / 3600)).padStart(2, "0");
        const mins = String(Math.floor((totalSeconds % 3600) / 60)).padStart(2, "0");
        const secs = String(totalSeconds % 60).padStart(2, "0");
        return `${hrs}:${mins}:${secs}`;
    };

    const handleSetChange = (exerciseId, setId, field, value) => {
        setExerciseLogs(
            exerciseLogs.map((ex) => {
                if (ex.id !== exerciseId) return ex;
                return {
                    ...ex,
                    sets: ex.sets.map((s) => (s.id === setId ? { ...s, [field]: value } : s)),
                };
            })
        );
    };

    const handleAddSet = (exerciseId) => {
        setExerciseLogs(
            exerciseLogs.map((ex) => {
                if (ex.id !== exerciseId) return ex;
                const nextNum = ex.sets.length + 1;
                const lastSet = ex.sets[ex.sets.length - 1];
                return {
                    ...ex,
                    sets: [
                        ...ex.sets,
                        {
                            id: `${exerciseId}-${Date.now()}`,
                            setNumber: nextNum,
                            previous: "—",
                            weight: lastSet ? lastSet.weight : 40,
                            reps: lastSet ? lastSet.reps : 10,
                            done: false,
                        },
                    ],
                };
            })
        );
    };

    // Live workout stats
    const totalSets = exerciseLogs.reduce((sum, ex) => sum + ex.sets.length, 0);
    const completedSets = exerciseLogs.reduce(
        (sum, ex) => sum + ex.sets.filter((s) => s.done).length,
        0
    );
    const totalVolume = exerciseLogs.reduce(
        (sum, ex) =>
            sum +
            ex.sets
                .filter((s) => s.done)
                .reduce((sSum, s) => sSum + Number(s.weight || 0) * Number(s.reps || 0), 0),
        0
    );
    const estimatedCalories = completedSets * 30 + Math.floor(elapsedSeconds / 10);

    const handleFinishWorkout = async () => {
        if (!routine) return;

        const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
        const now = new Date();
        const todayShort = days[now.getDay()];
        const todayLabel = now.toLocaleDateString("en-US", { month: "short", day: "numeric" });
        const primaryMuscle = exerciseLogs[0]?.muscleGroup || "Chest";
        const durationMins = Math.max(1, Math.round(elapsedSeconds / 60));

        const workoutPayload = {
            name: routine.name,
            muscle: primaryMuscle,
            calories: Math.max(150, estimatedCalories),
            day: todayShort,
            duration: `${durationMins} min`,
            date: todayLabel,
        };

        setSaving(true);
        setError("");
        try {
            const savedWorkout = await createWorkout(workoutPayload);

            // Also sync localStorage so Dashboard & Profile stay up to date
            const savedHistory = localStorage.getItem("workoutHistory");
            const history = savedHistory ? JSON.parse(savedHistory) : [];
            localStorage.setItem("workoutHistory", JSON.stringify([...history, savedWorkout]));

            navigate("/dashboard");
        } catch (err) {
            setError(
                err.message || "Could not save workout to the server. Make sure the mock API is running."
            );
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="container mx-auto px-4 py-10 max-w-5xl">
                <LoadingSpinner message="Loading active workout..." />
            </div>
        );
    }

    return (
        <div className="container mx-auto px-4 py-6 space-y-6 max-w-5xl">
            {error && (
                <div
                    role="alert"
                    className="bg-red-100 dark:bg-red-900/60 text-red-900 dark:text-red-100 px-4 py-3 rounded-xl text-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                    <span>{error}</span>
                    <button
                        type="button"
                        onClick={handleRetry}
                        className="bg-red-800 hover:bg-red-900 text-white px-4 py-1.5 rounded-full text-xs font-semibold transition self-start sm:self-auto"
                    >
                        Retry
                    </button>
                </div>
            )}

            {/* Workout Header Banner */}
            <section className="bg-gray-300 dark:bg-gray-800 p-6 rounded-2xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4 shadow-sm transition">
                <div className="space-y-1">
                    <span className="inline-block text-xs font-bold uppercase tracking-wide bg-gray-800 text-white dark:bg-gray-200 dark:text-black px-3 py-1 rounded-full">
                        In Progress
                    </span>
                    <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white">
                        {routine?.name || "Workout Session"}
                    </h1>
                    <p className="text-sm text-gray-700 dark:text-gray-400">
                        Scheduled: {routine?.day || "Today"}
                    </p>

                    {routines.length > 1 && (
                        <div className="pt-1">
                            <label htmlFor="switch-routine" className="sr-only">
                                Switch Routine
                            </label>
                            <select
                                id="switch-routine"
                                value={String(routine?.id || "")}
                                onChange={(e) => handleSwitchRoutine(e.target.value)}
                                className="text-xs px-3 py-1.5 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white border border-gray-400 dark:border-gray-600"
                            >
                                {routines.map((r) => (
                                    <option key={r.id} value={r.id}>
                                        Switch routine: {r.name}
                                    </option>
                                ))}
                            </select>
                        </div>
                    )}
                </div>

                <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
                    <div className="bg-gray-100 dark:bg-gray-700 px-4 py-2 rounded-xl text-center">
                        <p className="text-xs text-gray-600 dark:text-gray-300 font-semibold">Elapsed</p>
                        <p
                            role="timer"
                            aria-live="polite"
                            className="text-xl font-extrabold font-mono text-gray-900 dark:text-white"
                        >
                            {formatElapsed(elapsedSeconds)}
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={() => setIsTimerRunning(!isTimerRunning)}
                        className="bg-gray-400 hover:bg-gray-500 text-black dark:bg-gray-700 dark:hover:bg-gray-600 dark:text-white px-4 py-3 rounded-full text-sm font-semibold transition"
                    >
                        {isTimerRunning ? "Pause" : "Resume"}
                    </button>

                    <button
                        type="button"
                        disabled={saving}
                        onClick={handleFinishWorkout}
                        className="flex-1 md:flex-initial bg-gray-800 hover:bg-black text-white dark:bg-gray-200 dark:hover:bg-white dark:text-black px-6 py-3 rounded-full text-sm font-bold transition disabled:opacity-50"
                    >
                        {saving ? "Saving..." : "✓ Finish Workout"}
                    </button>
                </div>
            </section>

            {/* Live Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <StatCard
                    title="Sets Completed"
                    value={`${completedSets} / ${totalSets}`}
                    icon="✅"
                />
                <StatCard
                    title="Total Volume"
                    value={totalVolume.toLocaleString()}
                    unit="kg"
                    icon="🏋️"
                />
                <StatCard
                    title="Estimated Burn"
                    value={estimatedCalories}
                    unit="kcal"
                    icon="🔥"
                />
            </div>

            {/* Rest Timer Widget */}
            <RestTimer initialSeconds={90} />

            {/* Exercise Set Tables */}
            <section className="space-y-4">
                {exerciseLogs.length === 0 ? (
                    <div className="bg-gray-200 dark:bg-gray-800 rounded-2xl p-8 text-center">
                        <p className="text-sm text-gray-700 dark:text-gray-300">
                            No exercises in this routine yet. Add exercises in the Routine Builder.
                        </p>
                    </div>
                ) : (
                    exerciseLogs.map((exercise) => {
                        const doneCount = exercise.sets.filter((s) => s.done).length;
                        return (
                            <div
                                key={exercise.id}
                                className="bg-gray-300 dark:bg-gray-800 p-5 rounded-2xl space-y-4 shadow-sm transition"
                            >
                                <div className="flex flex-wrap justify-between items-center gap-2 border-b border-gray-400 dark:border-gray-700 pb-2">
                                    <div>
                                        <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                                            {exercise.name}
                                        </h2>
                                        <p className="text-xs text-gray-700 dark:text-gray-400">
                                            {exercise.muscleGroup} · {doneCount} of {exercise.sets.length} sets completed
                                        </p>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => handleAddSet(exercise.id)}
                                        className="bg-gray-400 hover:bg-gray-500 text-black dark:bg-gray-700 dark:hover:bg-gray-600 dark:text-white px-3 py-1.5 rounded-full text-xs font-semibold transition"
                                    >
                                        + Add Set
                                    </button>
                                </div>

                                <div className="overflow-x-auto">
                                    <table className="w-full text-left border-collapse text-sm">
                                        <thead>
                                            <tr className="border-b border-gray-400 dark:border-gray-700 text-xs uppercase text-gray-700 dark:text-gray-300">
                                                <th scope="col" className="py-2 pr-3">Set</th>
                                                <th scope="col" className="py-2 px-3">Previous</th>
                                                <th scope="col" className="py-2 px-3">Weight (kg)</th>
                                                <th scope="col" className="py-2 px-3">Reps</th>
                                                <th scope="col" className="py-2 pl-3 text-center">Done</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-400/50 dark:divide-gray-700">
                                            {exercise.sets.map((setRow) => (
                                                <tr
                                                    key={setRow.id}
                                                    className={setRow.done ? "bg-gray-200/70 dark:bg-gray-700/50" : ""}
                                                >
                                                    <th scope="row" className="py-3 pr-3 font-bold text-gray-900 dark:text-white">
                                                        {setRow.setNumber}
                                                    </th>
                                                    <td className="py-3 px-3 text-xs text-gray-700 dark:text-gray-300 whitespace-nowrap">
                                                        {setRow.previous}
                                                    </td>
                                                    <td className="py-3 px-3">
                                                        <input
                                                            type="number"
                                                            min="0"
                                                            aria-label={`Weight for ${exercise.name} set ${setRow.setNumber}`}
                                                            value={setRow.weight}
                                                            onChange={(e) =>
                                                                handleSetChange(exercise.id, setRow.id, "weight", e.target.value)
                                                            }
                                                            className="w-20 px-2.5 py-1.5 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white border border-gray-400 dark:border-gray-600"
                                                        />
                                                    </td>
                                                    <td className="py-3 px-3">
                                                        <input
                                                            type="number"
                                                            min="0"
                                                            aria-label={`Reps for ${exercise.name} set ${setRow.setNumber}`}
                                                            value={setRow.reps}
                                                            onChange={(e) =>
                                                                handleSetChange(exercise.id, setRow.id, "reps", e.target.value)
                                                            }
                                                            className="w-16 px-2.5 py-1.5 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white border border-gray-400 dark:border-gray-600"
                                                        />
                                                    </td>
                                                    <td className="py-3 pl-3 text-center">
                                                        <input
                                                            type="checkbox"
                                                            aria-label={`Mark ${exercise.name} set ${setRow.setNumber} complete`}
                                                            checked={setRow.done}
                                                            onChange={(e) =>
                                                                handleSetChange(exercise.id, setRow.id, "done", e.target.checked)
                                                            }
                                                            className="w-6 h-6 accent-gray-800 cursor-pointer"
                                                        />
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        );
                    })
                )}
            </section>
        </div>
    );
}
