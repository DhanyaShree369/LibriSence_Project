// Shared constants and helper functions used across the app.
export const API = "http://localhost:5000/api";

export const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

export const defaultTime = () => {
  const d = new Date();
  d.setHours(d.getHours() + 1, 0, 0, 0);
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
};

export const toISO = (date, time) => new Date(`${date}T${time}:00`).toISOString();
export const fmt = (value) =>
  value ? new Date(value).toLocaleString([], { dateStyle: "medium", timeStyle: "short" }) : "—";
export const timeOnly = (value) =>
  value ? new Date(value).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "—";
export const locationText = (b) => `Floor ${b.floor} · Zone ${b.zone} · Shelf ${b.shelf} · Bay ${b.bay}`;

// Library layout used by the visual shelf map.
export const FLOORS = ["1", "2", "3"];
export const ZONES = ["A", "B", "C"];
export const SHELVES_PER_ZONE = 6;
export const BAYS_PER_SHELF = 6;

// Every book gets a stable colour pair based on its title, so a book looks the same everywhere.
const PALETTE = [
  ["#ff7a59", "#b8321a"], ["#f3b94d", "#a8701a"], ["#46e0ff", "#1573a8"], ["#8b7bff", "#4330b8"],
  ["#ff6f91", "#a8244a"], ["#4fe3b0", "#16795a"], ["#e0a3ff", "#7a2fb0"], ["#7cc4ff", "#2257a8"]
];
export function hashString(text = "") {
  let h = 0;
  for (let i = 0; i < text.length; i++) h = (h * 31 + text.charCodeAt(i)) >>> 0;
  return h;
}
export function bookLook(title) {
  const h = hashString(title);
  const [light, dark] = PALETTE[h % PALETTE.length];
  return { light, dark, height: 150 + (h % 70), width: 30 + (h % 14) };
}
