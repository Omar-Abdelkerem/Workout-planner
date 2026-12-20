const USERS_KEY = "wp_users";
const SESSION_KEY = "wp_session";

const DEMO_USER = {
  id: 1,
  name: "Demo User",
  email: "demo@workout.com",
  password: "Demo1234",
};

const delay = (ms = 600) => new Promise((resolve) => setTimeout(resolve, ms));

function getUsers() {
  const saved = localStorage.getItem(USERS_KEY);
  if (!saved) {
    localStorage.setItem(USERS_KEY, JSON.stringify([DEMO_USER]));
    return [DEMO_USER];
  }
  return JSON.parse(saved);
}

function toSession(user) {
  return { id: user.id, name: user.name, email: user.email };
}

export async function registerUser({ name, email, password }) {
  await delay();
  const users = getUsers();

  const exists = users.some(
    (u) => u.email.toLowerCase() === email.toLowerCase()
  );
  if (exists) {
    throw new Error("An account with this email already exists.");
  }

  const newUser = { id: Date.now(), name, email, password };
  localStorage.setItem(USERS_KEY, JSON.stringify([...users, newUser]));
  return toSession(newUser);
}

export async function loginUser({ email, password }) {
  await delay();
  const users = getUsers();

  const user = users.find(
    (u) => u.email.toLowerCase() === email.toLowerCase()
  );
  if (!user || user.password !== password) {
    throw new Error("Invalid email or password.");
  }
  return toSession(user);
}

export function saveSession(user) {
  localStorage.setItem(SESSION_KEY, JSON.stringify(user));
}

export function getSession() {
  const saved = localStorage.getItem(SESSION_KEY);
  return saved ? JSON.parse(saved) : null;
}

export function clearSession() {
  localStorage.removeItem(SESSION_KEY);
}