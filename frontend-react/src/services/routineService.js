import { apiRequest } from "./api";

export function getRoutines() {
    return apiRequest("/routines");
}

export function getRoutineById(id) {
    return apiRequest(`/routines/${id}`);
}

export function createRoutine(routineData) {
    return apiRequest("/routines", {
        method: "POST",
        body: JSON.stringify(routineData),
    });
}

export function updateRoutine(id, routineData) {
    return apiRequest(`/routines/${id}`, {
        method: "PUT",
        body: JSON.stringify(routineData),
    });
}

export function deleteRoutine(id) {
    return apiRequest(`/routines/${id}`, {
        method: "DELETE",
    });
}
