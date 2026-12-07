import { bindTodoCheckbox } from "./todo-checkbox.js";
import "./search.js";
import { CATEGORY_CHANGE_EVENT, PRIORITY_LABELS } from "./constants.js";
import { getCategory, readCategories } from "./category.js";
import { formatTime, localDate, weekday } from "./date.js";
import { getDateTodos, loadTodos, onTodosChange } from "./todos.js";

// 달력 DOM 요소
const calendarPage = document.querySelector(".calendar-page");
const yearMonth = calendarPage?.querySelector(".year-month");
const dates = calendarPage?.querySelector(".dates");
const prevBtn = calendarPage?.querySelector(".go-prev");
const nextBtn = calendarPage?.querySelector(".go-next");

const dayTitle = calendarPage.querySelector(".day-list-title");
const dayList = calendarPage.querySelector(".today-todo-list");
const template = document.querySelector("#day-todo-template");

// 달력과 목록의 공통 선택 날짜
let selectedDate = new Date();
let todos = [];
let categories = [];

function refresh() {
  todos = loadTodos();
  categories = readCategories();
  renderCalendarPage();
}

function categoryColor(category) {
  return category.color ? `var(--category-${category.color})` : "var(--divider)";
}

// 날짜별 카테고리 점 중복 제거
function createDots(dateCategories) {
  const dots = document.createElement("div");
  dots.className = "date-dots";
  dots.setAttribute("aria-hidden", "true");
  dateCategories.forEach((category) => {
    const dot = document.createElement("span");
    dot.className = "date-dot";
    dot.style.backgroundColor = categoryColor(category);
    dot.title = category.name;
    dots.append(dot);
  });
  return dots;
}

function createDate(day) {
  const dateText = localDate(day);
  const items = getDateTodos(todos, dateText);
  const dateCategories = new Map();
  for (const todo of items) {
    const category = getCategory(todo, categories);
    dateCategories.set(category.id ?? category.name, category);
  }

  const date = document.createElement("div");
  date.className = "date";
  const button = document.createElement("button");
  button.type = "button";
  button.className = "date-btn";
  button.textContent = day.getDate();
  button.dataset.date = dateText;
  if (dateText === localDate()) {
    button.setAttribute("aria-current", "date");
  }
  const isSelected = dateText === localDate(selectedDate);
  button.classList.toggle("selected", isSelected);
  button.setAttribute("aria-pressed", String(isSelected));
  const label = [dateText, `할 일 ${items.length}개`, ...Array.from(dateCategories.values(), (category) => category.name)];
  button.setAttribute("aria-label", label.join(", "));
  date.append(button);
  if (dateCategories.size) date.append(createDots(dateCategories));
  return date;
}

// 할 일 템플릿 복제
function createTodoRow(todo) {
  const row = template.content.querySelector("li").cloneNode(true);
  const category = getCategory(todo, categories);
  bindTodoCheckbox(row, todo);
  row.querySelector(".day-name").textContent = todo.title;

  const label = row.querySelector(".day-category");
  label.textContent = category.name;
  label.style.setProperty("--dot-color", categoryColor(category));

  const priority = row.querySelector(".day-priority");
  priority.dataset.priority = todo.priority || "";
  priority.textContent = PRIORITY_LABELS[todo.priority] || "";

  const time = row.querySelector(".day-time");
  time.textContent = formatTime(todo.time);
  if (time.textContent) time.dateTime = todo.time;
  const more = row.querySelector(".day-more");
  const description = row.querySelector(".day-description");
  description.textContent = todo.description || "상세 내용이 없습니다.";
  more.setAttribute("aria-label", todo.title + " 상세 내용");
  more.addEventListener("click", () => {
    description.hidden = !description.hidden;
    more.setAttribute("aria-expanded", String(!description.hidden));
  });
  return row;
}

function renderDayList() {
  const month = selectedDate.getMonth() + 1;
  const day = selectedDate.getDate();
  dayTitle.textContent = `${month}월 ${day}일 (${weekday(selectedDate)})의 할 일`;
  const items = getDateTodos(todos, localDate(selectedDate));
  if (!items.length) {
    const empty = document.createElement("li");
    empty.className = "day-empty";
    empty.textContent = "등록된 할 일이 없어요.";
    dayList.replaceChildren(empty);
    return;
  }
  dayList.replaceChildren(...items.map(createTodoRow));
}

function renderCalendarPage() {
  const year = selectedDate.getFullYear();
  const month = selectedDate.getMonth();
  yearMonth.textContent = `${year}년 ${month + 1}월`;
  const firstDay = new Date(year, month, 1).getDay();
  const lastDate = new Date(year, month + 1, 0).getDate();
  const cells = [];
  for (let i = 0; i < firstDay; i++) {
    const empty = document.createElement("div");
    empty.setAttribute("aria-hidden", "true");
    cells.push(empty);
  }
  for (let day = 1; day <= lastDate; day++) {
    cells.push(createDate(new Date(year, month, day)));
  }
  const focusedDate = document.activeElement?.dataset.date;
  dates.replaceChildren(...cells);
  renderDayList();
  if (focusedDate) dates.querySelector(".selected")?.focus({ preventScroll: true });
}

// 월 이동 시 기본 선택일 (이번 달은 오늘, 다른 달은 1일)
function moveMonth(amount) {
  const next = new Date(selectedDate.getFullYear(), selectedDate.getMonth() + amount, 1);
  const today = new Date();
  const currentMonth = next.getFullYear() === today.getFullYear()
    && next.getMonth() === today.getMonth();
  selectedDate = currentMonth ? today : next;
  renderCalendarPage();
}

prevBtn.addEventListener("click", () => moveMonth(-1));
nextBtn.addEventListener("click", () => moveMonth(1));
dates.addEventListener("click", (event) => {
  const button = event.target.closest(".date-btn");
  if (!button) return;
  selectedDate = new Date(button.dataset.date + "T00:00:00");
  renderCalendarPage();
});

onTodosChange(refresh);
window.addEventListener(CATEGORY_CHANGE_EVENT, refresh);
refresh();
