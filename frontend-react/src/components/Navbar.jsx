import { useState } from "react";
import { NavLink, Link } from "react-router-dom";

export default function Navbar({ darkMode, setDarkMode }) {
    const [menuOpen, setMenuOpen] = useState(false);

    const navLinkClass = ({ isActive }) =>
        isActive
            ? "font-bold underline text-black dark:text-white"
            : "hover:underline text-gray-800 dark:text-gray-200";

    return (
        <header className="bg-gray-300 dark:bg-gray-800 px-6 py-4 shadow-sm transition-colors">
            <div className="flex items-center justify-between">
                {/* Logo & Mobile Menu Button */}
                <div className="flex items-center space-x-4">
                    <button
                        onClick={() => setMenuOpen(!menuOpen)}
                        aria-label="Toggle Menu"
                        className="md:hidden text-2xl font-bold focus:outline-none dark:text-white"
                    >
                        {menuOpen ? "✕" : "≡"}
                    </button>
                    <Link to="/" className="text-xl md:text-2xl font-bold dark:text-white">
                        Fitness Planner
                    </Link>
                </div>

                {/* Desktop Navigation */}
                <nav className="hidden md:flex space-x-6 font-medium">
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

                {/* Actions: Dark Mode, Get Started, Profile */}
                <div className="flex items-center space-x-3">
                    <button
                        onClick={() => setDarkMode(!darkMode)}
                        aria-label="Toggle Dark Mode"
                        className="px-2.5 py-1 rounded-full bg-gray-200 dark:bg-gray-700 text-sm font-medium dark:text-white transition"
                    >
                        {darkMode ? "☀️" : "🌙"}
                    </button>
                    <Link
                        to="/dashboard"
                        className="bg-gray-400 hover:bg-gray-500 text-black px-4 py-1.5 rounded-full font-semibold transition text-sm md:text-base"
                    >
                        Get Started
                    </Link>
                    <Link to="/profile" aria-label="User Profile" className="text-2xl cursor-pointer">
                        👤
                    </Link>
                </div>
            </div>

            {/* Mobile Collapsible Drawer */}
            {menuOpen && (
                <nav className="md:hidden mt-4 pt-3 border-t border-gray-400 dark:border-gray-700 flex flex-col space-y-3 font-medium">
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