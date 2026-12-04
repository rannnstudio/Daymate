// 1. DOM 요소 가져오기
const calendarPage = document.querySelector(".calendar-page");
const yearMonth = calendarPage.querySelector(".year-month");
const dates = calendarPage.querySelector(".dates");
const prevBtn = calendarPage.querySelector(".go-prev");
const nextBtn = calendarPage.querySelector(".go-next");

// 2. 상태 관리
const today = new Date();

const state = {
  todos: [],
  year: today.getFullYear(),
  month: today.getMonth(),
  selectedDate: "",
};

const storageKey = "daymate-todos-v1";

const categories = ["Work", "Study", "Personal", "Health"];

// 3. 날짜 형식 변환
function getLocalDateText(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

// 4. 저장된 할 일 불러오기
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

// 5. 해당 날짜의 할 일 찾기
function getDateTodos(dateText) {
  return state.todos.filter((todo) => {
    return todo.dueDate === dateText;
  });
}

// 6. 카테고리 동그라미 생성
function createDots(dateText) {
  const todos = getDateTodos(dateText);

  const dots = document.createElement("div");
  dots.className = "date-dots";

  categories.forEach((category) => {
    const hasTodo = todos.some((todo) => {
      return todo.category === category;
    });

    if (hasTodo) {
      const dot = document.createElement("span");

      dot.className = "date-dot";
      dot.classList.add(category.toLowerCase());
      dot.title = category;

      dots.append(dot);
    }
  });

  return dots;
}

// 7. 날짜 요소 생성
function createDate(day) {
  const dateText = getLocalDateText(new Date(state.year, state.month, day));

  const date = document.createElement("div");
  date.className = "date";

  const button = document.createElement("button");

  button.type = "button";
  button.className = "date-btn";
  button.textContent = day;
  button.dataset.date = dateText;

  // 오늘 날짜
  if (dateText === getLocalDateText(today)) {
    button.classList.add("today");
    button.setAttribute("aria-current", "date");
  }

  // 선택한 날짜
  if (dateText === state.selectedDate) {
    button.classList.add("selected");
  }

  button.setAttribute("aria-pressed", String(dateText === state.selectedDate));

  date.append(button);

  // 할 일이 있는 날짜에만 동그라미 추가
  if (getDateTodos(dateText).length > 0) {
    date.append(createDots(dateText));
  }

  return date;
}

// 8. 캘린더 화면 그리기
function renderCalendarPage() {
  yearMonth.textContent = `${state.year}년 ${state.month + 1}월`;

  dates.innerHTML = "";

  // 해당 월의 시작 요일
  const firstDay = new Date(state.year, state.month, 1).getDay();

  // 해당 월의 마지막 날짜
  const lastDate = new Date(state.year, state.month + 1, 0).getDate();

  // 시작 요일 앞의 빈칸
  for (let i = 0; i < firstDay; i++) {
    const empty = document.createElement("div");

    dates.append(empty);
  }

  // 날짜 생성
  for (let day = 1; day <= lastDate; day++) {
    dates.append(createDate(day));
  }
}

// 9. 이전 달 이동
prevBtn.addEventListener("click", () => {
  state.month--;

  if (state.month < 0) {
    state.month = 11;
    state.year--;
  }

  renderCalendarPage();
});

// 10. 다음 달 이동
nextBtn.addEventListener("click", () => {
  state.month++;

  if (state.month > 11) {
    state.month = 0;
    state.year++;
  }

  renderCalendarPage();
});

// 11. 날짜 선택 - 이벤트 위임
dates.addEventListener("click", (event) => {
  const button = event.target.closest(".date-btn");

  if (!button) return;

  state.selectedDate = button.dataset.date;

  renderCalendarPage();

  dates.querySelector(`[data-date="${state.selectedDate}"]`).focus();
});

// 12. 다른 탭에서 할 일 데이터가 변경되면 갱신
window.addEventListener("storage", (event) => {
  if (event.key === storageKey || event.key === null) {
    loadTodos();
    renderCalendarPage();
  }
});

// 13. 최초 실행
loadTodos();
renderCalendarPage();
