import {
    createContext,
    useContext,
    useState,
    useEffect,
    useCallback,
    useMemo,
    useRef,
} from "react";
import {
    getWorkouts,
    createWorkout,
    deleteWorkout,
} from "../services/workoutService";
import { getUsers, updateUser } from "../services/userService";
import { useToast } from "./ToastContext";

const WorkoutContext = createContext(null);

export function WorkoutProvider({ children }) {
    const { showToast } = useToast();

    const [workouts, setWorkouts] = useState([]);
    const [loadingWorkouts, setLoadingWorkouts] = useState(true);
    const [workoutsError, setWorkoutsError] = useState(null);

    const [userProfile, setUserProfile] = useState(null);
    const [loadingProfile, setLoadingProfile] = useState(true);
    const [profileError, setProfileError] = useState(null);

    const workoutsRef = useRef([]);
    const userProfileRef = useRef(null);

    useEffect(() => {
        workoutsRef.current = workouts;
    }, [workouts]);

    useEffect(() => {
        userProfileRef.current = userProfile;
    }, [userProfile]);

    const fetchWorkouts = useCallback(async () => {
        setLoadingWorkouts(true);
        setWorkoutsError(null);
        try {
            const data = await getWorkouts();
            setWorkouts(Array.isArray(data) ? data : []);
        } catch (err) {
            setWorkoutsError(
                err.message ||
                "Could not load workouts. Make sure the mock API server is running."
            );
        } finally {
            setLoadingWorkouts(false);
        }
    }, []);

    const fetchProfile = useCallback(async () => {
        setLoadingProfile(true);
        setProfileError(null);
        try {
            const users = await getUsers();
            if (Array.isArray(users) && users.length > 0) {
                setUserProfile(users[0]);
                if (users[0].name) {
                    localStorage.setItem("userName", users[0].name);
                }
            }
        } catch (err) {
            setProfileError(
                err.message ||
                "Could not load profile. Make sure the mock API server is running."
            );
        } finally {
            setLoadingProfile(false);
        }
    }, []);

    useEffect(() => {
        fetchWorkouts();
        fetchProfile();
    }, [fetchWorkouts, fetchProfile]);

    const addWorkout = useCallback(
        async (workoutData) => {
            const tempId = `temp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
            const optimisticWorkout = { ...workoutData, id: tempId };

            setWorkouts((prev) => [...prev, optimisticWorkout]);

            try {
                const saved = await createWorkout(workoutData);
                setWorkouts((prev) =>
                    prev.map((w) => (w.id === tempId ? saved : w))
                );
                showToast(`"${workoutData.name}" logged successfully!`, "success");
                return { success: true, data: saved };
            } catch (err) {
                setWorkouts((prev) => prev.filter((w) => w.id !== tempId));
                showToast(
                    err.message || "Failed to log workout. Changes reverted.",
                    "error"
                );
                return { success: false, error: err.message };
            }
        },
        [showToast]
    );

    const removeWorkout = useCallback(
        async (id) => {
            const currentList = workoutsRef.current;
            const removedIndex = currentList.findIndex((w) => w.id === id);
            const removedItem = removedIndex !== -1 ? currentList[removedIndex] : null;

            setWorkouts((prev) => prev.filter((w) => w.id !== id));

            try {
                await deleteWorkout(id);
                showToast("Workout deleted successfully.", "success");
                return { success: true };
            } catch (err) {
                if (removedItem) {
                    setWorkouts((prev) => {
                        if (prev.some((w) => w.id === removedItem.id)) return prev;
                        const next = [...prev];
                        next.splice(Math.min(removedIndex, next.length), 0, removedItem);
                        return next;
                    });
                }
                showToast(
                    err.message || "Failed to delete workout. Changes reverted.",
                    "error"
                );
                return { success: false, error: err.message };
            }
        },
        [showToast]
    );

    const updateProfile = useCallback(
        async (updates) => {
            const previousProfile = userProfileRef.current;
            if (!previousProfile?.id) {
                const msg = "Profile not loaded. Please check the server connection.";
                showToast(msg, "error");
                return { success: false, error: msg };
            }

            setUserProfile((prev) => ({ ...prev, ...updates }));

            try {
                const updated = await updateUser(previousProfile.id, updates);
                setUserProfile(updated);
                if (updated.name) {
                    localStorage.setItem("userName", updated.name);
                }
                showToast("Profile updated successfully!", "success");
                return { success: true, data: updated };
            } catch (err) {
                setUserProfile(previousProfile);
                showToast(
                    err.message || "Failed to update profile. Changes reverted.",
                    "error"
                );
                return { success: false, error: err.message };
            }
        },
        [showToast]
    );

    const stats = useMemo(() => {
        const totalCalories = workouts.reduce(
            (sum, item) => sum + (Number(item.calories) || 0),
            0
        );
        const totalWorkouts = workouts.length;
        const dailyStreak = workouts.length > 0 ? Math.min(workouts.length, 7) : 0;
        return { totalCalories, totalWorkouts, dailyStreak };
    }, [workouts]);

    const value = useMemo(
        () => ({
            workouts,
            loadingWorkouts,
            workoutsError,
            fetchWorkouts,
            addWorkout,
            removeWorkout,
            stats,
            userProfile,
            loadingProfile,
            profileError,
            fetchProfile,
            updateProfile,
        }),
        [
            workouts,
            loadingWorkouts,
            workoutsError,
            fetchWorkouts,
            addWorkout,
            removeWorkout,
            stats,
            userProfile,
            loadingProfile,
            profileError,
            fetchProfile,
            updateProfile,
        ]
    );

    return (
        <WorkoutContext.Provider value={value}>{children}</WorkoutContext.Provider>
    );
}

export function useWorkouts() {
    const context = useContext(WorkoutContext);
    if (!context) {
        throw new Error("useWorkouts must be used inside a <WorkoutProvider>.");
    }
    return context;
}