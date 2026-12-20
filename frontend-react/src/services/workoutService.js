import { apiRequest } from "./api";

export function getWorkouts() {
    return apiRequest("/workouts");
}

export function createWorkout(workoutData) {
    return apiRequest("/workouts", {
        method: "POST",
        body: JSON.stringify(workoutData),
    });
}

export function deleteWorkout(id) {
    return apiRequest(`/workouts/${id}`, {
        method: "DELETE",
    });
}
