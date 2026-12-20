import { lazy, Suspense, useState, useEffect } from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import LoadingSpinner from "./components/LoadingSpinner";
import QuickSearchModal from "./components/QuickSearchModal";

const Landing = lazy(() => import("./pages/Landing"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const Profile = lazy(() => import("./pages/Profile"));
const Login = lazy(() => import("./pages/Login"));
const Register = lazy(() => import("./pages/Register"));
const ExerciseLibrary = lazy(() => import("./pages/ExerciseLibrary"));
const ExerciseDetails = lazy(() => import("./pages/ExerciseDetails"));
const RoutineBuilder = lazy(() => import("./pages/RoutineBuilder"));
const ActiveWorkout = lazy(() => import("./pages/ActiveWorkout"));
const NotFound = lazy(() => import("./pages/NotFound"));

function App() {
  const [searchOpen, setSearchOpen] = useState(false);
  const location = useLocation();
  const hideLayout =
    location.pathname === "/login" || location.pathname === "/register";

  useEffect(() => {
    if (hideLayout) return;

    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [hideLayout]);

  return (
    <div className="min-h-screen flex flex-col bg-gray-100 dark:bg-gray-900 text-gray-800 dark:text-gray-100 transition-colors">
      {!hideLayout && (
        <Navbar onOpenSearch={() => setSearchOpen(true)} />
      )}

      <main className="flex-grow">
        <Suspense fallback={<LoadingSpinner message="Loading page..." />}>
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/exercises" element={<ExerciseLibrary />} />
            <Route path="/exercises/:id" element={<ExerciseDetails />} />
            <Route path="/routines" element={<RoutineBuilder />} />
            <Route path="/workout" element={<ActiveWorkout />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </main>

      {!hideLayout && <Footer />}

      {!hideLayout && (
        <QuickSearchModal
          isOpen={searchOpen}
          onClose={() => setSearchOpen(false)}
        />
      )}
    </div>
  );
}

export default App;