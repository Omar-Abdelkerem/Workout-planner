import { useState } from "react";
import { NavLink, Link } from "react-router-dom";
import { useTheme } from "../context/ThemeContext";

export default function Navbar({ onOpenSearch }) {
    const [menuOpen, setMenuOpen] = useState(false);
    const { darkMode, toggleDarkMode } = useTheme();

    const navLinkClass = ({ isActive }) =>
        isActive
            ? "font-bold underline text-black dark:text-white"
            : "hover:underline text-gray-800 dark:text-gray-200";

    return (
        <header className="bg-gray-300 dark:bg-gray-800 px-6 py-4 shadow-sm transition-colors">
            <div className="flex items-center justify-between gap-2">
                {/* Logo & Mobile Menu Button */}
                <div className="flex items-center space-x-4">
                    <button
                        type="button"
                        onClick={() => setMenuOpen(!menuOpen)}
                        aria-label="Toggle Menu"
                        aria-expanded={menuOpen}
                        aria-controls="mobile-nav"
                        className="md:hidden text-2xl font-bold focus:outline-none focus:ring-2 focus:ring-gray-500 rounded px-1 dark:text-white cursor-pointer"
                    >
                        {menuOpen ? "✕" : "≡"}
                    </button>
                    <Link to="/" className="text-xl md:text-2xl font-bold dark:text-white">
                        Fitness Planner
                    </Link>
                </div>

                {/* Desktop Navigation */}
                <nav aria-label="Primary navigation" className="hidden md:flex space-x-6 font-medium">
                    <NavLink to="/" className={navLinkClass}>
                        Home
                    </NavLink>
                    <NavLink to="/dashboard" className={navLinkClass}>
                        Dashboard
                    </NavLink>
                    <NavLink to="/exercises" className={navLinkClass}>
                        Exercises
                    </NavLink>
                    <NavLink to="/routines" className={navLinkClass}>
                        Routines
                    </NavLink>
                    <NavLink to="/workout" className={navLinkClass}>
                        Active Workout
                    </NavLink>
                    <NavLink to="/profile" className={navLinkClass}>
                        Profile
                    </NavLink>
                </nav>

                {/* Actions: Quick Search, Dark Mode, Get Started, Profile */}
                <div className="flex items-center space-x-2 sm:space-x-3">
                    {onOpenSearch && (
                        <button
                            type="button"
                            onClick={onOpenSearch}
                            aria-label="Open quick search (Ctrl+K)"
                            className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-gray-200 hover:bg-gray-100 dark:bg-gray-700 dark:hover:bg-gray-600 text-xs sm:text-sm font-medium text-gray-800 dark:text-gray-100 transition cursor-pointer"
                        >
                            <span aria-hidden="true">🔍</span>
                            <span className="hidden lg:inline">Search</span>
                            <kbd className="hidden lg:inline text-[10px] px-1.5 py-0.5 rounded bg-gray-300 dark:bg-gray-800">
                                Ctrl K
                            </kbd>
                        </button>
                    )}
                    <button
                        type="button"
                        onClick={toggleDarkMode}
                        aria-label={darkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
                        className="px-2.5 py-1 rounded-full bg-gray-200 hover:bg-gray-100 dark:bg-gray-700 dark:hover:bg-gray-600 text-sm font-medium dark:text-white transition cursor-pointer"
                    >
                        {darkMode ? "☀️" : "🌙"}
                    </button>
                    <Link
                        to="/dashboard"
                        className="hidden sm:inline-block bg-gray-400 hover:bg-gray-500 text-black px-4 py-1.5 rounded-full font-semibold transition text-sm md:text-base"
                    >
                        Get Started
                    </Link>
                    <Link
                        to="/profile"
                        aria-label="User Profile"
                        className="text-2xl cursor-pointer focus:outline-none focus:ring-2 focus:ring-gray-500 rounded-full"
                    >
                        👤
                    </Link>
                </div>
            </div>

            {/* Mobile Collapsible Drawer */}
            {menuOpen && (
                <nav
                    id="mobile-nav"
                    aria-label="Mobile navigation"
                    className="md:hidden mt-4 pt-3 border-t border-gray-400 dark:border-gray-700 flex flex-col space-y-3 font-medium"
                >
                    <NavLink to="/" onClick={() => setMenuOpen(false)} className={navLinkClass}>
                        Home
                    </NavLink>
                    <NavLink to="/dashboard" onClick={() => setMenuOpen(false)} className={navLinkClass}>
                        Dashboard
                    </NavLink>
                    <NavLink to="/exercises" onClick={() => setMenuOpen(false)} className={navLinkClass}>
                        Exercises
                    </NavLink>
                    <NavLink to="/routines" onClick={() => setMenuOpen(false)} className={navLinkClass}>
                        Routines
                    </NavLink>
                    <NavLink to="/workout" onClick={() => setMenuOpen(false)} className={navLinkClass}>
                        Active Workout
                    </NavLink>
                    <NavLink to="/profile" onClick={() => setMenuOpen(false)} className={navLinkClass}>
                        Profile
                    </NavLink>
                </nav>
            )}
        </header>
    );
}