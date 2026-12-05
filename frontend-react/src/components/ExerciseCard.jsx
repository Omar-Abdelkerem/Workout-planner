import { Link } from "react-router-dom";

export default function ExerciseCard({ exercise, onEdit, onDelete }) {
    return (
        <div className="bg-gray-300 dark:bg-gray-800 rounded-2xl p-4 flex flex-col justify-between space-y-3 shadow-sm transition">
            <div className="space-y-3 text-center">
                <div className="w-full h-28 bg-gray-400 dark:bg-gray-700 rounded-xl flex items-center justify-center text-gray-800 dark:text-gray-200 text-xs font-semibold">
                    [{exercise.muscleGroup} Exercise]
                </div>

                <div>
                    <h3 className="font-bold text-sm text-gray-900 dark:text-white">
                        {exercise.name}
                    </h3>
                    <p className="text-xs text-gray-700 dark:text-gray-300 mt-1">
                        {exercise.muscleGroup} · {exercise.equipment}
                    </p>
                    <span className="inline-block mt-1.5 text-xs font-semibold bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-gray-200 px-2.5 py-0.5 rounded-full">
                        {exercise.difficulty}
                    </span>
                </div>
            </div>

            <div className="space-y-2 pt-2">
                <Link
                    to={`/exercises/${exercise.id}`}
                    className="w-full bg-gray-800 hover:bg-black text-white dark:bg-gray-200 dark:hover:bg-white dark:text-black text-xs font-semibold py-2 rounded-full text-center block transition"
                >
                    View Details
                </Link>
                <div className="flex gap-2">
                    <button
                        type="button"
                        onClick={() => onEdit(exercise)}
                        className="flex-1 bg-gray-400 hover:bg-gray-500 text-black dark:bg-gray-700 dark:hover:bg-gray-600 dark:text-white text-xs font-semibold py-1.5 rounded-full transition"
                    >
                        Edit
                    </button>
                    <button
                        type="button"
                        onClick={() => onDelete(exercise.id)}
                        className="flex-1 bg-gray-200 hover:bg-red-200 text-red-800 dark:bg-gray-700 dark:hover:bg-red-900 dark:text-red-300 text-xs font-semibold py-1.5 rounded-full transition"
                    >
                        Delete
                    </button>
                </div>
            </div>
        </div>
    );
}
