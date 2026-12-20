import { memo } from "react";

function StatCard({ title, value, unit, icon }) {
    return (
        <div className="bg-gray-300 dark:bg-gray-800 p-6 rounded-2xl flex flex-col justify-center items-center text-center shadow-sm transition">
            <div aria-hidden="true" className="text-2xl mb-1">{icon}</div>
            <span className="font-bold text-base md:text-lg text-gray-800 dark:text-gray-200">
                {title}
            </span>
            <span className="text-2xl md:text-3xl font-extrabold text-black dark:text-white mt-2">
                {value}{" "}
                {unit && (
                    <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
                        {unit}
                    </span>
                )}
            </span>
        </div>
    );
}

export default memo(StatCard);