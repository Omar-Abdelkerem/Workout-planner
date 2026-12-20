import { apiRequest } from "./api";

export function getUsers() {
    return apiRequest("/users");
}

export async function loginUser(email, password) {
    const users = await apiRequest(
        `/users?email=${encodeURIComponent(email)}&password=${encodeURIComponent(password)}`
    );

    if (!users || users.length === 0) {
        throw new Error("Invalid email or password.");
    }

    return users[0];
}

export async function registerUser(userData) {
    const existing = await apiRequest(`/users?email=${encodeURIComponent(userData.email)}`);

    if (existing && existing.length > 0) {
        throw new Error("An account with this email already exists.");
    }

    return apiRequest("/users", {
        method: "POST",
        body: JSON.stringify(userData),
    });
}

export function updateUser(id, userData) {
    return apiRequest(`/users/${id}`, {
        method: "PATCH",
        body: JSON.stringify(userData),
    });
}
