import { useState, useEffect } from "react";

/**
 * Delays updating a value until the user stops typing for the given delay.
 * Useful for live search inputs so filtering does not run on every single keystroke.
 *
 * @template T
 * @param {T} value - The input value to debounce.
 * @param {number} [delay=300] - Delay in milliseconds before updating the returned value.
 * @returns {T} The debounced value.
 */
export function useDebounce(value, delay = 300) {
    const [debouncedValue, setDebouncedValue] = useState(value);

    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedValue(value);
        }, delay);

        return () => clearTimeout(timer);
    }, [value, delay]);

    return debouncedValue;
}
