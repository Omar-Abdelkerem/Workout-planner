export default function RoutineCard({ routine, onEdit, onDelete, onStart }) {
    const totalSets = routine.exercises.reduce((sum, ex) => sum + Number(ex.sets || 0), 0);

    return (
        <div className="bg-gray-300 dark:bg-gray-800 p-5 rounded-2xl flex flex-col justify-between space-y-4 shadow-sm transition">
            <div>
                <div className="flex items-start justify-between gap-2">
                    <h3 className="font-bold text-lg text-gray-900 dark:text-white">
                        {routine.name}
                    </h3>
                    <span className="text-xs font-semibold bg-gray-400 dark:bg-gray-700 text-gray-900 dark:text-gray-100 px-2.5 py-1 rounded-full shrink-0">
                        {routine.day}
                    </span>
                </div>

                <p className="text-xs text-gray-700 dark:text-gray-300 mt-2">
                    {routine.exercises.length} exercises · {totalSets} sets
                </p>

                {routine.notes && (
                    <p className="text-xs text-gray-700 dark:text-gray-400 mt-2 line-clamp-2">
                        {routine.notes}
                    </p>
                )}
            </div>

            <div className="flex flex-wrap gap-2 pt-2 border-t border-gray-400 dark:border-gray-700">
                <button
                    type="button"
                    onClick={() => onStart(routine)}
                    className="flex-1 bg-gray-800 hover:bg-black text-white dark:bg-gray-200 dark:hover:bg-white dark:text-black text-xs font-semibold px-3 py-2 rounded-full transition"
                >
                    Start
                </button>
                <button
                    type="button"
                    onClick={() => onEdit(routine)}
                    className="bg-gray-400 hover:bg-gray-500 text-black dark:bg-gray-700 dark:hover:bg-gray-600 dark:text-white text-xs font-semibold px-3 py-2 rounded-full transition"
                >
                    Edit
                </button>
                <button
                    type="button"
                    onClick={() => onDelete(routine.id)}
                    className="bg-gray-200 hover:bg-red-200 text-red-800 dark:bg-gray-700 dark:hover:bg-red-900 dark:text-red-300 text-xs font-semibold px-3 py-2 rounded-full transition"
                >
                    Delete
                </button>
            </div>
        </div>
    );
}
