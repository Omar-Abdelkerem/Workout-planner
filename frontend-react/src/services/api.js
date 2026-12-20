export const API_BASE_URL = "http://localhost:3001";

export async function apiRequest(endpoint, options = {}) {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        headers: {
            "Content-Type": "application/json",
            ...options.headers,
        },
        ...options,
    });

    if (!response.ok) {
        throw new Error(`Request failed (${response.status}): Could not connect to ${endpoint}`);
    }

    // DELETE requests may return an empty body
    const text = await response.text();
    return text ? JSON.parse(text) : null;
}
