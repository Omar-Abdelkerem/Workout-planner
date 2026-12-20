import { useState, useEffect, useMemo, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useWorkouts } from "../context/WorkoutContext";
import { getExercises } from "../services/exerciseService";

const APP_PAGES = [
    { id: "page-home", type: "Page", title: "Home", subtitle: "Landing page", path: "/" },
    { id: "page-dashboard", type: "Page", title: "Dashboard", subtitle: "Calories, streak & charts", path: "/dashboard" },
    { id: "page-exercises", type: "Page", title: "Exercise Library", subtitle: "Browse & filter exercises", path: "/exercises" },
    { id: "page-routines", type: "Page", title: "Routine Builder", subtitle: "Create & reorder routines", path: "/routines" },
    { id: "page-workout", type: "Page", title: "Active Workout", subtitle: "Live timer & set logger", path: "/workout" },
    { id: "page-profile", type: "Page", title: "Profile", subtitle: "Stats, BMI & workout history", path: "/profile" },
    { id: "page-login", type: "Page", title: "Login", subtitle: "Sign in to your account", path: "/login" },
    { id: "page-register", type: "Page", title: "Register", subtitle: "Create a new account", path: "/register" },
];

export default function QuickSearchModal({ isOpen, onClose }) {
    const navigate = useNavigate();
    const { workouts } = useWorkouts();
    const inputRef = useRef(null);

    const [query, setQuery] = useState("");
    const [exercises, setExercises] = useState([]);
    const [hasFetched, setHasFetched] = useState(false);
    const [activeIndex, setActiveIndex] = useState(0);

    useEffect(() => {
        if (!isOpen) return;
        inputRef.current?.focus();

        if (!hasFetched) {
            getExercises()
                .then((data) => {
                    if (Array.isArray(data)) setExercises(data);
                })
                .catch(() => { })
                .finally(() => setHasFetched(true));
        }
    }, [isOpen, hasFetched]);

    const results = useMemo(() => {
        const q = query.trim().toLowerCase();

        const exerciseItems = exercises.map((ex) => ({
            id: `ex-${ex.id}`,
            type: "Exercise",
            title: ex.name,
            subtitle: `${ex.muscleGroup} · ${ex.difficulty || "General"}`,
            path: `/exercises/${ex.id}`,
        }));

        const workoutItems = workouts.map((w) => ({
            id: `wk-${w.id}`,
            type: "Workout",
            title: w.name,
            subtitle: `${w.muscle} · ${w.calories} kcal · ${w.day || "Recent"}`,
            path: "/profile",
        }));

        if (!q) return APP_PAGES;

        return [...APP_PAGES, ...exerciseItems, ...workoutItems]
            .filter(
                (item) =>
                    item.title?.toLowerCase().includes(q) ||
                    item.subtitle?.toLowerCase().includes(q) ||
                    item.type.toLowerCase().includes(q)
            )
            .slice(0, 12);
    }, [query, exercises, workouts]);

    const safeIndex = results.length > 0 ? Math.min(activeIndex, results.length - 1) : 0;

    const handleClose = () => {
        setQuery("");
        setActiveIndex(0);
        onClose();
    };

    const handleSelect = (item) => {
        navigate(item.path);
        handleClose();
    };

    useEffect(() => {
        if (!isOpen) return;

        const handleKeyDown = (e) => {
            if (e.key === "Escape") {
                e.preventDefault();
                setQuery("");
                setActiveIndex(0);
                onClose();
            } else if (e.key === "ArrowDown" && results.length > 0) {
                e.preventDefault();
                setActiveIndex((prev) => (prev + 1) % results.length);
            } else if (e.key === "ArrowUp" && results.length > 0) {
                e.preventDefault();
                setActiveIndex((prev) => (prev - 1 + results.length) % results.length);
            } else if (e.key === "Enter" && results[safeIndex]) {
                e.preventDefault();
                navigate(results[safeIndex].path);
                setQuery("");
                setActiveIndex(0);
                onClose();
            }
        };

        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [isOpen, results, safeIndex, navigate, onClose]);

    if (!isOpen) return null;

    return (
        <div
            role="dialog"
            aria-modal="true"
            aria-label="Quick search"
            onClick={(e) => {
                if (e.target === e.currentTarget) handleClose();
            }}
            className="fixed inset-0 z-50 bg-black/50 flex items-start justify-center pt-20 px-4"
        >
            <div className="w-full max-w-lg bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700 overflow-hidden">
                <div className="flex items-center gap-3 px-4 py-3 border-b border-gray-200 dark:border-gray-700">
                    <span aria-hidden="true" className="text-gray-500 dark:text-gray-400">
                        🔍
                    </span>
                    <input
                        ref={inputRef}
                        type="text"
                        value={query}
                        onChange={(e) => {
                            setQuery(e.target.value);
                            setActiveIndex(0);
                        }}
                        placeholder="Search pages, exercises, or workouts..."
                        aria-label="Search pages, exercises, or workouts"
                        className="w-full bg-transparent text-sm md:text-base text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none"
                    />
                    <button
                        type="button"
                        onClick={handleClose}
                        className="text-xs px-2 py-1 rounded bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600 cursor-pointer"
                    >
                        Esc
                    </button>
                </div>

                <ul role="listbox" className="max-h-72 overflow-y-auto p-2 space-y-1">
                    {results.length === 0 ? (
                        <li className="text-center text-sm text-gray-500 dark:text-gray-400 py-8">
                            No matches found for &ldquo;{query}&rdquo;.
                        </li>
                    ) : (
                        results.map((item, idx) => {
                            const isSelected = idx === safeIndex;
                            return (
                                <li key={item.id}>
                                    <button
                                        type="button"
                                        role="option"
                                        aria-selected={isSelected}
                                        onMouseEnter={() => setActiveIndex(idx)}
                                        onClick={() => handleSelect(item)}
                                        className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-left transition cursor-pointer ${isSelected
                                                ? "bg-gray-200 dark:bg-gray-700"
                                                : "hover:bg-gray-100 dark:hover:bg-gray-700/60"
                                            }`}
                                    >
                                        <div>
                                            <p className="text-sm font-semibold text-gray-900 dark:text-white">
                                                {item.title}
                                            </p>
                                            <p className="text-xs text-gray-500 dark:text-gray-400">
                                                {item.subtitle}
                                            </p>
                                        </div>
                                        <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-gray-300 dark:bg-gray-600 text-gray-800 dark:text-gray-100 shrink-0">
                                            {item.type}
                                        </span>
                                    </button>
                                </li>
                            );
                        })
                    )}
                </ul>

                <div className="px-4 py-2 bg-gray-100 dark:bg-gray-900/60 border-t border-gray-200 dark:border-gray-700 flex items-center justify-between text-[11px] text-gray-500 dark:text-gray-400">
                    <span>↑↓ navigate · Enter open</span>
                    <span>Esc close</span>
                </div>
            </div>
        </div>
    );
}