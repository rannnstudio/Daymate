// 로컬 저장소와 화면 간 변경 알림
export const TODO_STORAGE_KEY = "daymate-todos-v1";
export const LEGACY_TODO_STORAGE_KEY = "todos";
export const CATEGORY_STORAGE_KEY = "daymate-categories-v1";
export const CATEGORY_CHANGE_EVENT = "daymate:categories-changed";
export const ALARM_STORAGE_KEY = "daymate-alarm-time";
export const DEFAULT_ALARM_TIME = "08:00";

// 할 일과 달력
export const TODO_STATUS = { TODO: "todo", DONE: "done" };
export const DEFAULT_PRIORITY = "medium";
export const PRIORITY_LABELS = { low: "낮음", medium: "보통", high: "높음" };
export const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];
export const HOME_CALENDAR_CELLS = 42;
export const MOBILE_QUERY = "(max-width: 768px)";
export const TIME_PATTERN = /^([01]\d|2[0-3]):([0-5]\d)$/;
export const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

// CSS 변수 --category-색상에 대응하는 색상 목록
export const CATEGORY_COLORS = Object.freeze([
  "pink", "orange", "blue", "green", "purple", "mint", "brown", "coral",
]);
export const DEFAULT_CATEGORIES = [
  { id: "work", name: "Work", color: "orange" },
  { id: "study", name: "Study", color: "pink" },
  { id: "personal", name: "Personal", color: "blue" },
  { id: "health", name: "Health", color: "green" },
];
export const UNCATEGORIZED = "미분류";
