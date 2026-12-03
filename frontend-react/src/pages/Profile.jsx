import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

const DEFAULT_HISTORY = [
    { id: 1, name: "Bench Press", muscle: "Chest", calories: 320, day: "Mon", duration: "40 min", date: "Dec 1" },
    { id: 2, name: "Pull Ups", muscle: "Back", calories: 280, day: "Tue", duration: "35 min", date: "Dec 2" },
    { id: 3, name: "Leg Day", muscle: "Legs", calories: 450, day: "Wed", duration: "45 min", date: "Dec 3" },
];

export default function Profile() {
    const navigate = useNavigate();

    const [userStats, setUserStats] = useState(() => {
        const saved = localStorage.getItem("userProfile");
        return saved
            ? JSON.parse(saved)
            : { name: "Athlete", age: 22, weight: 75, height: 178, memberSince: "October 2026" };
    });

    const [isEditing, setIsEditing] = useState(false);

    const [history] = useState(() => {
        const saved = localStorage.getItem("workoutHistory");
        return saved ? JSON.parse(saved) : DEFAULT_HISTORY;
    });

    useEffect(() => {
        localStorage.setItem("userProfile", JSON.stringify(userStats));
        localStorage.setItem("userName", userStats.name);
    }, [userStats]);

    const heightInMeters = userStats.height / 100;
    const bmi = heightInMeters > 0 ? (userStats.weight / (heightInMeters * heightInMeters)).toFixed(1) : "0.0";

    const handleExportCSV = () => {
        const headers = ["Workout Name,Muscle Group,Calories,Day"];
        const rows = history.map((w) => `${w.name},${w.muscle},${w.calories},${w.day || "N/A"}`);
        const csvContent = "data:text/csv;charset=utf-8," + [headers, ...rows].join("\n");

        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", "workout_history.csv");
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const handleLogout = () => {
        navigate("/login");
    };

    return (
        <div className="container mx-auto px-4 py-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-6">
                    <div className="bg-gray-300 dark:bg-gray-800 p-6 rounded-3xl relative space-y-6 shadow-sm transition">
                        <button
                            onClick={() => setIsEditing(!isEditing)}
                            title={isEditing ? "Save Profile" : "Edit Profile"}
                            className="absolute top-4 right-4 text-lg bg-gray-200 dark:bg-gray-700 px-3 py-1 rounded-full hover:bg-gray-400 transition"
                        >
                            {isEditing ? "💾 Save" : "✏️"}
                        </button>

                        <div className="flex items-center space-x-4">
                            <div className="w-16 h-16 bg-gray-400 dark:bg-gray-700 rounded-full flex items-center justify-center text-3xl">
                                👤
                            </div>
                            <div>
                                {isEditing ? (
                                    <input
                                        type="text"
                                        value={userStats.name}
                                        onChange={(e) => setUserStats({ ...userStats, name: e.target.value })}
                                        className="text-lg font-bold px-2 py-1 rounded bg-white dark:bg-gray-700 dark:text-white border border-gray-400"
                                    />
                                ) : (
                                    <h2 className="text-xl font-bold dark:text-white">Hello, {userStats.name}</h2>
                                )}
                                <p className="text-xs text-gray-600 dark:text-gray-400">Active Athlete</p>
                            </div>
                        </div>

                        {/* Body Stats */}
                        <div className="grid grid-cols-4 gap-2 text-center text-sm font-semibold py-3 border-t border-b border-gray-400 dark:border-gray-700 dark:text-gray-200">
                            <div>
                                <p className="text-xs text-gray-600 dark:text-gray-400">BMI</p>
                                <p className="text-base font-extrabold">{bmi}</p>
                            </div>
                            <div>
                                <p className="text-xs text-gray-600 dark:text-gray-400">Age</p>
                                {isEditing ? (
                                    <input
                                        type="number"
                                        value={userStats.age}
                                        onChange={(e) => setUserStats({ ...userStats, age: Number(e.target.value) })}
                                        className="w-14 text-center rounded bg-white dark:bg-gray-700 border border-gray-400"
                                    />
                                ) : (
                                    <p className="text-base font-extrabold">{userStats.age}</p>
                                )}
                            </div>
                            <div>
                                <p className="text-xs text-gray-600 dark:text-gray-400">Weight</p>
                                {isEditing ? (
                                    <input
                                        type="number"
                                        value={userStats.weight}
                                        onChange={(e) => setUserStats({ ...userStats, weight: Number(e.target.value) })}
                                        className="w-14 text-center rounded bg-white dark:bg-gray-700 border border-gray-400"
                                    />
                                ) : (
                                    <p className="text-base font-extrabold">{userStats.weight} kg</p>
                                )}
                            </div>
                            <div>
                                <p className="text-xs text-gray-600 dark:text-gray-400">Height</p>
                                {isEditing ? (
                                    <input
                                        type="number"
                                        value={userStats.height}
                                        onChange={(e) => setUserStats({ ...userStats, height: Number(e.target.value) })}
                                        className="w-16 text-center rounded bg-white dark:bg-gray-700 border border-gray-400"
                                    />
                                ) : (
                                    <p className="text-base font-extrabold">{userStats.height} cm</p>
                                )}
                            </div>
                        </div>

                        <button
                            onClick={handleLogout}
                            className="w-full bg-gray-400 hover:bg-gray-500 text-black py-2 rounded-full font-bold transition"
                        >
                            Log out
                        </button>
                    </div>

                    <div className="bg-gray-400 dark:bg-gray-800 p-6 rounded-3xl flex flex-col justify-between shadow-sm transition">
                        <h3 className="font-bold border-b border-gray-500 dark:border-gray-700 pb-2 dark:text-white">
                            Member since
                        </h3>
                        <p className="text-lg font-semibold mt-4 dark:text-gray-200">{userStats.memberSince}</p>
                    </div>
                </div>

                <div className="space-y-6">
                    <div className="bg-gray-400 dark:bg-gray-800 p-6 rounded-3xl flex flex-col justify-between shadow-sm transition">
                        <div>
                            <div className="flex justify-between items-center border-b border-gray-500 dark:border-gray-700 pb-2 mb-4">
                                <h3 className="font-bold dark:text-white">Workout History</h3>
                                <button
                                    onClick={handleExportCSV}
                                    className="bg-gray-200 hover:bg-white text-black text-xs font-semibold px-3 py-1 rounded-full transition"
                                >
                                    ⬇️ Export CSV
                                </button>
                            </div>

                            <div className="space-y-3 max-h-56 overflow-y-auto pr-1">
                                {history.map((item) => (
                                    <div
                                        key={item.id}
                                        className="flex justify-between items-center text-sm bg-gray-300 dark:bg-gray-700 p-3 rounded-xl"
                                    >
                                        <div>
                                            <p className="font-semibold dark:text-white">{item.name}</p>
                                            <p className="text-xs text-gray-700 dark:text-gray-300">
                                                {item.muscle} · {item.calories} kcal
                                            </p>
                                        </div>
                                        <div className="text-right text-xs dark:text-gray-200">
                                            <p className="font-bold">{item.day || "Recent"}</p>
                                            <p className="text-gray-700 dark:text-gray-400">{item.duration || "40 min"}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    <div className="bg-gray-400 dark:bg-gray-800 p-6 rounded-3xl flex flex-col justify-center space-y-3 shadow-sm transition">
                        <h3 className="font-bold text-lg text-center dark:text-white">Achievements</h3>
                        <div className="flex justify-around text-center text-xs font-semibold dark:text-gray-200">
                            <div className="bg-gray-300 dark:bg-gray-700 px-3 py-2 rounded-xl">🏅 First Workout</div>
                            <div className="bg-gray-300 dark:bg-gray-700 px-3 py-2 rounded-xl">🔥 1000+ kcal</div>
                            <div className="bg-gray-300 dark:bg-gray-700 px-3 py-2 rounded-xl">⚡ Consistent</div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}