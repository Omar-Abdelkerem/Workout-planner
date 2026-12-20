import { useEffect } from "react";

export default function Toast({ toast, onClose }) {
    useEffect(() => {
        if (!toast) return;
        const timer = setTimeout(onClose, 4000);
        return () => clearTimeout(timer);
    }, [toast, onClose]);

    if (!toast) return null;

    const isError = toast.type === "error";

    return (
        <div
            role={isError ? "alert" : "status"}
            aria-live="polite"
            className={`fixed bottom-5 right-5 z-50 max-w-sm px-4 py-3 rounded-xl shadow-lg text-sm font-medium flex items-center justify-between gap-3 transition ${
                isError
                    ? "bg-red-700 text-white"
                    : "bg-gray-900 text-white dark:bg-gray-100 dark:text-black"
            }`}
        >
            <span>{toast.message}</span>
            <button
                type="button"
                onClick={onClose}
                aria-label="Dismiss notification"
                className="font-bold opacity-80 hover:opacity-100 px-1"
            >
                ✕
            </button>
        </div>
    );
}
