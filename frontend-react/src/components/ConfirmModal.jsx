import { useEffect } from "react";

export default function ConfirmModal({
    isOpen,
    title = "Confirm Delete",
    message = "Are you sure you want to delete this item?",
    confirmLabel = "Delete",
    isLoading = false,
    onConfirm,
    onCancel,
}) {
    useEffect(() => {
        if (!isOpen) return;

        const handleKeyDown = (e) => {
            if (e.key === "Escape" && !isLoading) {
                onCancel();
            }
        };

        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [isOpen, isLoading, onCancel]);

    if (!isOpen) return null;

    return (
        <div
            className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
            onClick={() => !isLoading && onCancel()}
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="confirm-modal-title"
                className="w-full max-w-sm bg-gray-200 dark:bg-gray-800 rounded-2xl p-6 shadow-lg space-y-4"
                onClick={(e) => e.stopPropagation()}
            >
                <h2
                    id="confirm-modal-title"
                    className="text-lg font-bold text-gray-900 dark:text-white"
                >
                    {title}
                </h2>
                <p className="text-sm text-gray-700 dark:text-gray-300">{message}</p>

                <div className="flex justify-end gap-3 pt-2">
                    <button
                        type="button"
                        disabled={isLoading}
                        onClick={onCancel}
                        className="bg-gray-400 hover:bg-gray-500 text-black dark:bg-gray-700 dark:hover:bg-gray-600 dark:text-white px-4 py-2 rounded-full text-xs font-semibold transition disabled:opacity-50"
                    >
                        Cancel
                    </button>
                    <button
                        type="button"
                        disabled={isLoading}
                        onClick={onConfirm}
                        className="bg-red-700 hover:bg-red-800 text-white px-4 py-2 rounded-full text-xs font-semibold transition disabled:opacity-50"
                    >
                        {isLoading ? "Deleting..." : confirmLabel}
                    </button>
                </div>
            </div>
        </div>
    );
}
