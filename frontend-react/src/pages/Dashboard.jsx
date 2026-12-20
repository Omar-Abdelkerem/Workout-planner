import { useMemo, useCallback } from "react";
import { Link } from "react-router-dom";
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    Tooltip,
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell,
    Legend,
} from "recharts";
import StatCard from "../components/StatCard";
import LoadingSpinner from "../components/LoadingSpinner";
import { useWorkouts } from "../context/WorkoutContext";

const DAYS = ["Sat", "Sun", "Mon", "Tue", "Wed", "Thu", "Fri"];
const MUSCLES = ["Chest", "Back", "Legs", "Cardio", "Shoulders", "Arms"];
const PIE_COLORS = ["#4B5563", "#1F2937", "#9CA3AF", "#6B7280", "#374151", "#D1D5DB"];

export default function Dashboard() {
    const {
        workouts,
        loadingWorkouts,
        workoutsError,
        fetchWorkouts,
        addWorkout,
        stats,
        userProfile,
    } = useWorkouts();

    const barData = useMemo(() => {
        return DAYS.map((day) => {
            const dayCalories = workouts
                .filter((w) => w.day === day)
                .reduce((sum, w) => sum + (Number(w.calories) || 0), 0);
            return { day, calories: dayCalories };
        });
    }, [workouts]);

    const pieData = useMemo(() => {
        const muscleCounts = workouts.reduce((acc, w) => {
            const muscle = w.muscle || "Other";
            acc[muscle] = (acc[muscle] || 0) + 1;
            return acc;
        }, {});
        return Object.keys(muscleCounts).map((muscle) => ({
            name: muscle,
            value: muscleCounts[muscle],
        }));
    }, [workouts]);

    const todayDate = useMemo(
        () =>
            new Date().toLocaleDateString("en-US", {
                weekday: "long",
                year: "numeric",
                month: "short",
                day: "numeric",
            }),
        []
    );

    const handleQuickLog = useCallback(async () => {
        const randomMuscle = MUSCLES[Math.floor(Math.random() * MUSCLES.length)];
        const randomDay = DAYS[Math.floor(Math.random() * DAYS.length)];
        const newWorkout = {
            name: `${randomMuscle} Session`,
            muscle: randomMuscle,
            calories: Math.floor(Math.random() * 200) + 200,
            day: randomDay,
            duration: `${Math.floor(Math.random() * 25) + 25} min`,
            date: new Date().toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
            }),
        };
        await addWorkout(newWorkout);
    }, [addWorkout]);

    const userName = userProfile?.name || localStorage.getItem("userName") || "Athlete";

    return (
        <div className="container mx-auto px-4 py-6 space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h2 className="text-2xl md:text-3xl font-bold flex items-center gap-2 dark:text-white">
                        Hello, {userName} <span aria-hidden="true" className="text-lg">👤</span>
                    </h2>
                    <p className="text-sm text-gray-500 dark:text-gray-400">{todayDate}</p>
                </div>

                <button
                    type="button"
                    onClick={handleQuickLog}
                    disabled={loadingWorkouts}
                    className="bg-gray-800 hover:bg-black disabled:opacity-50 text-white dark:bg-gray-200 dark:hover:bg-white dark:text-black px-4 py-2 rounded-full text-sm font-semibold transition cursor-pointer"
                >
                    + Log Quick Workout
                </button>
            </div>

            {workoutsError && (
                <div
                    role="alert"
                    className="bg-red-100 dark:bg-red-900/30 border border-red-300 dark:border-red-700 text-red-800 dark:text-red-200 px-4 py-3 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                    <p className="text-sm font-medium">{workoutsError}</p>
                    <button
                        type="button"
                        onClick={fetchWorkouts}
                        className="bg-red-700 hover:bg-red-800 text-white text-xs font-semibold px-4 py-1.5 rounded-full transition cursor-pointer shrink-0"
                    >
                        Retry
                    </button>
                </div>
            )}

            <h3 className="text-xl md:text-2xl font-bold text-center md:text-left dark:text-white">
                Your daily progress
            </h3>

            {loadingWorkouts ? (
                <LoadingSpinner message="Loading dashboard data..." />
            ) : (
                <>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <StatCard
                            title="Total calories burned"
                            value={stats.totalCalories}
                            unit="kcal"
                            icon="🔥"
                        />
                        <StatCard
                            title="Daily Streak"
                            value={stats.dailyStreak}
                            unit="days"
                            icon="⚡"
                        />
                        <StatCard
                            title="Total workouts done"
                            value={stats.totalWorkouts}
                            unit="workouts"
                            icon="💪"
                        />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="md:col-span-2 bg-gray-300 dark:bg-gray-800 p-6 rounded-2xl flex flex-col justify-between">
                            <div className="mb-4">
                                <h4 className="font-bold text-lg dark:text-white">Weekly Calories Burned</h4>
                                <p className="text-xs text-gray-600 dark:text-gray-400">Calories burned per day</p>
                            </div>
                            {workouts.length === 0 ? (
                                <div className="h-56 flex flex-col items-center justify-center text-sm text-gray-600 dark:text-gray-400 gap-2">
                                    <p>No workouts logged yet.</p>
                                    <button
                                        type="button"
                                        onClick={handleQuickLog}
                                        className="text-xs font-semibold underline cursor-pointer"
                                    >
                                        Log your first workout
                                    </button>
                                </div>
                            ) : (
                                <div className="w-full h-56">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <BarChart data={barData}>
                                            <XAxis dataKey="day" stroke="#6B7280" />
                                            <YAxis stroke="#6B7280" />
                                            <Tooltip />
                                            <Bar dataKey="calories" fill="#374151" radius={[6, 6, 0, 0]} />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>
                            )}
                        </div>

                        <div className="flex flex-col gap-4">
                            <div className="bg-gray-300 dark:bg-gray-800 p-6 rounded-2xl flex-grow flex flex-col justify-between">
                                <div>
                                    <h4 className="font-bold text-lg dark:text-white">Muscle Distribution</h4>
                                    <p className="text-xs text-gray-600 dark:text-gray-400">Workouts by muscle group</p>
                                </div>
                                {pieData.length === 0 ? (
                                    <div className="h-44 flex items-center justify-center text-sm text-gray-600 dark:text-gray-400">
                                        No data to display yet.
                                    </div>
                                ) : (
                                    <div className="w-full h-44">
                                        <ResponsiveContainer width="100%" height="100%">
                                            <PieChart>
                                                <Pie
                                                    data={pieData}
                                                    dataKey="value"
                                                    nameKey="name"
                                                    cx="50%"
                                                    cy="50%"
                                                    outerRadius={55}
                                                >
                                                    {pieData.map((entry, index) => (
                                                        <Cell
                                                            key={`cell-${entry.name}`}
                                                            fill={PIE_COLORS[index % PIE_COLORS.length]}
                                                        />
                                                    ))}
                                                </Pie>
                                                <Tooltip />
                                                <Legend wrapperStyle={{ fontSize: "12px" }} />
                                            </PieChart>
                                        </ResponsiveContainer>
                                    </div>
                                )}
                            </div>

                            <div className="bg-gray-100 dark:bg-gray-800 border-2 border-dashed border-gray-300 dark:border-gray-600 p-4 rounded-2xl text-center space-y-2">
                                <h4 className="font-bold dark:text-white">Start now!</h4>
                                <Link
                                    to="/exercises"
                                    className="inline-block bg-gray-400 hover:bg-gray-500 text-black px-4 py-1.5 rounded-full text-xs font-semibold transition"
                                >
                                    Browse exercises
                                </Link>
                            </div>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}