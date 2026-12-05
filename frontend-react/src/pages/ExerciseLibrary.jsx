import { useState, useEffect } from "react";
import initialExercises from "../data/exercises.json";
import ExerciseCard from "../components/ExerciseCard";

const CATEGORIES = ["All", "Chest", "Back", "Legs", "Core", "Shoulders", "Arms"];
const DIFFICULTIES = ["All", "Beginner", "Intermediate", "Advanced"];

export default function ExerciseLibrary() {
    const [exercises, setExercises] = useState(() => {
        const saved = localStorage.getItem("exercisesList");
        return saved ? JSON.parse(saved) : initialExercises;
    });

    const [search, setSearch] = useState("");
    const [selectedCategory, setSelectedCategory] = useState("All");
    const [selectedDifficulty, setSelectedDifficulty] = useState("All");
    const [sortBy, setSortBy] = useState("name-asc");

    // Simple Add / Edit form state
    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [name, setName] = useState("");
    const [muscleGroup, setMuscleGroup] = useState("Chest");
    const [equipment, setEquipment] = useState("Barbell");
    const [difficulty, setDifficulty] = useState("Intermediate");
    const [formError, setFormError] = useState("");

    useEffect(() => {
        localStorage.setItem("exercisesList", JSON.stringify(exercises));
    }, [exercises]);

    const openAddForm = () => {
        setEditingId(null);
        setName("");
        setMuscleGroup("Chest");
        setEquipment("Barbell");
        setDifficulty("Intermediate");
        setFormError("");
        setShowForm(true);
    };

    const handleEdit = (exercise) => {
        setEditingId(exercise.id);
        setName(exercise.name);
        setMuscleGroup(exercise.muscleGroup);
        setEquipment(exercise.equipment);
        setDifficulty(exercise.difficulty);
        setFormError("");
        setShowForm(true);
    };

    const handleDelete = (id) => {
        setExercises(exercises.filter((ex) => ex.id !== id));
    };

    const handleFormSubmit = (e) => {
        e.preventDefault();
        if (!name.trim()) {
            setFormError("Exercise name is required.");
            return;
        }
        if (!equipment.trim()) {
            setFormError("Equipment is required.");
            return;
        }

        if (editingId) {
            setExercises(
                exercises.map((ex) =>
                    ex.id === editingId
                        ? { ...ex, name: name.trim(), muscleGroup, equipment: equipment.trim(), difficulty }
                        : ex
                )
            );
        } else {
            const newExercise = {
                id: Date.now(),
                name: name.trim(),
                muscleGroup,
                targetMuscles: [muscleGroup],
                equipment: equipment.trim(),
                difficulty,
                steps: ["Warm up before starting.", "Perform controlled reps with proper form."],
                tips: ["Keep your core engaged and breathe steadily."],
            };
            setExercises([newExercise, ...exercises]);
        }

        setShowForm(false);
        setFormError("");
    };

    // Filter and sort list
    const filteredExercises = exercises
        .filter((ex) => {
            const matchesSearch =
                ex.name.toLowerCase().includes(search.toLowerCase()) ||
                ex.muscleGroup.toLowerCase().includes(search.toLowerCase()) ||
                ex.equipment.toLowerCase().includes(search.toLowerCase());
            const matchesCategory = selectedCategory === "All" || ex.muscleGroup === selectedCategory;
            const matchesDifficulty = selectedDifficulty === "All" || ex.difficulty === selectedDifficulty;
            return matchesSearch && matchesCategory && matchesDifficulty;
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
                        Search, filter, sort, and manage your exercises.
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

            {/* Simple Add / Edit Form */}
            {showForm && (
                <form
                    onSubmit={handleFormSubmit}
                    noValidate
                    className="bg-gray-300 dark:bg-gray-800 p-6 rounded-2xl space-y-4 shadow-sm"
                >
                    <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                        {editingId ? "Edit Exercise" : "Add New Exercise"}
                    </h2>

                    {formError && (
                        <p role="alert" className="text-red-700 dark:text-red-400 text-xs font-semibold">
                            {formError}
                        </p>
                    )}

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
                                className="w-full px-3 py-2 rounded-xl bg-white dark:bg-gray-700 text-sm text-gray-900 dark:text-white border border-gray-400 dark:border-gray-600"
                            />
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
                                placeholder="e.g., Dumbbell"
                                className="w-full px-3 py-2 rounded-xl bg-white dark:bg-gray-700 text-sm text-gray-900 dark:text-white border border-gray-400 dark:border-gray-600"
                            />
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
                            {editingId ? "Update" : "Add"}
                        </button>
                    </div>
                </form>
            )}

            {/* Search, Difficulty Filter, and Sort */}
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

            {/* Exercise Grid */}
            {filteredExercises.length === 0 ? (
                <p className="text-center text-gray-600 dark:text-gray-400 py-10">
                    No exercises match your search or filters.
                </p>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                    {filteredExercises.map((exercise) => (
                        <ExerciseCard
                            key={exercise.id}
                            exercise={exercise}
                            onEdit={handleEdit}
                            onDelete={handleDelete}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}
