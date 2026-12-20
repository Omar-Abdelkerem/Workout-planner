import { useState, useEffect } from "react";

/**
 * Stores state in React and automatically keeps it synced with browser localStorage.
 *
 * @template T
 * @param {string} key - The localStorage key name.
 * @param {T} initialValue - Default value used when nothing is saved in localStorage yet.
 * @returns {[T, Function]} A stateful value and a setter function, just like useState.
 */
export function useLocalStorage(key, initialValue) {
    const [storedValue, setStoredValue] = useState(() => {
        try {
            const item = localStorage.getItem(key);
            return item !== null ? JSON.parse(item) : initialValue;
        } catch {
            return initialValue;
        }
    });

    useEffect(() => {
        try {
            if (storedValue === null || storedValue === undefined) {
                localStorage.removeItem(key);
            } else {
                localStorage.setItem(key, JSON.stringify(storedValue));
            }
        } catch {
            // Ignore storage quota errors
        }
    }, [key, storedValue]);

    return [storedValue, setStoredValue];
}
