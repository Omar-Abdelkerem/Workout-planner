import { apiRequest } from "./api";
import fallbackExercises from "../data/exercises.json";

const ROUTINE_KEY = "routine";

export function getExercises() {
    return apiRequest("/exercises");
}

export async function getExerciseById(id) {
    try {
        return await apiRequest(`/exercises/${id}`);
    } catch {
        const saved = JSON.parse(localStorage.getItem("exercisesList") || "null");
        const list = saved || fallbackExercises;
        const exercise = list.find((item) => String(item.id) === String(id));
        if (!exercise) {
            throw new Error("Exercise not found.");
        }
        return exercise;
    }
}

export function createExercise(exerciseData) {
    return apiRequest("/exercises", {
        method: "POST",
        body: JSON.stringify(exerciseData),
    });
}

export function updateExercise(id, exerciseData) {
    return apiRequest(`/exercises/${id}`, {
        method: "PUT",
        body: JSON.stringify(exerciseData),
    });
}

export function deleteExercise(id) {
    return apiRequest(`/exercises/${id}`, {
        method: "DELETE",
    });
}

export function getRoutine() {
    const saved = localStorage.getItem(ROUTINE_KEY);
    return saved ? JSON.parse(saved) : [];
}

export async function addToRoutine({ exerciseId, name, sets, reps }) {
    const routine = getRoutine();

    const alreadyAdded = routine.some(
        (item) => String(item.exerciseId) === String(exerciseId)
    );
    if (alreadyAdded) {
        throw new Error("This exercise is already in your routine.");
    }

    const newItem = { exerciseId, name, sets, reps };
    localStorage.setItem(ROUTINE_KEY, JSON.stringify([...routine, newItem]));
    return newItem;
}
