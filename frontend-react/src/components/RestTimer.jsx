import { useState, useEffect } from "react";

export default function RestTimer({ initialSeconds = 90 }) {
    const [secondsLeft, setSecondsLeft] = useState(initialSeconds);
    const [isRunning, setIsRunning] = useState(false);

    useEffect(() => {
        if (!isRunning || secondsLeft <= 0) return;

        const timer = setInterval(() => {
            setSecondsLeft((prev) => {
                if (prev <= 1) {
                    setIsRunning(false);
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(timer);
    }, [isRunning, secondsLeft]);

    const formatTime = (totalSec) => {
        const mins = String(Math.floor(totalSec / 60)).padStart(2, "0");
        const secs = String(totalSec % 60).padStart(2, "0");
        return `${mins}:${secs}`;
    };

    const adjustTime = (delta) => {
        setSecondsLeft((prev) => Math.max(0, prev + delta));
    };

    const handleReset = () => {
        setIsRunning(false);
        setSecondsLeft(initialSeconds);
    };

    const handleSkip = () => {
        setIsRunning(false);
        setSecondsLeft(0);
    };

    return (
        <div className="bg-gray-300 dark:bg-gray-800 p-6 rounded-2xl text-center space-y-4 shadow-sm transition">
            <h2 className="font-bold text-lg text-gray-900 dark:text-white">
                Active Rest Timer
            </h2>

            <p
                role="timer"
                aria-live="polite"
                className="text-4xl md:text-5xl font-extrabold font-mono text-gray-900 dark:text-white"
            >
                {formatTime(secondsLeft)}
            </p>

            <div className="flex flex-wrap justify-center gap-2">
                <button
                    type="button"
                    onClick={() => adjustTime(-15)}
                    className="bg-gray-400 hover:bg-gray-500 text-black dark:bg-gray-700 dark:hover:bg-gray-600 dark:text-white px-4 py-2 rounded-full text-sm font-semibold transition"
                >
                    -15s
                </button>
                <button
                    type="button"
                    onClick={() => setIsRunning(!isRunning)}
                    className="bg-gray-800 hover:bg-black text-white dark:bg-gray-200 dark:hover:bg-white dark:text-black px-5 py-2 rounded-full text-sm font-semibold transition"
                >
                    {isRunning ? "Pause" : "Start"}
                </button>
                <button
                    type="button"
                    onClick={() => adjustTime(15)}
                    className="bg-gray-400 hover:bg-gray-500 text-black dark:bg-gray-700 dark:hover:bg-gray-600 dark:text-white px-4 py-2 rounded-full text-sm font-semibold transition"
                >
                    +15s
                </button>
                <button
                    type="button"
                    onClick={handleSkip}
                    className="bg-gray-200 hover:bg-gray-400 text-gray-900 dark:bg-gray-700 dark:hover:bg-gray-600 dark:text-white px-4 py-2 rounded-full text-sm font-semibold transition"
                >
                    Skip
                </button>
                <button
                    type="button"
                    onClick={handleReset}
                    className="bg-gray-200 hover:bg-gray-400 text-gray-900 dark:bg-gray-700 dark:hover:bg-gray-600 dark:text-white px-4 py-2 rounded-full text-sm font-semibold transition"
                >
                    Reset
                </button>
            </div>
        </div>
    );
}
