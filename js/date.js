import { TIME_PATTERN, WEEKDAYS } from "./constants.js";

// 현지 날짜 변환 (YYYY-MM-DD)
export function localDate(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function weekday(date) {
  return WEEKDAYS[date.getDay()];
}

export function formatTime(time) {
  if (!TIME_PATTERN.test(time)) return "";
  const [hour, minute] = time.split(":");
  const period = Number(hour) < 12 ? "오전" : "오후";
  const displayHour = String(Number(hour) % 12 || 12).padStart(2, "0");
  return `${period} ${displayHour}:${minute}`;
}
