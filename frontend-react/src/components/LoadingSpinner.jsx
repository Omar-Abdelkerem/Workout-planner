export default function LoadingSpinner({ message = "Loading..." }) {
    return (
        <div
            role="status"
            aria-live="polite"
            className="flex flex-col items-center justify-center py-12 space-y-3"
        >
            <div className="w-8 h-8 border-4 border-gray-400 dark:border-gray-600 border-t-gray-900 dark:border-t-white rounded-full animate-spin" />
            <p className="text-sm font-medium text-gray-700 dark:text-gray-300">{message}</p>
        </div>
    );
}
