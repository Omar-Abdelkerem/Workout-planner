import { Link } from "react-router-dom";

export default function NotFound() {
    return (
        <div className="flex flex-col items-center justify-center py-20 text-center px-4 space-y-4">
            <h1 className="text-6xl font-extrabold text-gray-800 dark:text-white">404</h1>
            <p className="text-lg text-gray-600 dark:text-gray-300">
                Oops! The page you are looking for does not exist.
            </p>
            <Link
                to="/"
                className="bg-gray-300 hover:bg-gray-400 text-black font-semibold px-6 py-2 rounded-full transition"
            >
                Back to Home
            </Link>
        </div>
    );
}