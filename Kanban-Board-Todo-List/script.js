// HTML 요소 선택
const $ = (selector) => document.querySelector(selector);

// 날짜를 YYYY-MM-DD 형식으로 변환
function localDate(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

// 오늘 날짜
let today = localDate();

// 현재 캘린더의 연도와 월
let calendarMonth = new Date(
  new Date().getFullYear(),
  new Date().getMonth(),
  1,
);

// 날짜 유효성 검사
function validDate(text) {
  if (typeof text !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(text))
    return false;

  const [year, month, day] = text.split("-").map(Number);
  const date = new Date(year, month - 1, day);

  return (
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
  );
}

// 날짜와 요일 표시
function prettyDate(dateText) {
  if (!validDate(dateText)) return "날짜 미정";

  const [year, month, day] = dateText.split("-").map(Number);

  const weekday = ["일", "월", "화", "수", "목", "금", "토"][
    new Date(year, month - 1, day).getDay()
  ];

  return `${year}.${String(month).padStart(2, "0")}.${String(day).padStart(2, "0")} (${weekday})`;
}

// HTML 요소 생성
function element(tag, text, className) {
  const node = document.createElement(tag);

  if (text !== undefined) node.textContent = text;
  if (className) node.className = className;

  return node;
}

function renderCalendar() {
  const year = calendarMonth.getFullYear();
  const month = calendarMonth.getMonth();

  // 연도와 월 표시
  $("#month").textContent = `${year}년 ${month + 1}월`;

  // 요일 생성
  const cells = ["일", "월", "화", "수", "목", "금", "토"].map((day) =>
    element("span", day, "calendar-weekday"),
  );

  // 해당 월의 첫째 날 요일
  const firstWeekday = new Date(year, month, 1).getDay();

  // 첫째 날 이전의 빈칸 생성
  for (let i = 0; i < firstWeekday; i++) {
    cells.push(element("span"));
  }

  // 해당 월의 마지막 날짜
  const lastDate = new Date(year, month + 1, 0).getDate();

  // 날짜 버튼 생성
  for (let day = 1; day <= lastDate; day++) {
    const date = localDate(new Date(year, month, day));
    const cell = element("button", day);

    cell.type = "button";
    cell.dataset.date = date;

    cell.setAttribute("aria-label", `${prettyDate(date)} 할 일 보기`);
    cell.setAttribute("aria-pressed", String(state.date === date));

    // 오늘 날짜에 today 클래스 추가
    if (date === today) {
      cell.classList.add("today");
    }

    // 할 일이 있는 날짜에 점 표시
    if (state.todos.some((todo) => todo.dueDate === date)) {
      cell.append(element("span", "", "dot"));
    }

    cells.push(cell);
  }

  // 요일과 날짜를 HTML에 표시
  $("#days").replaceChildren(...cells);

  // 날짜 선택 해제 버튼 표시 여부
  $("#clear-date").hidden = !state.date;
}

// 날짜 선택
if (clicked.dataset.date) {
  state.date = state.date === clicked.dataset.date ? "" : clicked.dataset.date;

  state.nav = "calendar";

  render();

  $("#board-section").scrollIntoView({
    block: "start",
  });

  return;
}

// 이전 달, 다음 달 이동
if (clicked.id === "prev" || clicked.id === "next") {
  calendarMonth = new Date(
    calendarMonth.getFullYear(),
    calendarMonth.getMonth() + (clicked.id === "next" ? 1 : -1),
    1,
  );

  // 날짜 선택 해제
} else if (clicked.id === "clear-date") {
  state.date = "";
}

const state = {
  todos: loadTodos(),
  keyword: "",
  category: "all",
  priority: "all",
  sortBy: "dueDate",
  sortDirection: "asc",
  date: "",
  nav: "all",
  layout: "board",
};

const matchesDate = !state.date || todo.dueDate === state.date;
function render() {
  renderToday();
  renderBoard();
  renderCalendar();
  renderNotifications();
}
