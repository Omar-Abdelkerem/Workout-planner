import { useState, useMemo, useCallback } from "react";
import { useNavigate, Link } from "react-router-dom";
import LoadingSpinner from "../components/LoadingSpinner";
import ConfirmModal from "../components/ConfirmModal";
import { useWorkouts } from "../context/WorkoutContext";
import { useToast } from "../context/ToastContext";

function validateProfile(data) {
    const errors = {};
    if (!data.name || data.name.trim().length < 2) {
        errors.name = "Name must be at least 2 characters.";
    }
    const age = Number(data.age);
    if (!Number.isFinite(age) || age < 10 || age > 120) {
        errors.age = "Age must be between 10 and 120.";
    }
    const weight = Number(data.weight);
    if (!Number.isFinite(weight) || weight < 20 || weight > 300) {
        errors.weight = "Weight must be between 20 and 300 kg.";
    }
    const height = Number(data.height);
    if (!Number.isFinite(height) || height < 100 || height > 250) {
        errors.height = "Height must be between 100 and 250 cm.";
    }
    return errors;
}

export default function Profile() {
    const navigate = useNavigate();
    const { showToast } = useToast();
    const {
        workouts,
        loadingWorkouts,
        workoutsError,
        fetchWorkouts,
        removeWorkout,
        stats,
        userProfile,
        loadingProfile,
        profileError,
        fetchProfile,
        updateProfile,
    } = useWorkouts();

    const [isEditing, setIsEditing] = useState(false);
    const [formData, setFormData] = useState({ name: "Athlete", age: 22, weight: 75, height: 178 });
    const [formErrors, setFormErrors] = useState({});
    const [workoutToDelete, setWorkoutToDelete] = useState(null);
    const [isDeleting, setIsDeleting] = useState(false);

    const displayProfile = userProfile || {
        name: localStorage.getItem("userName") || "Athlete",
        age: 22,
        weight: 75,
        height: 178,
        memberSince: "October 2026",
    };

    const bmi = useMemo(() => {
        const source = isEditing ? formData : displayProfile;
        const hMeters = Number(source.height) / 100;
        const weight = Number(source.weight);
        if (hMeters > 0 && weight > 0) {
            return (weight / (hMeters * hMeters)).toFixed(1);
        }
        return "0.0";
    }, [isEditing, formData, displayProfile]);

    const handleStartEdit = () => {
        setFormData({
            name: displayProfile.name ?? "",
            age: displayProfile.age ?? "",
            weight: displayProfile.weight ?? "",
            height: displayProfile.height ?? "",
        });
        setFormErrors({});
        setIsEditing(true);
    };

    const handleCancelEdit = () => {
        setFormErrors({});
        setIsEditing(false);
    };

    const handleSaveProfile = async (e) => {
        e.preventDefault();
        const errors = validateProfile(formData);
        if (Object.keys(errors).length > 0) {
            setFormErrors(errors);
            showToast("Please fix the highlighted fields.", "error");
            return;
        }
        setFormErrors({});
        const res = await updateProfile({
            name: formData.name.trim(),
            age: Number(formData.age),
            weight: Number(formData.weight),
            height: Number(formData.height),
        });
        if (res.success) {
            setIsEditing(false);
        }
    };

    const handleConfirmDelete = async () => {
        if (!workoutToDelete) return;
        setIsDeleting(true);
        const targetId = workoutToDelete.id;
        await removeWorkout(targetId);
        setIsDeleting(false);
        setWorkoutToDelete(null);
    };

    const handleExportCSV = useCallback(() => {
        if (workouts.length === 0) {
            showToast("No workouts available to export.", "error");
            return;
        }
        const escapeCell = (val) => `"${String(val ?? "").replace(/"/g, '""')}"`;
        const headers = ["Workout Name", "Muscle Group", "Calories", "Day", "Duration", "Date"].join(",");
        const rows = workouts.map((w) =>
            [
                escapeCell(w.name),
                escapeCell(w.muscle),
                escapeCell(w.calories),
                escapeCell(w.day || "N/A"),
                escapeCell(w.duration || "N/A"),
                escapeCell(w.date || "N/A"),
            ].join(",")
        );
        const csvBlob = new Blob([[headers, ...rows].join("\n")], {
            type: "text/csv;charset=utf-8;",
        });
        const url = URL.createObjectURL(csvBlob);
        const link = document.createElement("a");
        link.href = url;
        link.download = "workout_history.csv";
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
        showToast("Workout history exported as CSV!", "success");
    }, [workouts, showToast]);

    const handleLogout = () => {
        // Connect AuthContext.logout() here once Person C merges auth logic
        showToast("Signed out.", "info");
        navigate("/login");
    };

    return (
        <div className="container mx-auto px-4 py-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Left Column: Profile Card & Member Since */}
                <div className="space-y-6">
                    <div className="bg-gray-300 dark:bg-gray-800 p-6 rounded-3xl relative space-y-6 shadow-sm transition">
                        {profileError && (
                            <div
                                role="alert"
                                className="bg-red-100 dark:bg-red-900/30 border border-red-300 dark:border-red-700 text-red-800 dark:text-red-200 px-3 py-2 rounded-xl flex items-center justify-between gap-2 text-xs"
                            >
                                <span>{profileError}</span>
                                <button
                                    type="button"
                                    onClick={fetchProfile}
                                    className="underline font-semibold cursor-pointer shrink-0"
                                >
                                    Retry
                                </button>
                            </div>
                        )}

                        {loadingProfile ? (
                            <LoadingSpinner message="Loading profile..." />
                        ) : (
                            <form onSubmit={handleSaveProfile} noValidate className="space-y-6">
                                <div className="flex items-start justify-between gap-3">
                                    <div className="flex items-center space-x-4">
                                        <div
                                            aria-hidden="true"
                                            className="w-16 h-16 bg-gray-400 dark:bg-gray-700 rounded-full flex items-center justify-center text-3xl shrink-0"
                                        >
                                            👤
                                        </div>
                                        <div>
                                            {isEditing ? (
                                                <div>
                                                    <label htmlFor="profile-name" className="sr-only">
                                                        Name
                                                    </label>
                                                    <input
                                                        id="profile-name"
                                                        type="text"
                                                        value={formData.name}
                                                        onChange={(e) =>
                                                            setFormData({ ...formData, name: e.target.value })
                                                        }
                                                        aria-invalid={Boolean(formErrors.name)}
                                                        className="text-lg font-bold px-2 py-1 rounded bg-white dark:bg-gray-700 dark:text-white border border-gray-400 w-full max-w-[180px]"
                                                    />
                                                    {formErrors.name && (
                                                        <p className="text-xs text-red-700 dark:text-red-400 mt-1">
                                                            {formErrors.name}
                                                        </p>
                                                    )}
                                                </div>
                                            ) : (
                                                <h2 className="text-xl font-bold dark:text-white">
                                                    Hello, {displayProfile.name}
                                                </h2>
                                            )}
                                            <p className="text-xs text-gray-600 dark:text-gray-400">
                                                Active Athlete
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-2 shrink-0">
                                        {isEditing ? (
                                            <>
                                                <button
                                                    type="button"
                                                    onClick={handleCancelEdit}
                                                    className="text-xs font-semibold bg-gray-200 dark:bg-gray-700 dark:text-white px-3 py-1.5 rounded-full hover:bg-gray-100 transition cursor-pointer"
                                                >
                                                    Cancel
                                                </button>
                                                <button
                                                    type="submit"
                                                    className="text-xs font-semibold bg-gray-800 text-white dark:bg-gray-200 dark:text-black px-3 py-1.5 rounded-full hover:opacity-90 transition cursor-pointer"
                                                >
                                                    💾 Save
                                                </button>
                                            </>
                                        ) : (
                                            <button
                                                type="button"
                                                onClick={handleStartEdit}
                                                aria-label="Edit Profile"
                                                className="text-sm bg-gray-200 dark:bg-gray-700 dark:text-white px-3 py-1 rounded-full hover:bg-gray-400 transition cursor-pointer"
                                            >
                                                ✏️ Edit
                                            </button>
                                        )}
                                    </div>
                                </div>

                                {/* Body Stats */}
                                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center text-sm font-semibold py-3 border-t border-b border-gray-400 dark:border-gray-700 dark:text-gray-200">
                                    <div>
                                        <p className="text-xs text-gray-600 dark:text-gray-400">BMI</p>
                                        <p className="text-base font-extrabold">{bmi}</p>
                                    </div>
                                    <div>
                                        <label
                                            htmlFor="profile-age"
                                            className="block text-xs text-gray-600 dark:text-gray-400"
                                        >
                                            Age
                                        </label>
                                        {isEditing ? (
                                            <>
                                                <input
                                                    id="profile-age"
                                                    type="number"
                                                    min={10}
                                                    max={120}
                                                    value={formData.age}
                                                    onChange={(e) =>
                                                        setFormData({ ...formData, age: e.target.value })
                                                    }
                                                    aria-invalid={Boolean(formErrors.age)}
                                                    className="w-16 text-center rounded bg-white dark:bg-gray-700 border border-gray-400 mt-0.5"
                                                />
                                                {formErrors.age && (
                                                    <p className="text-[11px] text-red-700 dark:text-red-400 mt-1">
                                                        {formErrors.age}
                                                    </p>
                                                )}
                                            </>
                                        ) : (
                                            <p className="text-base font-extrabold">{displayProfile.age}</p>
                                        )}
                                    </div>
                                    <div>
                                        <label
                                            htmlFor="profile-weight"
                                            className="block text-xs text-gray-600 dark:text-gray-400"
                                        >
                                            Weight (kg)
                                        </label>
                                        {isEditing ? (
                                            <>
                                                <input
                                                    id="profile-weight"
                                                    type="number"
                                                    min={20}
                                                    max={300}
                                                    value={formData.weight}
                                                    onChange={(e) =>
                                                        setFormData({ ...formData, weight: e.target.value })
                                                    }
                                                    aria-invalid={Boolean(formErrors.weight)}
                                                    className="w-16 text-center rounded bg-white dark:bg-gray-700 border border-gray-400 mt-0.5"
                                                />
                                                {formErrors.weight && (
                                                    <p className="text-[11px] text-red-700 dark:text-red-400 mt-1">
                                                        {formErrors.weight}
                                                    </p>
                                                )}
                                            </>
                                        ) : (
                                            <p className="text-base font-extrabold">
                                                {displayProfile.weight} kg
                                            </p>
                                        )}
                                    </div>
                                    <div>
                                        <label
                                            htmlFor="profile-height"
                                            className="block text-xs text-gray-600 dark:text-gray-400"
                                        >
                                            Height (cm)
                                        </label>
                                        {isEditing ? (
                                            <>
                                                <input
                                                    id="profile-height"
                                                    type="number"
                                                    min={100}
                                                    max={250}
                                                    value={formData.height}
                                                    onChange={(e) =>
                                                        setFormData({ ...formData, height: e.target.value })
                                                    }
                                                    aria-invalid={Boolean(formErrors.height)}
                                                    className="w-16 text-center rounded bg-white dark:bg-gray-700 border border-gray-400 mt-0.5"
                                                />
                                                {formErrors.height && (
                                                    <p className="text-[11px] text-red-700 dark:text-red-400 mt-1">
                                                        {formErrors.height}
                                                    </p>
                                                )}
                                            </>
                                        ) : (
                                            <p className="text-base font-extrabold">
                                                {displayProfile.height} cm
                                            </p>
                                        )}
                                    </div>
                                </div>

                                <button
                                    type="button"
                                    onClick={handleLogout}
                                    className="w-full bg-gray-400 hover:bg-gray-500 text-black py-2 rounded-full font-bold transition cursor-pointer"
                                >
                                    Log out
                                </button>
                            </form>
                        )}
                    </div>

                    <div className="bg-gray-400 dark:bg-gray-800 p-6 rounded-3xl flex flex-col justify-between shadow-sm transition">
                        <h3 className="font-bold border-b border-gray-500 dark:border-gray-700 pb-2 dark:text-white">
                            Member since
                        </h3>
                        <p className="text-lg font-semibold mt-4 dark:text-gray-200">
                            {displayProfile.memberSince || "October 2026"}
                        </p>
                    </div>
                </div>

                {/* Right Column: Workout History & Achievements */}
                <div className="space-y-6">
                    <div className="bg-gray-400 dark:bg-gray-800 p-6 rounded-3xl flex flex-col justify-between shadow-sm transition">
                        <div>
                            <div className="flex justify-between items-center border-b border-gray-500 dark:border-gray-700 pb-2 mb-4">
                                <h3 className="font-bold dark:text-white">Workout History</h3>
                                <button
                                    type="button"
                                    onClick={handleExportCSV}
                                    className="bg-gray-200 hover:bg-white text-black text-xs font-semibold px-3 py-1 rounded-full transition cursor-pointer"
                                >
                                    ⬇️ Export CSV
                                </button>
                            </div>

                            {workoutsError && (
                                <div
                                    role="alert"
                                    className="bg-red-100 dark:bg-red-900/30 border border-red-300 dark:border-red-700 text-red-800 dark:text-red-200 px-3 py-2 rounded-xl flex items-center justify-between gap-2 text-xs mb-3"
                                >
                                    <span>{workoutsError}</span>
                                    <button
                                        type="button"
                                        onClick={fetchWorkouts}
                                        className="underline font-semibold cursor-pointer shrink-0"
                                    >
                                        Retry
                                    </button>
                                </div>
                            )}

                            {loadingWorkouts ? (
                                <LoadingSpinner message="Loading workout history..." />
                            ) : workouts.length === 0 ? (
                                <div className="text-center py-8 text-sm text-gray-800 dark:text-gray-300 space-y-2">
                                    <p>No workouts logged yet.</p>
                                    <Link to="/dashboard" className="underline text-xs font-semibold">
                                        Go to Dashboard to log one
                                    </Link>
                                </div>
                            ) : (
                                <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
                                    {workouts.map((item) => (
                                        <div
                                            key={item.id}
                                            className="flex justify-between items-center gap-3 text-sm bg-gray-300 dark:bg-gray-700 p-3 rounded-xl"
                                        >
                                            <div>
                                                <p className="font-semibold dark:text-white">{item.name}</p>
                                                <p className="text-xs text-gray-700 dark:text-gray-300">
                                                    {item.muscle} · {item.calories} kcal
                                                </p>
                                            </div>
                                            <div className="flex items-center gap-3">
                                                <div className="text-right text-xs dark:text-gray-200">
                                                    <p className="font-bold">{item.day || "Recent"}</p>
                                                    <p className="text-gray-700 dark:text-gray-400">
                                                        {item.duration || "40 min"}
                                                    </p>
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={() => setWorkoutToDelete(item)}
                                                    aria-label={`Delete ${item.name}`}
                                                    className="text-red-700 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300 text-xs font-bold px-2 py-1 rounded-lg hover:bg-red-100/70 dark:hover:bg-red-900/30 transition cursor-pointer"
                                                >
                                                    🗑️
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="bg-gray-400 dark:bg-gray-800 p-6 rounded-3xl flex flex-col justify-center space-y-3 shadow-sm transition">
                        <h3 className="font-bold text-lg text-center dark:text-white">Achievements</h3>
                        <div className="grid grid-cols-3 gap-2 text-center text-xs font-semibold dark:text-gray-200">
                            <div
                                className={`bg-gray-300 dark:bg-gray-700 px-2 py-2 rounded-xl ${stats.totalWorkouts >= 1 ? "" : "opacity-50"
                                    }`}
                            >
                                🏅 First Workout
                            </div>
                            <div
                                className={`bg-gray-300 dark:bg-gray-700 px-2 py-2 rounded-xl ${stats.totalCalories >= 1000 ? "" : "opacity-50"
                                    }`}
                            >
                                🔥 1000+ kcal
                            </div>
                            <div
                                className={`bg-gray-300 dark:bg-gray-700 px-2 py-2 rounded-xl ${stats.dailyStreak >= 3 ? "" : "opacity-50"
                                    }`}
                            >
                                ⚡ Consistent
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <ConfirmModal
                isOpen={Boolean(workoutToDelete)}
                title="Delete workout?"
                message={
                    workoutToDelete
                        ? `Are you sure you want to remove "${workoutToDelete.name}" from your history?`
                        : ""
                }
                confirmLabel="Delete"
                isLoading={isDeleting}
                onConfirm={handleConfirmDelete}
                onCancel={() => setWorkoutToDelete(null)}
            />
        </div>
    );
}