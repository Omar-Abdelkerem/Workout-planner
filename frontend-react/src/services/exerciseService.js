import exercises from "../data/exercises.json";

const ROUTINE_KEY = "routine";

const delay = (ms = 500) => new Promise((resolve) => setTimeout(resolve, ms));

export async function getExerciseById(id) {
  await delay();
  const exercise = exercises.find((item) => String(item.id) === String(id));
  if (!exercise) {
    throw new Error("Exercise not found.");
  }
  return exercise;
}

export function getRoutine() {
  const saved = localStorage.getItem(ROUTINE_KEY);
  return saved ? JSON.parse(saved) : [];
}

export async function addToRoutine({ exerciseId, name, sets, reps }) {
  await delay(300);
  const routine = getRoutine();

  const alreadyAdded = routine.some(
    (item) => String(item.exerciseId) === String(exerciseId)
  );
  if (alreadyAdded) {
    throw new Error("This exercise is already in your routine.");
  }

  const newItem = { exerciseId, name, sets, reps };
  localStorage.setItem(ROUTINE_KEY, JSON.stringify([...routine, newItem]));
  return newItem;
}