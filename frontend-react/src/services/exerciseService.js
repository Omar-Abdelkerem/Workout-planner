import { apiRequest } from "./api";

export function getExercises() {
    return apiRequest("/exercises");
}

export function getExerciseById(id) {
    return apiRequest(`/exercises/${id}`);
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
