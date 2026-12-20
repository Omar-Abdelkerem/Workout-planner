import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import ExerciseCard from "../components/ExerciseCard";
import LoadingSpinner from "../components/LoadingSpinner";
import ConfirmModal from "../components/ConfirmModal";
import Toast from "../components/Toast";
import { useDebounce } from "../hooks/useDebounce";
import {
    getExercises,
    createExercise,
    updateExercise,
    deleteExercise,
} from "../services/exerciseService";

const CATEGORIES = ["All", "Chest", "Back", "Legs", "Core", "Shoulders", "Arms"];
const DIFFICULTIES = ["All", "Beginner", "Intermediate", "Advanced"];

export default function ExerciseLibrary() {
    const [searchParams, setSearchParams] = useSearchParams();

    const [exercises, setExercises] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [toast, setToast] = useState(null);

    // Search, filter, and sort state initialized from URL query params
    const [search, setSearch] = useState(() => searchParams.get("q") || "");
    const [selectedCategory, setSelectedCategory] = useState(
        () => searchParams.get("category") || "All"
    );
    const [selectedDifficulty, setSelectedDifficulty] = useState(
        () => searchParams.get("difficulty") || "All"
    );
    const [selectedEquipment, setSelectedEquipment] = useState(
        () => searchParams.get("equipment") || "All"
    );
    const [sortBy, setSortBy] = useState(() => searchParams.get("sort") || "name-asc");

    // Debounced search query (waits 300ms after typing stops)
    const debouncedSearch = useDebounce(search, 300);

    // Add / Edit form state
    const [showForm, setShowForm] = useState(false);
    const [editingExercise, setEditingExercise] = useState(null);
    const [name, setName] = useState("");
    const [muscleGroup, setMuscleGroup] = useState("Chest");
    const [equipment, setEquipment] = useState("Barbell");
    const [difficulty, setDifficulty] = useState("Intermediate");
    const [formErrors, setFormErrors] = useState({});

    // Delete confirmation modal state
    const [exerciseToDelete, setExerciseToDelete] = useState(null);

    const fetchExercises = async () => {
        try {
            const data = await getExercises();
            setExercises(data);
            localStorage.setItem("exercisesList", JSON.stringify(data));
        } catch (err) {
            setError(
                err.message ||
                    "Could not load exercises. Make sure the mock API server is running on port 3001."
            );
        } finally {
            setLoading(false);
        }
    };

    const handleRetry = () => {
        setLoading(true);
        setError("");
        fetchExercises();
    };

    useEffect(() => {
        fetchExercises();
    }, []);

    // Keep active filters and search synced in the browser URL
    useEffect(() => {
        const nextParams = {};
        if (debouncedSearch.trim()) nextParams.q = debouncedSearch.trim();
        if (selectedCategory !== "All") nextParams.category = selectedCategory;
        if (selectedDifficulty !== "All") nextParams.difficulty = selectedDifficulty;
        if (selectedEquipment !== "All") nextParams.equipment = selectedEquipment;
        if (sortBy !== "name-asc") nextParams.sort = sortBy;

        setSearchParams(nextParams, { replace: true });
    }, [
        debouncedSearch,
        selectedCategory,
        selectedDifficulty,
        selectedEquipment,
        sortBy,
        setSearchParams,
    ]);

    const equipmentOptions = [
        "All",
        ...Array.from(new Set(exercises.map((ex) => ex.equipment).filter(Boolean))),
    ];

    const openAddForm = () => {
        setEditingExercise(null);
        setName("");
        setMuscleGroup("Chest");
        setEquipment("Barbell");
        setDifficulty("Intermediate");
        setFormErrors({});
        setShowForm(true);
    };

    const handleEdit = (exercise) => {
        setEditingExercise(exercise);
        setName(exercise.name);
        setMuscleGroup(exercise.muscleGroup);
        setEquipment(exercise.equipment);
        setDifficulty(exercise.difficulty);
        setFormErrors({});
        setShowForm(true);
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const handleRequestDelete = (id) => {
        const target = exercises.find((ex) => ex.id === id);
        if (target) setExerciseToDelete(target);
    };

    // Optimistic Delete with automatic rollback on API failure
    const handleConfirmDelete = async () => {
        if (!exerciseToDelete) return;

        const target = exerciseToDelete;
        const previousExercises = exercises;
        const optimisticList = exercises.filter((ex) => ex.id !== target.id);

        setExerciseToDelete(null);
        setExercises(optimisticList);
        localStorage.setItem("exercisesList", JSON.stringify(optimisticList));

        try {
            await deleteExercise(target.id);
            setToast({ type: "success", message: `Deleted "${target.name}".` });
        } catch {
            // Roll back UI to previous state if the API fails
            setExercises(previousExercises);
            localStorage.setItem("exercisesList", JSON.stringify(previousExercises));
            setToast({
                type: "error",
                message: `Failed to delete "${target.name}" — change rolled back.`,
            });
        }
    };

    const validateForm = () => {
        const newErrors = {};
        if (!name.trim()) {
            newErrors.name = "Exercise name is required.";
        } else if (name.trim().length < 2) {
            newErrors.name = "Exercise name must be at least 2 characters.";
        }

        if (!equipment.trim()) {
            newErrors.equipment = "Equipment is required.";
        }
        return newErrors;
    };

    // Optimistic Create / Update with automatic rollback on API failure
    const handleFormSubmit = async (e) => {
        e.preventDefault();
        const newErrors = validateForm();
        setFormErrors(newErrors);
        if (Object.keys(newErrors).length > 0) return;

        const previousExercises = exercises;

        if (editingExercise) {
            const updatedPayload = {
                ...editingExercise,
                name: name.trim(),
                muscleGroup,
                equipment: equipment.trim(),
                difficulty,
            };

            const optimisticList = exercises.map((ex) =>
                ex.id === editingExercise.id ? updatedPayload : ex
            );
            setExercises(optimisticList);
            localStorage.setItem("exercisesList", JSON.stringify(optimisticList));
            setShowForm(false);
            setEditingExercise(null);

            try {
                const saved = await updateExercise(updatedPayload.id, updatedPayload);
                setExercises((current) =>
                    current.map((ex) => (ex.id === saved.id ? saved : ex))
                );
                setToast({ type: "success", message: `Updated "${saved.name}".` });
            } catch {
                setExercises(previousExercises);
                localStorage.setItem("exercisesList", JSON.stringify(previousExercises));
                setToast({
                    type: "error",
                    message: `Failed to update "${updatedPayload.name}" — change rolled back.`,
                });
            }
        } else {
            const tempId = Date.now();
            const newPayload = {
                name: name.trim(),
                muscleGroup,
                targetMuscles: [muscleGroup],
                equipment: equipment.trim(),
                difficulty,
                steps: ["Warm up before starting.", "Perform controlled reps with proper form."],
                tips: ["Keep your core engaged and breathe steadily."],
            };

            const optimisticItem = { id: tempId, ...newPayload };
            const optimisticList = [optimisticItem, ...exercises];
            setExercises(optimisticList);
            localStorage.setItem("exercisesList", JSON.stringify(optimisticList));
            setShowForm(false);

            try {
                const created = await createExercise(newPayload);
                setExercises((current) => {
                    const synced = current.map((ex) => (ex.id === tempId ? created : ex));
                    localStorage.setItem("exercisesList", JSON.stringify(synced));
                    return synced;
                });
                setToast({ type: "success", message: `Added "${created.name}" to the library.` });
            } catch {
                setExercises(previousExercises);
                localStorage.setItem("exercisesList", JSON.stringify(previousExercises));
                setToast({
                    type: "error",
                    message: `Failed to add "${newPayload.name}" — change rolled back.`,
                });
            }
        }
    };

    const clearFilters = () => {
        setSearch("");
        setSelectedCategory("All");
        setSelectedDifficulty("All");
        setSelectedEquipment("All");
        setSortBy("name-asc");
    };

    const filteredExercises = exercises
        .filter((ex) => {
            const query = debouncedSearch.toLowerCase();
            const matchesSearch =
                ex.name.toLowerCase().includes(query) ||
                ex.muscleGroup.toLowerCase().includes(query) ||
                ex.equipment.toLowerCase().includes(query);
            const matchesCategory =
                selectedCategory === "All" || ex.muscleGroup === selectedCategory;
            const matchesDifficulty =
                selectedDifficulty === "All" || ex.difficulty === selectedDifficulty;
            const matchesEquipment =
                selectedEquipment === "All" || ex.equipment === selectedEquipment;
            return matchesSearch && matchesCategory && matchesDifficulty && matchesEquipment;
        })
        .sort((a, b) => {
            if (sortBy === "name-asc") return a.name.localeCompare(b.name);
            if (sortBy === "name-desc") return b.name.localeCompare(a.name);
            return a.difficulty.localeCompare(b.difficulty);
        });

    return (
        <div className="container mx-auto px-4 py-6 space-y-6 max-w-6xl">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white">
                        Exercise Library
                    </h1>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                        Search, filter, sort, and manage exercises. Active filters stay synced in the URL.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={openAddForm}
                    className="bg-gray-800 hover:bg-black text-white dark:bg-gray-200 dark:hover:bg-white dark:text-black px-5 py-2.5 rounded-full text-sm font-semibold transition"
                >
                    + Add Exercise
                </button>
            </div>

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

            {/* Add / Edit Exercise Form */}
            {showForm && (
                <form
                    onSubmit={handleFormSubmit}
                    noValidate
                    className="bg-gray-300 dark:bg-gray-800 p-6 rounded-2xl space-y-4 shadow-sm"
                >
                    <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                        {editingExercise ? "Edit Exercise" : "Add New Exercise"}
                    </h2>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        <div>
                            <label htmlFor="ex-name" className="block text-xs font-semibold mb-1 dark:text-gray-200">
                                Exercise Name
                            </label>
                            <input
                                id="ex-name"
                                type="text"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="e.g., Dumbbell Curl"
                                aria-invalid={formErrors.name ? "true" : "false"}
                                className="w-full px-3 py-2 rounded-xl bg-white dark:bg-gray-700 text-sm text-gray-900 dark:text-white border border-gray-400 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-gray-800"
                            />
                            {formErrors.name && (
                                <p role="alert" className="text-red-700 dark:text-red-400 text-xs font-medium mt-1">
                                    {formErrors.name}
                                </p>
                            )}
                        </div>

                        <div>
                            <label htmlFor="ex-muscle" className="block text-xs font-semibold mb-1 dark:text-gray-200">
                                Muscle Group
                            </label>
                            <select
                                id="ex-muscle"
                                value={muscleGroup}
                                onChange={(e) => setMuscleGroup(e.target.value)}
                                className="w-full px-3 py-2 rounded-xl bg-white dark:bg-gray-700 text-sm text-gray-900 dark:text-white border border-gray-400 dark:border-gray-600"
                            >
                                {CATEGORIES.filter((c) => c !== "All").map((cat) => (
                                    <option key={cat} value={cat}>
                                        {cat}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label htmlFor="ex-equipment" className="block text-xs font-semibold mb-1 dark:text-gray-200">
                                Equipment
                            </label>
                            <input
                                id="ex-equipment"
                                type="text"
                                value={equipment}
                                onChange={(e) => setEquipment(e.target.value)}
                                placeholder="e.g., Dumbbells"
                                aria-invalid={formErrors.equipment ? "true" : "false"}
                                className="w-full px-3 py-2 rounded-xl bg-white dark:bg-gray-700 text-sm text-gray-900 dark:text-white border border-gray-400 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-gray-800"
                            />
                            {formErrors.equipment && (
                                <p role="alert" className="text-red-700 dark:text-red-400 text-xs font-medium mt-1">
                                    {formErrors.equipment}
                                </p>
                            )}
                        </div>

                        <div>
                            <label htmlFor="ex-difficulty" className="block text-xs font-semibold mb-1 dark:text-gray-200">
                                Difficulty
                            </label>
                            <select
                                id="ex-difficulty"
                                value={difficulty}
                                onChange={(e) => setDifficulty(e.target.value)}
                                className="w-full px-3 py-2 rounded-xl bg-white dark:bg-gray-700 text-sm text-gray-900 dark:text-white border border-gray-400 dark:border-gray-600"
                            >
                                {DIFFICULTIES.filter((d) => d !== "All").map((diff) => (
                                    <option key={diff} value={diff}>
                                        {diff}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div className="flex justify-end gap-2">
                        <button
                            type="button"
                            onClick={() => setShowForm(false)}
                            className="bg-gray-400 hover:bg-gray-500 text-black dark:bg-gray-700 dark:text-white px-4 py-2 rounded-full text-xs font-semibold transition"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="bg-gray-800 hover:bg-black text-white dark:bg-gray-200 dark:text-black px-5 py-2 rounded-full text-xs font-semibold transition"
                        >
                            {editingExercise ? "Update" : "Add"}
                        </button>
                    </div>
                </form>
            )}

            {/* Search, Filters, and Sort */}
            <div className="flex flex-wrap items-center gap-3">
                <input
                    type="text"
                    aria-label="Search exercises"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="🔍 Search by name, muscle, or equipment..."
                    className="flex-1 min-w-[220px] bg-gray-300 dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-600 dark:placeholder-gray-400 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-gray-600"
                />

                <select
                    aria-label="Filter by equipment"
                    value={selectedEquipment}
                    onChange={(e) => setSelectedEquipment(e.target.value)}
                    className="bg-gray-300 dark:bg-gray-800 text-gray-900 dark:text-white rounded-xl px-4 py-2.5 text-sm font-medium"
                >
                    {equipmentOptions.map((item) => (
                        <option key={item} value={item}>
                            Equipment: {item}
                        </option>
                    ))}
                </select>

                <select
                    aria-label="Filter by difficulty"
                    value={selectedDifficulty}
                    onChange={(e) => setSelectedDifficulty(e.target.value)}
                    className="bg-gray-300 dark:bg-gray-800 text-gray-900 dark:text-white rounded-xl px-4 py-2.5 text-sm font-medium"
                >
                    {DIFFICULTIES.map((diff) => (
                        <option key={diff} value={diff}>
                            Difficulty: {diff}
                        </option>
                    ))}
                </select>

                <select
                    aria-label="Sort exercises"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="bg-gray-300 dark:bg-gray-800 text-gray-900 dark:text-white rounded-xl px-4 py-2.5 text-sm font-medium"
                >
                    <option value="name-asc">Sort: Name (A–Z)</option>
                    <option value="name-desc">Sort: Name (Z–A)</option>
                    <option value="difficulty">Sort: Difficulty</option>
                </select>
            </div>

            {/* Category Filter Buttons */}
            <div className="flex flex-wrap gap-2">
                {CATEGORIES.map((category) => (
                    <button
                        key={category}
                        type="button"
                        onClick={() => setSelectedCategory(category)}
                        className={`px-4 py-1.5 rounded-full text-xs font-semibold transition ${
                            selectedCategory === category
                                ? "bg-gray-800 text-white dark:bg-gray-200 dark:text-black"
                                : "bg-gray-300 hover:bg-gray-400 text-gray-900 dark:bg-gray-800 dark:hover:bg-gray-700 dark:text-gray-200"
                        }`}
                    >
                        {category}
                    </button>
                ))}
            </div>

            {/* Exercise Grid / Loading / Empty State */}
            {loading ? (
                <LoadingSpinner message="Loading exercises..." />
            ) : filteredExercises.length === 0 ? (
                <div className="bg-gray-200 dark:bg-gray-800 rounded-2xl p-10 text-center space-y-3">
                    <p className="text-base font-semibold text-gray-800 dark:text-gray-200">
                        No exercises found
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                        Try adjusting your search or filter selections.
                    </p>
                    <button
                        type="button"
                        onClick={clearFilters}
                        className="bg-gray-800 hover:bg-black text-white dark:bg-gray-200 dark:text-black px-5 py-2 rounded-full text-xs font-semibold transition"
                    >
                        Clear Filters
                    </button>
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                    {filteredExercises.map((exercise) => (
                        <ExerciseCard
                            key={exercise.id}
                            exercise={exercise}
                            onEdit={handleEdit}
                            onDelete={handleRequestDelete}
                        />
                    ))}
                </div>
            )}

            <ConfirmModal
                isOpen={Boolean(exerciseToDelete)}
                title="Delete Exercise"
                message={`Are you sure you want to delete "${exerciseToDelete?.name}"? This cannot be undone.`}
                onConfirm={handleConfirmDelete}
                onCancel={() => setExerciseToDelete(null)}
            />

            <Toast toast={toast} onClose={() => setToast(null)} />
        </div>
    );
}
