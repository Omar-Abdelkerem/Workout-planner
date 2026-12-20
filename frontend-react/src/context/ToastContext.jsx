import { createContext, useContext, useState, useCallback, useMemo } from "react";
import Toast from "../components/Toast";

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
    const [toast, setToast] = useState(null);

    const showToast = useCallback((message, type = "success") => {
        setToast({ id: Date.now(), message, type });
    }, []);

    const hideToast = useCallback(() => {
        setToast(null);
    }, []);

    const value = useMemo(
        () => ({ showToast, hideToast }),
        [showToast, hideToast]
    );

    return (
        <ToastContext.Provider value={value}>
            {children}
            <Toast toast={toast} onClose={hideToast} />
        </ToastContext.Provider>
    );
}

export function useToast() {
    const context = useContext(ToastContext);
    if (!context) {
        throw new Error("useToast must be used inside a <ToastProvider>.");
    }
    return context;
}