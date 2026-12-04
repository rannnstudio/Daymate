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
  if (typeof text !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(text)) {
    return false;
  }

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

// 캘린더 상태 관리
const state = {
  todos: [],
  keyword: "",
  category: "all",
  priority: "all",
  sortBy: "dueDate",
  sortDirection: "asc",
  date: "",
  nav: "all",
  layout: "board",
};

// 할 일 데이터 저장 키
const storageKey = "daymate-todos-v1";

// 할 일 데이터 저장
function saveTodos() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(state.todos));
  } catch (error) {
    console.error("할 일을 저장하지 못했습니다.", error);
  }
}

// 저장된 할 일 데이터 불러오기
function loadTodos() {
  try {
    const saved = localStorage.getItem(storageKey);
    const todos = saved ? JSON.parse(saved) : [];

    state.todos = Array.isArray(todos) ? todos : [];
  } catch (error) {
    console.error("할 일을 불러오지 못했습니다.", error);
    state.todos = [];
  }
}

// 캘린더 화면 그리기
function renderCalendar() {
  const year = calendarMonth.getFullYear();
  const month = calendarMonth.getMonth();

  today = localDate();

  // 연도와 월 표시
  $(".calendar .year-month").textContent = `${year}년 ${month + 1}월`;

  // 날짜를 저장할 배열
  const cells = [];

  // 해당 월의 첫째 날 요일
  const firstWeekday = new Date(year, month, 1).getDay();

  // 첫째 날 이전의 빈칸 생성
  for (let i = 0; i < firstWeekday; i++) {
    cells.push(element("span", "", "date other"));
  }

  // 해당 월의 마지막 날짜
  const lastDate = new Date(year, month + 1, 0).getDate();

  // 날짜 버튼 생성
  for (let day = 1; day <= lastDate; day++) {
    const date = localDate(new Date(year, month, day));

    const cell = element("button", day, "date");

    cell.type = "button";
    cell.dataset.date = date;

    // 해당 날짜에 등록된 할 일이 있는지 확인
    const hasTodo = state.todos.some((todo) => {
      return todo?.dueDate === date;
    });

    // 할 일이 있는 날짜에만 점 표시
    if (hasTodo) {
      cell.classList.add("has-todo");
    }

    cell.setAttribute("aria-label", `${prettyDate(date)} 할 일 보기`);

    cell.setAttribute("aria-pressed", String(state.date === date));

    // 오늘 날짜 강조
    if (date === today) {
      cell.classList.add("today");
      cell.setAttribute("aria-current", "date");
    }

    // 선택한 날짜 강조
    if (state.date === date) {
      cell.classList.add("selected");
    }

    cells.push(cell);
  }

  // 날짜 영역을 7열 6행으로 유지
  while (cells.length < 42) {
    cells.push(element("span", "", "date other"));
  }

  // 날짜를 HTML에 표시
  $(".calendar .dates").replaceChildren(...cells);
}

// 이전 달 이동
$(".calendar .go-prev").addEventListener("click", () => {
  calendarMonth = new Date(
    calendarMonth.getFullYear(),
    calendarMonth.getMonth() - 1,
    1,
  );

  renderCalendar();
});

// 다음 달 이동
$(".calendar .go-next").addEventListener("click", () => {
  calendarMonth = new Date(
    calendarMonth.getFullYear(),
    calendarMonth.getMonth() + 1,
    1,
  );

  renderCalendar();
});

// 오늘 날짜로 이동
$(".calendar .go-today")?.addEventListener("click", () => {
  const now = new Date();

  calendarMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  state.date = "";

  renderCalendar();
});

// 날짜 선택 — 이벤트 위임
$(".calendar .dates").addEventListener("click", (event) => {
  const clicked = event.target.closest("button[data-date]");

  if (!clicked) return;

  const selectedDate = clicked.dataset.date;

  // 같은 날짜를 다시 클릭하면 선택 해제
  state.date = state.date === selectedDate ? "" : selectedDate;

  state.nav = "calendar";

  // 캘린더 다시 그리기
  renderCalendar();

  // 선택한 날짜에 키보드 포커스 복원
  $(`.calendar .date[data-date="${selectedDate}"]`)?.focus();
});

// 다른 탭에서 데이터가 변경되면 갱신
window.addEventListener("storage", (event) => {
  if (
    event.storageArea === localStorage &&
    (event.key === storageKey || event.key === null)
  ) {
    loadTodos();
    renderCalendar();
  }
});

// 최초 캘린더 실행
loadTodos();
renderCalendar();
