import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

export default function SortableExerciseItem({
    exercise,
    index,
    total,
    onMove,
    onUpdate,
    onRemove,
}) {
    const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
        useSortable({ id: exercise.id });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
    };

    return (
        <div
            ref={setNodeRef}
            style={style}
            className={`bg-gray-100 dark:bg-gray-700 p-4 rounded-xl border border-gray-400 dark:border-gray-600 flex flex-col lg:flex-row lg:items-center justify-between gap-4 ${
                isDragging ? "opacity-60 shadow-lg ring-2 ring-gray-800 dark:ring-white" : ""
            }`}
        >
            <div className="flex items-center gap-3">
                {/* Drag Handle (mouse, touch, and keyboard accessible) */}
                <button
                    type="button"
                    {...attributes}
                    {...listeners}
                    aria-label={`Drag to reorder ${exercise.name}`}
                    title="Drag to reorder"
                    className="cursor-grab active:cursor-grabbing px-2 py-2 rounded-lg bg-gray-300 dark:bg-gray-600 text-gray-800 dark:text-gray-100 text-base leading-none touch-none"
                >
                    ⠿
                </button>

                <div className="flex flex-col gap-1">
                    <button
                        type="button"
                        onClick={() => onMove(index, -1)}
                        disabled={index === 0}
                        aria-label={`Move ${exercise.name} up`}
                        className="text-xs px-2 py-0.5 rounded bg-gray-300 dark:bg-gray-600 disabled:opacity-40"
                    >
                        ▲
                    </button>
                    <button
                        type="button"
                        onClick={() => onMove(index, 1)}
                        disabled={index === total - 1}
                        aria-label={`Move ${exercise.name} down`}
                        className="text-xs px-2 py-0.5 rounded bg-gray-300 dark:bg-gray-600 disabled:opacity-40"
                    >
                        ▼
                    </button>
                </div>

                <div>
                    <p className="font-bold text-gray-900 dark:text-white">{exercise.name}</p>
                    <span className="inline-block text-xs font-semibold bg-gray-300 dark:bg-gray-600 text-gray-800 dark:text-gray-200 px-2 py-0.5 rounded-full mt-1">
                        {exercise.muscleGroup}
                    </span>
                </div>
            </div>

            <div className="grid grid-cols-3 sm:flex items-center gap-3">
                <div>
                    <label
                        htmlFor={`sets-${exercise.id}`}
                        className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1"
                    >
                        Sets
                    </label>
                    <input
                        id={`sets-${exercise.id}`}
                        type="number"
                        min="1"
                        max="20"
                        value={exercise.sets}
                        onChange={(e) => onUpdate(exercise.id, "sets", e.target.value)}
                        className="w-full sm:w-20 px-3 py-1.5 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white border border-gray-400 dark:border-gray-600 text-sm"
                    />
                </div>

                <div>
                    <label
                        htmlFor={`reps-${exercise.id}`}
                        className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1"
                    >
                        Reps
                    </label>
                    <input
                        id={`reps-${exercise.id}`}
                        type="number"
                        min="1"
                        max="100"
                        value={exercise.reps}
                        onChange={(e) => onUpdate(exercise.id, "reps", e.target.value)}
                        className="w-full sm:w-20 px-3 py-1.5 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white border border-gray-400 dark:border-gray-600 text-sm"
                    />
                </div>

                <div>
                    <label
                        htmlFor={`rest-${exercise.id}`}
                        className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1"
                    >
                        Rest (s)
                    </label>
                    <input
                        id={`rest-${exercise.id}`}
                        type="number"
                        min="0"
                        max="600"
                        step="15"
                        value={exercise.rest}
                        onChange={(e) => onUpdate(exercise.id, "rest", e.target.value)}
                        className="w-full sm:w-20 px-3 py-1.5 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white border border-gray-400 dark:border-gray-600 text-sm"
                    />
                </div>

                <button
                    type="button"
                    onClick={() => onRemove(exercise.id)}
                    aria-label={`Remove ${exercise.name}`}
                    className="col-span-3 sm:col-span-1 sm:mt-5 bg-gray-300 hover:bg-red-200 text-red-800 dark:bg-gray-600 dark:hover:bg-red-900 dark:text-red-200 px-3 py-2 rounded-lg text-xs font-bold transition"
                >
                    Remove
                </button>
            </div>
        </div>
    );
}
