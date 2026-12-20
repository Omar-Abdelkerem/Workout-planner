import { Link } from "react-router-dom";

const features = [
    {
        title: "Custom Routines",
        description: "Set your daily sets & reps",
    },
    {
        title: "Exercise Library",
        description: "Explore exercises with GIF guides",
    },
    {
        title: "Progress Tracking",
        description: "Monitor calories & daily streak",
    },
];

export default function Landing() {
    return (
        <div className="container mx-auto px-4 py-8 flex flex-col items-center text-center space-y-8">
            {/* Hero Section */}
            <section className="max-w-2xl space-y-4">
                <h2 className="text-3xl md:text-5xl font-extrabold dark:text-white">
                    Build Your Perfect Workout Routine
                </h2>
                <p className="text-gray-600 dark:text-gray-300 text-sm md:text-base">
                    Track your daily calories, manage custom routines, and reach your goal
                </p>
                <div className="flex justify-center gap-3 pt-2">
                    <Link
                        to="/dashboard"
                        className="inline-block bg-gray-300 hover:bg-gray-400 text-black font-semibold px-8 py-2.5 rounded-full transition"
                    >
                        Get Started
                    </Link>
                    <Link
                        to="/login"
                        className="inline-block border border-gray-400 hover:bg-gray-200 dark:text-white dark:hover:bg-gray-700 font-semibold px-6 py-2.5 rounded-full transition"
                    >
                        Login
                    </Link>
                </div>
            </section>

            <section className="w-full max-w-4xl bg-gray-400 dark:bg-gray-700 dark:text-white rounded-3xl h-64 md:h-96 flex items-center justify-center text-xl md:text-2xl font-bold">
                [Hero app image]
            </section>

            <section className="w-full max-w-4xl space-y-6">
                <h3 className="text-2xl md:text-3xl font-bold dark:text-white">Key Features</h3>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {features.map((feature) => (
                        <div
                            key={feature.title}
                            className="bg-gray-300 dark:bg-gray-800 p-6 rounded-2xl flex flex-col justify-center items-center transition"
                        >
                            <h4 className="font-bold text-lg mb-1 dark:text-white">{feature.title}</h4>
                            <p className="text-xs text-gray-700 dark:text-gray-300">{feature.description}</p>
                        </div>
                    ))}
                </div>
            </section>

            <section className="pt-4">
                <Link
                    to="/register"
                    className="inline-block bg-gray-300 hover:bg-gray-400 text-black font-semibold px-6 py-2 rounded-full transition"
                >
                    Ready to start your journey?
                </Link>
            </section>
        </div>
    );
}