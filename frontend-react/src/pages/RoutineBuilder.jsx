import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
    DndContext,
    closestCenter,
    PointerSensor,
    KeyboardSensor,
    useSensor,
    useSensors,
} from "@dnd-kit/core";
import {
    SortableContext,
    verticalListSortingStrategy,
    sortableKeyboardCoordinates,
    arrayMove,
} from "@dnd-kit/sortable";
import RoutineCard from "../components/RoutineCard";
import SortableExerciseItem from "../components/SortableExerciseItem";
import LoadingSpinner from "../components/LoadingSpinner";
import ConfirmModal from "../components/ConfirmModal";
import Toast from "../components/Toast";
import {
    getRoutines,
    createRoutine,
    updateRoutine,
    deleteRoutine,
} from "../services/routineService";
import { getExercises } from "../services/exerciseService";

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

export default function RoutineBuilder() {
    const navigate = useNavigate();

    const [savedRoutines, setSavedRoutines] = useState([]);
    const [availableExercises, setAvailableExercises] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [toast, setToast] = useState(null);

    // Controlled form state
    const [editingId, setEditingId] = useState(null);
    const [routineName, setRoutineName] = useState("");
    const [day, setDay] = useState("Monday");
    const [notes, setNotes] = useState("");
    const [exercises, setExercises] = useState([
        { id: 1, name: "Barbell Bench Press", muscleGroup: "Chest", sets: 4, reps: 8, rest: 90 },
    ]);

    const [selectedExerciseId, setSelectedExerciseId] = useState("");
    const [errors, setErrors] = useState({});

    // Delete confirmation modal state
    const [routineToDelete, setRoutineToDelete] = useState(null);

    // Drag-and-drop sensors (mouse/touch + keyboard arrows)
    const sensors = useSensors(
        useSensor(PointerSensor),
        useSensor(KeyboardSensor, {
            coordinateGetter: sortableKeyboardCoordinates,
        })
    );

    const fetchData = async () => {
        try {
            const [routinesData, exercisesData] = await Promise.all([
                getRoutines(),
                getExercises(),
            ]);
            setSavedRoutines(routinesData);
            setAvailableExercises(exercisesData);
            if (exercisesData.length > 0) {
                setSelectedExerciseId(String(exercisesData[0].id));
            }
        } catch (err) {
            setError(
                err.message ||
                    "Could not load routines. Make sure the mock API server is running on port 3001."
            );
        } finally {
            setLoading(false);
        }
    };

    const handleRetry = () => {
        setLoading(true);
        setError("");
        fetchData();
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleAddExercise = () => {
        const chosen = availableExercises.find((ex) => String(ex.id) === selectedExerciseId);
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
        setExercises(arrayMove(exercises, index, targetIndex));
    };

    const handleDragEnd = (event) => {
        const { active, over } = event;
        if (!over || active.id === over.id) return;

        const oldIndex = exercises.findIndex((ex) => ex.id === active.id);
        const newIndex = exercises.findIndex((ex) => ex.id === over.id);
        if (oldIndex !== -1 && newIndex !== -1) {
            setExercises(arrayMove(exercises, oldIndex, newIndex));
        }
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
                newErrors.exercises =
                    "Sets and reps must be at least 1, and rest cannot be negative.";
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

    // Optimistic Create / Update with automatic rollback on API failure
    const handleSubmit = async (e) => {
        e.preventDefault();
        const formErrors = validateForm();
        setErrors(formErrors);

        if (Object.keys(formErrors).length > 0) return;

        const payload = {
            name: routineName.trim(),
            day,
            notes: notes.trim(),
            exercises: exercises.map((ex) => ({
                ...ex,
                sets: Number(ex.sets),
                reps: Number(ex.reps),
                rest: Number(ex.rest),
            })),
        };

        const previousRoutines = savedRoutines;

        if (editingId) {
            const targetId = editingId;
            const optimisticRoutine = { id: targetId, ...payload };
            setSavedRoutines(
                savedRoutines.map((r) => (r.id === targetId ? optimisticRoutine : r))
            );
            resetForm();

            try {
                const updated = await updateRoutine(targetId, optimisticRoutine);
                setSavedRoutines((current) =>
                    current.map((r) => (r.id === updated.id ? updated : r))
                );
                setToast({ type: "success", message: `Updated "${updated.name}" successfully.` });
            } catch {
                setSavedRoutines(previousRoutines);
                setToast({
                    type: "error",
                    message: `Failed to update "${payload.name}" — change rolled back.`,
                });
            }
        } else {
            const tempId = Date.now();
            const optimisticRoutine = { id: tempId, ...payload };
            setSavedRoutines([optimisticRoutine, ...savedRoutines]);
            resetForm();

            try {
                const created = await createRoutine(payload);
                setSavedRoutines((current) =>
                    current.map((r) => (r.id === tempId ? created : r))
                );
                setToast({ type: "success", message: `Saved "${created.name}" to your routines.` });
            } catch {
                setSavedRoutines(previousRoutines);
                setToast({
                    type: "error",
                    message: `Failed to save "${payload.name}" — change rolled back.`,
                });
            }
        }
    };

    const handleEditRoutine = (routine) => {
        setEditingId(routine.id);
        setRoutineName(routine.name);
        setDay(routine.day);
        setNotes(routine.notes || "");
        setExercises(routine.exercises.map((ex) => ({ ...ex })));
        setErrors({});
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const handleRequestDelete = (id) => {
        const target = savedRoutines.find((r) => r.id === id);
        if (target) setRoutineToDelete(target);
    };

    // Optimistic Delete with automatic rollback on API failure
    const handleConfirmDelete = async () => {
        if (!routineToDelete) return;

        const target = routineToDelete;
        const previousRoutines = savedRoutines;

        setRoutineToDelete(null);
        setSavedRoutines(savedRoutines.filter((r) => r.id !== target.id));
        if (editingId === target.id) resetForm();

        try {
            await deleteRoutine(target.id);
            setToast({ type: "success", message: `Deleted "${target.name}".` });
        } catch {
            setSavedRoutines(previousRoutines);
            setToast({
                type: "error",
                message: `Failed to delete "${target.name}" — change rolled back.`,
            });
        }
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
                        Create, edit, and drag-and-drop to reorder your custom workout routines.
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
                                aria-invalid={errors.routineName ? "true" : "false"}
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

                {/* Ordered Exercise List Card with Drag-and-Drop */}
                <section className="bg-gray-300 dark:bg-gray-800 p-6 rounded-2xl space-y-4 shadow-sm transition">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-gray-400 dark:border-gray-700 pb-3">
                        <div>
                            <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                                Exercises ({exercises.length})
                            </h2>
                            <p className="text-xs text-gray-700 dark:text-gray-400">
                                Drag the ⠿ handle (or press Space + Arrow keys) to reorder.
                            </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                            <select
                                aria-label="Select exercise to add"
                                value={selectedExerciseId}
                                onChange={(e) => setSelectedExerciseId(e.target.value)}
                                disabled={availableExercises.length === 0}
                                className="flex-1 sm:flex-initial px-3 py-2 rounded-xl bg-white dark:bg-gray-700 text-sm text-gray-900 dark:text-white border border-gray-400 dark:border-gray-600"
                            >
                                {availableExercises.length === 0 ? (
                                    <option value="">No exercises available</option>
                                ) : (
                                    availableExercises.map((ex) => (
                                        <option key={ex.id} value={ex.id}>
                                            {ex.name} ({ex.muscleGroup})
                                        </option>
                                    ))
                                )}
                            </select>
                            <button
                                type="button"
                                onClick={handleAddExercise}
                                disabled={availableExercises.length === 0}
                                className="bg-gray-800 hover:bg-black text-white dark:bg-gray-200 dark:hover:bg-white dark:text-black px-4 py-2 rounded-full text-xs font-semibold transition disabled:opacity-50"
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
                            No exercises added yet. Pick one above and click &quot;+ Add Exercise&quot;.
                        </p>
                    ) : (
                        <DndContext
                            sensors={sensors}
                            collisionDetection={closestCenter}
                            onDragEnd={handleDragEnd}
                        >
                            <SortableContext
                                items={exercises.map((ex) => ex.id)}
                                strategy={verticalListSortingStrategy}
                            >
                                <div className="space-y-3">
                                    {exercises.map((ex, index) => (
                                        <SortableExerciseItem
                                            key={ex.id}
                                            exercise={ex}
                                            index={index}
                                            total={exercises.length}
                                            onMove={handleMoveExercise}
                                            onUpdate={handleUpdateExercise}
                                            onRemove={handleRemoveExercise}
                                        />
                                    ))}
                                </div>
                            </SortableContext>
                        </DndContext>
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

                {loading ? (
                    <LoadingSpinner message="Loading saved routines..." />
                ) : savedRoutines.length === 0 ? (
                    <div className="bg-gray-200 dark:bg-gray-800 rounded-2xl p-8 text-center">
                        <p className="text-sm text-gray-700 dark:text-gray-300">
                            You have no saved routines yet. Create one using the form above!
                        </p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {savedRoutines.map((routine) => (
                            <RoutineCard
                                key={routine.id}
                                routine={routine}
                                onEdit={handleEditRoutine}
                                onDelete={handleRequestDelete}
                                onStart={handleStartRoutine}
                            />
                        ))}
                    </div>
                )}
            </section>

            <ConfirmModal
                isOpen={Boolean(routineToDelete)}
                title="Delete Routine"
                message={`Are you sure you want to delete "${routineToDelete?.name}"?`}
                onConfirm={handleConfirmDelete}
                onCancel={() => setRoutineToDelete(null)}
            />

            <Toast toast={toast} onClose={() => setToast(null)} />
        </div>
    );
}
