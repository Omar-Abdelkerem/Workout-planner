import { useEffect, useState } from "react";
import FormField from "./FormField";

function AddToRoutineModal({ exerciseName, onClose, onSave }) {
  const [form, setForm] = useState({ sets: "3", reps: "10" });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [submitError, setSubmitError] = useState("");

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const validate = () => {
    const newErrors = {};
    const sets = Number(form.sets);
    const reps = Number(form.reps);

    if (!Number.isInteger(sets) || sets < 1 || sets > 20) {
      newErrors.sets = "Sets must be a whole number from 1 to 20.";
    }
    if (!Number.isInteger(reps) || reps < 1 || reps > 100) {
      newErrors.reps = "Reps must be a whole number from 1 to 100.";
    }
    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError("");

    const validationErrors = validate();
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    setSaving(true);
    try {
      await onSave({ sets: Number(form.sets), reps: Number(form.reps) });
    } catch (error) {
      setSubmitError(error.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="routine-modal-title"
        className="w-full max-w-sm rounded-xl bg-white p-6 shadow-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 id="routine-modal-title" className="mb-4 text-xl font-bold">
          Add {exerciseName} to routine
        </h2>

        {submitError && (
          <p role="alert" className="mb-4 rounded-lg bg-red-100 p-3 text-red-700">
            {submitError}
          </p>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <FormField
            id="sets"
            label="Sets"
            type="number"
            value={form.sets}
            onChange={handleChange}
            error={errors.sets}
          />
          <FormField
            id="reps"
            label="Reps"
            type="number"
            value={form.reps}
            onChange={handleChange}
            error={errors.reps}
          />
          <div className="flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-lg border border-gray-300 py-2 transition hover:bg-gray-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex-1 rounded-lg bg-blue-600 py-2 font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50"
            >
              {saving ? "Saving..." : "Save"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default AddToRoutineModal;