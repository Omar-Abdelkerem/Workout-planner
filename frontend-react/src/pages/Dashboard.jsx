import { useState, useEffect } from "react";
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

const DEFAULT_WORKOUTS = [
    { id: 1, name: "Bench Press", muscle: "Chest", calories: 320, day: "Mon" },
    { id: 2, name: "Pull Ups", muscle: "Back", calories: 280, day: "Tue" },
    { id: 3, name: "Squats", muscle: "Legs", calories: 450, day: "Wed" },
    { id: 4, name: "Running", muscle: "Cardio", calories: 500, day: "Thu" },
    { id: 5, name: "Shoulder Press", muscle: "Shoulders", calories: 260, day: "Fri" },
];

const PIE_COLORS = ["#4B5563", "#1F2937", "#9CA3AF", "#6B7280", "#374151"];

export default function Dashboard() {
    const [workouts, setWorkouts] = useState(() => {
        const saved = localStorage.getItem("workoutHistory");
        return saved ? JSON.parse(saved) : DEFAULT_WORKOUTS;
    });

    useEffect(() => {
        localStorage.setItem("workoutHistory", JSON.stringify(workouts));
    }, [workouts]);

    const totalCalories = workouts.reduce((sum, item) => sum + item.calories, 0);
    const totalWorkouts = workouts.length;
    const dailyStreak = workouts.length > 0 ? Math.min(workouts.length, 7) : 0;

    const days = ["Sat", "Sun", "Mon", "Tue", "Wed", "Thu", "Fri"];
    const barData = days.map((day) => {
        const dayCalories = workouts
            .filter((w) => w.day === day)
            .reduce((sum, w) => sum + w.calories, 0);
        return { day, calories: dayCalories };
    });

    const muscleCounts = workouts.reduce((acc, w) => {
        acc[w.muscle] = (acc[w.muscle] || 0) + 1;
        return acc;
    }, {});
    const pieData = Object.keys(muscleCounts).map((muscle) => ({
        name: muscle,
        value: muscleCounts[muscle],
    }));

    const handleQuickLog = () => {
        const muscles = ["Chest", "Back", "Legs", "Cardio"];
        const randomMuscle = muscles[Math.floor(Math.random() * muscles.length)];
        const randomDay = days[Math.floor(Math.random() * days.length)];
        const newWorkout = {
            id: Date.now(),
            name: `${randomMuscle} Session`,
            muscle: randomMuscle,
            calories: Math.floor(Math.random() * 200) + 200,
            day: randomDay,
        };
        setWorkouts([...workouts, newWorkout]);
    };

    const todayDate = new Date().toLocaleDateString("en-US", {
        weekday: "long",
        year: "numeric",
        month: "short",
        day: "numeric",
    });

    const userName = localStorage.getItem("userName") || "Athlete";

    return (
        <div className="container mx-auto px-4 py-6 space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h2 className="text-2xl md:text-3xl font-bold flex items-center gap-2 dark:text-white">
                        Hello, {userName} <span className="text-lg">👤</span>
                    </h2>
                    <p className="text-sm text-gray-500 dark:text-gray-400">{todayDate}</p>
                </div>

                <button
                    onClick={handleQuickLog}
                    className="bg-gray-800 hover:bg-black text-white dark:bg-gray-200 dark:text-black px-4 py-2 rounded-full text-sm font-semibold transition"
                >
                    + Log Quick Workout
                </button>
            </div>

            <h3 className="text-xl md:text-2xl font-bold text-center md:text-left dark:text-white">
                Your daily progress
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <StatCard
                    title="Total calories burned"
                    value={totalCalories}
                    unit="kcal"
                    icon="🔥"
                />
                <StatCard
                    title="Daily Streak"
                    value={dailyStreak}
                    unit="days"
                    icon="⚡"
                />
                <StatCard
                    title="Total workouts done"
                    value={totalWorkouts}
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
                </div>

                <div className="flex flex-col gap-4">
                    <div className="bg-gray-300 dark:bg-gray-800 p-6 rounded-2xl flex-grow flex flex-col justify-between">
                        <div>
                            <h4 className="font-bold text-lg dark:text-white">Muscle Distribution</h4>
                            <p className="text-xs text-gray-600 dark:text-gray-400">Workouts by muscle group</p>
                        </div>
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
                                        {pieData.map((_, index) => (
                                            <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                                        ))}
                                    </Pie>
                                    <Tooltip />
                                    <Legend wrapperStyle={{ fontSize: "12px" }} />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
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
        </div>
    );
}