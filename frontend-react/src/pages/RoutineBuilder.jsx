import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import RoutineCard from "../components/RoutineCard";
import exercisesData from "../data/exercises.json";

const DEFAULT_ROUTINES = [
    {
        id: 1,
        name: "Push Day Hypertrophy",
        day: "Monday",
        notes: "Warm up shoulders before heavy pressing. Rest 90s on compound lifts.",
        exercises: [
            { id: 101, name: "Barbell Bench Press", muscleGroup: "Chest", sets: 4, reps: 8, rest: 90 },
            { id: 102, name: "Incline Dumbbell Press", muscleGroup: "Chest", sets: 3, reps: 10, rest: 75 },
            { id: 103, name: "Tricep Rope Pushdown", muscleGroup: "Arms", sets: 3, reps: 12, rest: 60 },
        ],
    },
    {
        id: 2,
        name: "Pull Day Strength",
        day: "Tuesday",
        notes: "Control the lowering phase on every rep.",
        exercises: [
            { id: 201, name: "Pull-Up", muscleGroup: "Back", sets: 4, reps: 8, rest: 90 },
            { id: 202, name: "Barbell Row", muscleGroup: "Back", sets: 3, reps: 10, rest: 75 },
        ],
    },
    {
        id: 3,
        name: "Legs & Core Blast",
        day: "Thursday",
        notes: "Keep your core braced and knees aligned.",
        exercises: [
            { id: 301, name: "Barbell Squat", muscleGroup: "Legs", sets: 4, reps: 8, rest: 120 },
            { id: 302, name: "Plank", muscleGroup: "Core", sets: 3, reps: 60, rest: 45 },
        ],
    },
];

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

export default function RoutineBuilder() {
    const navigate = useNavigate();

    const [savedRoutines, setSavedRoutines] = useState(() => {
        const saved = localStorage.getItem("savedRoutines");
        return saved ? JSON.parse(saved) : DEFAULT_ROUTINES;
    });

    const [editingId, setEditingId] = useState(null);
    const [routineName, setRoutineName] = useState("");
    const [day, setDay] = useState("Monday");
    const [notes, setNotes] = useState("");
    const [exercises, setExercises] = useState([
        { id: 1, name: "Barbell Bench Press", muscleGroup: "Chest", sets: 4, reps: 8, rest: 90 },
    ]);

    const [selectedExerciseId, setSelectedExerciseId] = useState(String(exercisesData[0]?.id || ""));
    const [errors, setErrors] = useState({});
    const [statusMessage, setStatusMessage] = useState("");

    useEffect(() => {
        localStorage.setItem("savedRoutines", JSON.stringify(savedRoutines));
    }, [savedRoutines]);

    const handleAddExercise = () => {
        const chosen = exercisesData.find((ex) => String(ex.id) === selectedExerciseId);
        if (!chosen) return;

        setExercises([
            ...exercises,
            {
                id: Date.now(),
                name: chosen.name,
                muscleGroup: chosen.muscleGroup,
                sets: 3,
                reps: 10,
                rest: 60,
            },
        ]);
    };

    const handleUpdateExercise = (id, field, value) => {
        setExercises(
            exercises.map((ex) => (ex.id === id ? { ...ex, [field]: value } : ex))
        );
    };

    const handleRemoveExercise = (id) => {
        setExercises(exercises.filter((ex) => ex.id !== id));
    };

    const handleMoveExercise = (index, direction) => {
        const targetIndex = index + direction;
        if (targetIndex < 0 || targetIndex >= exercises.length) return;

        const updated = [...exercises];
        const temp = updated[index];
        updated[index] = updated[targetIndex];
        updated[targetIndex] = temp;
        setExercises(updated);
    };

    const validateForm = () => {
        const newErrors = {};

        if (!routineName.trim()) {
            newErrors.routineName = "Routine name is required.";
        } else if (routineName.trim().length < 3) {
            newErrors.routineName = "Routine name must be at least 3 characters.";
        }

        if (exercises.length === 0) {
            newErrors.exercises = "Please add at least one exercise to the routine.";
        } else {
            const invalidRow = exercises.some(
                (ex) => Number(ex.sets) < 1 || Number(ex.reps) < 1 || Number(ex.rest) < 0
            );
            if (invalidRow) {
                newErrors.exercises = "Sets and reps must be at least 1, and rest cannot be negative.";
            }
        }

        return newErrors;
    };

    const resetForm = () => {
        setEditingId(null);
        setRoutineName("");
        setDay("Monday");
        setNotes("");
        setExercises([
            { id: Date.now(), name: "Barbell Bench Press", muscleGroup: "Chest", sets: 4, reps: 8, rest: 90 },
        ]);
        setErrors({});
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const formErrors = validateForm();
        setErrors(formErrors);

        if (Object.keys(formErrors).length > 0) return;

        const cleanedExercises = exercises.map((ex) => ({
            ...ex,
            sets: Number(ex.sets),
            reps: Number(ex.reps),
            rest: Number(ex.rest),
        }));

        if (editingId) {
            setSavedRoutines(
                savedRoutines.map((r) =>
                    r.id === editingId
                        ? { ...r, name: routineName.trim(), day, notes: notes.trim(), exercises: cleanedExercises }
                        : r
                )
            );
            setStatusMessage(`Updated "${routineName.trim()}" successfully.`);
        } else {
            const newRoutine = {
                id: Date.now(),
                name: routineName.trim(),
                day,
                notes: notes.trim(),
                exercises: cleanedExercises,
            };
            setSavedRoutines([newRoutine, ...savedRoutines]);
            setStatusMessage(`Saved "${newRoutine.name}" to your routines.`);
        }

        resetForm();
    };

    const handleEditRoutine = (routine) => {
        setEditingId(routine.id);
        setRoutineName(routine.name);
        setDay(routine.day);
        setNotes(routine.notes || "");
        setExercises(routine.exercises.map((ex) => ({ ...ex })));
        setErrors({});
        setStatusMessage("");
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const handleDeleteRoutine = (id) => {
        setSavedRoutines(savedRoutines.filter((r) => r.id !== id));
        if (editingId === id) resetForm();
    };

    const handleStartRoutine = (routine) => {
        localStorage.setItem("activeRoutine", JSON.stringify(routine));
        navigate("/workout");
    };

    return (
        <div className="container mx-auto px-4 py-6 space-y-8 max-w-5xl">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white">
                        Routine Builder
                    </h1>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                        Create, edit, and organize your custom workout routines.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={() => navigate("/workout")}
                    className="bg-gray-800 hover:bg-black text-white dark:bg-gray-200 dark:hover:bg-white dark:text-black px-5 py-2.5 rounded-full text-sm font-semibold transition"
                >
                    ▶ Launch Active Workout
                </button>
            </div>

            {statusMessage && (
                <div
                    role="status"
                    className="bg-green-100 dark:bg-green-900 text-green-900 dark:text-green-100 px-4 py-3 rounded-xl text-sm font-medium"
                >
                    {statusMessage}
                </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="space-y-6">
                {/* Routine Details Card */}
                <section className="bg-gray-300 dark:bg-gray-800 p-6 rounded-2xl space-y-4 shadow-sm transition">
                    <h2 className="text-lg font-bold text-gray-900 dark:text-white border-b border-gray-400 dark:border-gray-700 pb-2">
                        {editingId ? "Edit Routine Details" : "Routine Details"}
                    </h2>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label
                                htmlFor="routine-name"
                                className="block text-sm font-semibold text-gray-900 dark:text-gray-200 mb-1"
                            >
                                Routine Name
                            </label>
                            <input
                                id="routine-name"
                                type="text"
                                value={routineName}
                                onChange={(e) => setRoutineName(e.target.value)}
                                placeholder="e.g., Push Day Hypertrophy"
                                className="w-full px-4 py-2.5 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white border border-gray-400 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-gray-800"
                            />
                            {errors.routineName && (
                                <p role="alert" className="text-red-700 dark:text-red-400 text-xs font-medium mt-1">
                                    {errors.routineName}
                                </p>
                            )}
                        </div>

                        <div>
                            <label
                                htmlFor="routine-day"
                                className="block text-sm font-semibold text-gray-900 dark:text-gray-200 mb-1"
                            >
                                Assigned Day
                            </label>
                            <select
                                id="routine-day"
                                value={day}
                                onChange={(e) => setDay(e.target.value)}
                                className="w-full px-4 py-2.5 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white border border-gray-400 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-gray-800"
                            >
                                {DAYS.map((d) => (
                                    <option key={d} value={d}>
                                        {d}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div>
                        <label
                            htmlFor="routine-notes"
                            className="block text-sm font-semibold text-gray-900 dark:text-gray-200 mb-1"
                        >
                            Notes & Coaching Tips
                        </label>
                        <textarea
                            id="routine-notes"
                            rows="2"
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                            placeholder="Warmup instructions, tempo, or focus points..."
                            className="w-full px-4 py-2.5 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white border border-gray-400 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-gray-800"
                        />
                    </div>
                </section>

                {/* Ordered Exercise List Card */}
                <section className="bg-gray-300 dark:bg-gray-800 p-6 rounded-2xl space-y-4 shadow-sm transition">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-gray-400 dark:border-gray-700 pb-3">
                        <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                            Exercises ({exercises.length})
                        </h2>

                        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                            <select
                                aria-label="Select exercise to add"
                                value={selectedExerciseId}
                                onChange={(e) => setSelectedExerciseId(e.target.value)}
                                className="flex-1 sm:flex-initial px-3 py-2 rounded-xl bg-white dark:bg-gray-700 text-sm text-gray-900 dark:text-white border border-gray-400 dark:border-gray-600"
                            >
                                {exercisesData.map((ex) => (
                                    <option key={ex.id} value={ex.id}>
                                        {ex.name} ({ex.muscleGroup})
                                    </option>
                                ))}
                            </select>
                            <button
                                type="button"
                                onClick={handleAddExercise}
                                className="bg-gray-800 hover:bg-black text-white dark:bg-gray-200 dark:hover:bg-white dark:text-black px-4 py-2 rounded-full text-xs font-semibold transition"
                            >
                                + Add Exercise
                            </button>
                        </div>
                    </div>

                    {errors.exercises && (
                        <p role="alert" className="text-red-700 dark:text-red-400 text-xs font-medium">
                            {errors.exercises}
                        </p>
                    )}

                    {exercises.length === 0 ? (
                        <p className="text-sm text-gray-700 dark:text-gray-400 text-center py-4">
                            No exercises added yet. Pick one above and click "+ Add Exercise".
                        </p>
                    ) : (
                        <div className="space-y-3">
                            {exercises.map((ex, index) => (
                                <div
                                    key={ex.id}
                                    className="bg-gray-100 dark:bg-gray-700 p-4 rounded-xl border border-gray-400 dark:border-gray-600 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                                >
                                    <div className="flex items-center gap-3">
                                        <div className="flex flex-col gap-1">
                                            <button
                                                type="button"
                                                onClick={() => handleMoveExercise(index, -1)}
                                                disabled={index === 0}
                                                aria-label={`Move ${ex.name} up`}
                                                className="text-xs px-2 py-0.5 rounded bg-gray-300 dark:bg-gray-600 disabled:opacity-40"
                                            >
                                                ▲
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => handleMoveExercise(index, 1)}
                                                disabled={index === exercises.length - 1}
                                                aria-label={`Move ${ex.name} down`}
                                                className="text-xs px-2 py-0.5 rounded bg-gray-300 dark:bg-gray-600 disabled:opacity-40"
                                            >
                                                ▼
                                            </button>
                                        </div>

                                        <div>
                                            <p className="font-bold text-gray-900 dark:text-white">{ex.name}</p>
                                            <span className="inline-block text-xs font-semibold bg-gray-300 dark:bg-gray-600 text-gray-800 dark:text-gray-200 px-2 py-0.5 rounded-full mt-1">
                                                {ex.muscleGroup}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-3 sm:flex items-center gap-3">
                                        <div>
                                            <label
                                                htmlFor={`sets-${ex.id}`}
                                                className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1"
                                            >
                                                Sets
                                            </label>
                                            <input
                                                id={`sets-${ex.id}`}
                                                type="number"
                                                min="1"
                                                max="20"
                                                value={ex.sets}
                                                onChange={(e) => handleUpdateExercise(ex.id, "sets", e.target.value)}
                                                className="w-full sm:w-20 px-3 py-1.5 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white border border-gray-400 dark:border-gray-600 text-sm"
                                            />
                                        </div>

                                        <div>
                                            <label
                                                htmlFor={`reps-${ex.id}`}
                                                className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1"
                                            >
                                                Reps
                                            </label>
                                            <input
                                                id={`reps-${ex.id}`}
                                                type="number"
                                                min="1"
                                                max="100"
                                                value={ex.reps}
                                                onChange={(e) => handleUpdateExercise(ex.id, "reps", e.target.value)}
                                                className="w-full sm:w-20 px-3 py-1.5 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white border border-gray-400 dark:border-gray-600 text-sm"
                                            />
                                        </div>

                                        <div>
                                            <label
                                                htmlFor={`rest-${ex.id}`}
                                                className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1"
                                            >
                                                Rest (s)
                                            </label>
                                            <input
                                                id={`rest-${ex.id}`}
                                                type="number"
                                                min="0"
                                                max="600"
                                                step="15"
                                                value={ex.rest}
                                                onChange={(e) => handleUpdateExercise(ex.id, "rest", e.target.value)}
                                                className="w-full sm:w-20 px-3 py-1.5 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white border border-gray-400 dark:border-gray-600 text-sm"
                                            />
                                        </div>

                                        <button
                                            type="button"
                                            onClick={() => handleRemoveExercise(ex.id)}
                                            aria-label={`Remove ${ex.name}`}
                                            className="col-span-3 sm:col-span-1 sm:mt-5 bg-gray-300 hover:bg-red-200 text-red-800 dark:bg-gray-600 dark:hover:bg-red-900 dark:text-red-200 px-3 py-2 rounded-lg text-xs font-bold transition"
                                        >
                                            Remove
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    <div className="flex flex-wrap justify-end gap-3 pt-4 border-t border-gray-400 dark:border-gray-700">
                        <button
                            type="button"
                            onClick={resetForm}
                            className="bg-gray-400 hover:bg-gray-500 text-black dark:bg-gray-700 dark:hover:bg-gray-600 dark:text-white px-5 py-2.5 rounded-full text-sm font-semibold transition"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="bg-gray-800 hover:bg-black text-white dark:bg-gray-200 dark:hover:bg-white dark:text-black px-6 py-2.5 rounded-full text-sm font-semibold transition"
                        >
                            {editingId ? "Update Routine" : "Save Routine"}
                        </button>
                    </div>
                </section>
            </form>

            {/* Saved Routines List */}
            <section className="space-y-4">
                <h2 className="text-xl md:text-2xl font-bold text-gray-900 dark:text-white">
                    Saved Routines ({savedRoutines.length})
                </h2>

                {savedRoutines.length === 0 ? (
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                        You have no saved routines yet. Create one using the form above!
                    </p>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {savedRoutines.map((routine) => (
                            <RoutineCard
                                key={routine.id}
                                routine={routine}
                                onEdit={handleEditRoutine}
                                onDelete={handleDeleteRoutine}
                                onStart={handleStartRoutine}
                            />
                        ))}
                    </div>
                )}
            </section>
        </div>
    );
}
