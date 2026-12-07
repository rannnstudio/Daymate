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
  return category.color
    ? `var(--category-${category.color})`
    : "var(--divider)";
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
  const label = [
    dateText,
    `할 일 ${items.length}개`,
    ...Array.from(dateCategories.values(), (category) => category.name),
  ];
  button.setAttribute("aria-label", label.join(", "));
  date.append(button);
  if (dateCategories.size) date.append(createDots(dateCategories));
  return date;
}

// 할 일 템플릿 복제
function createTodoRow(todo) {
  const row = template.content.querySelector("li").cloneNode(true);
  row.dataset.todoId = todo.id;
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

/*  할 일 상세 보기 모달  */

// 모달 DOM 요소
const detailModal = document.querySelector(".todo-detail-modal");
const detailCloseBtn = document.querySelector(".todo-detail-close");
const detailConfirmBtn = document.querySelector(".todo-detail-confirm");

// 진행 상태 한글 표시
const detailStatusLabels = {
  todo: "할 일",
  inProgress: "진행 중",
  done: "완료",
};

// 상세 보기 모달 열기
function openTodoDetail(todo) {
  if (!detailModal || !todo) return;

  const category = getCategory(todo, categories);

  // 제목
  detailModal.querySelector("#detail-title").textContent =
    todo.title || "제목 없음";

  // 상세 내용
  detailModal.querySelector("#detail-description").textContent =
    todo.description || "등록된 상세 내용이 없습니다.";

  // 카테고리
  detailModal.querySelector("#detail-category").textContent =
    category.name || "미지정";

  // 우선순위
  detailModal.querySelector("#detail-priority").textContent =
    PRIORITY_LABELS[todo.priority] || "미지정";

  // 날짜
  detailModal.querySelector("#detail-date").textContent =
    todo.dueDate || "날짜 미정";

  // 시간
  detailModal.querySelector("#detail-time").textContent = todo.time
    ? formatTime(todo.time)
    : "시간 미설정";

  // 진행 상태
  detailModal.querySelector("#detail-status").textContent =
    detailStatusLabels[todo.status] || "할 일";

  // 모달 열기
  detailModal.hidden = false;
  detailModal.classList.add("active");
  detailModal.setAttribute("aria-hidden", "false");

  detailCloseBtn?.focus();
}

// 상세 보기 모달 닫기
function closeTodoDetail() {
  if (!detailModal) return;

  detailModal.classList.remove("active");
  detailModal.hidden = true;
  detailModal.setAttribute("aria-hidden", "true");
}

// 상단 X 버튼
detailCloseBtn?.addEventListener("click", closeTodoDetail);

// 하단 닫기 버튼
detailConfirmBtn?.addEventListener("click", closeTodoDetail);

// 모달 바깥 클릭
detailModal?.addEventListener("click", (event) => {
  if (event.target === detailModal) {
    closeTodoDetail();
  }
});

// ESC 키
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && detailModal?.classList.contains("active")) {
    closeTodoDetail();
  }
});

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
  if (focusedDate)
    dates.querySelector(".selected")?.focus({ preventScroll: true });
}

// 월 이동 시 기본 선택일 (이번 달은 오늘, 다른 달은 1일)
function moveMonth(amount) {
  const next = new Date(
    selectedDate.getFullYear(),
    selectedDate.getMonth() + amount,
    1,
  );
  const today = new Date();
  const currentMonth =
    next.getFullYear() === today.getFullYear() &&
    next.getMonth() === today.getMonth();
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

/* == 할 일 목록 클릭 시 상세 보기 모달 == */

dayList.addEventListener("click", (event) => {
  // 체크박스, 점 3개 버튼 등 기존 기능 제외
  if (event.target.closest("button, input, label, a, select")) {
    return;
  }

  // 클릭한 할 일 목록 찾기
  const row = event.target.closest("li[data-todo-id]");

  if (!row || !dayList.contains(row)) return;

  // 해당 할 일 데이터 가져오기
  const todo = loadTodos().find((item) => item.id === row.dataset.todoId);

  // 상세 보기 모달 열기
  if (todo) {
    openTodoDetail(todo);
  }
});
