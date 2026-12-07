// 1. DOM 요소 가져오기
const calendarPage = document.querySelector(".calendar-page");
const yearMonth = calendarPage?.querySelector(".year-month");
const dates = calendarPage?.querySelector(".dates");
const prevBtn = calendarPage?.querySelector(".go-prev");
const nextBtn = calendarPage?.querySelector(".go-next");

// 2. 상수 및 상태 관리
const storageKey = "daymate-todos-v1";
const categories = ["Work", "Study", "Personal", "Health"];
const today = new Date();

const state = {
  todos: [],
  year: today.getFullYear(),
  month: today.getMonth(),
  selectedDate: "",
};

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
    return todo?.dueDate === dateText;
  });
}

// 6. 카테고리 동그라미 생성
function createDots(dateCategories) {
  const dots = document.createElement("div");
  dots.className = "date-dots";
  dots.setAttribute("aria-hidden", "true");
  dateCategories.forEach((category) => {
    const dot = document.createElement("span");

    dot.className = "date-dot";
    dot.classList.add(category.toLowerCase());
    dot.title = category;
    dots.append(dot);
  });
  return dots;
}

// 7. 날짜 요소 생성
function createDate(day) {
  const dateText = getLocalDateText(new Date(state.year, state.month, day));
  const todos = getDateTodos(dateText);
  const isToday = dateText === getLocalDateText(new Date());
  const isSelected = dateText === state.selectedDate;
  const date = document.createElement("div");
  date.className = "date";
  const button = document.createElement("button");
  button.type = "button";
  button.className = "date-btn";
  button.textContent = day;
  button.dataset.date = dateText;
  if (isToday) {
    button.classList.add("today");
    button.setAttribute("aria-current", "date");
  }
  if (isSelected) {
    button.classList.add("selected");
  }
  button.setAttribute("aria-pressed", String(isSelected));
  const dateCategories = categories.filter((category) => {
    return todos.some((todo) => todo.category === category);
  });
  const categoryText = dateCategories.length
    ? ", 카테고리 " + dateCategories.join(", ")
    : "";
  button.setAttribute(
    "aria-label",
    `${state.year}년 ${state.month + 1}월 
     ${day}일, ` +
      `할 일 ${todos.length}개` +
      categoryText,
  );
  date.append(button);
  if (dateCategories.length > 0) {
    date.append(createDots(dateCategories));
  }
  return date;
}

// 8. 캘린더 화면 그리기
function renderCalendarPage() {
  if (!yearMonth || !dates) return;
  const focusedDate = dates.contains(document.activeElement)
    ? document.activeElement.dataset.date
    : "";
  yearMonth.textContent = `${state.year}년 ${state.month + 1}월`;
  const firstDay = new Date(state.year, state.month, 1).getDay();
  const lastDate = new Date(state.year, state.month + 1, 0).getDate();
  const cells = [];
  for (let i = 0; i < firstDay; i++) {
    const empty = document.createElement("div");
    empty.setAttribute("aria-hidden", "true");
    cells.push(empty);
  }
  for (let day = 1; day <= lastDate; day++) {
    cells.push(createDate(day));
  }
  dates.replaceChildren(...cells);
  if (focusedDate) {
    dates
      .querySelector(`[data-date="${focusedDate}"]`)
      ?.focus({ preventScroll: true });
  }
}

// 9. 이전 달과 다음 달 이동
function moveMonth(amount) {
  const nextMonth = new Date(state.year, state.month + amount, 1);
  state.year = nextMonth.getFullYear();
  state.month = nextMonth.getMonth();
  renderCalendarPage();
}
prevBtn?.addEventListener("click", () => {
  moveMonth(-1);
});
nextBtn?.addEventListener("click", () => {
  moveMonth(1);
});

// 10. 날짜 선택 - 이벤트 위임
dates?.addEventListener("click", (event) => {
  const button = event.target.closest(".date-btn");
  if (!button) return;
  const selectedDate = button.dataset.date;
  state.selectedDate = state.selectedDate === selectedDate ? "" : selectedDate;
  renderCalendarPage();
  dates
    .querySelector(`[data-date="${selectedDate}"]`)
    ?.focus({ preventScroll: true });
});

// 11. 다른 탭에서 데이터 변경 시 갱신
window.addEventListener("storage", (event) => {
  if (
    event.storageArea === localStorage &&
    (event.key === storageKey || event.key === null)
  ) {
    loadTodos();
    renderCalendarPage();
  }
});

// 페이지로 돌아왔을 때 최신 데이터 갱신
window.addEventListener("pageshow", () => {
  loadTodos();
  renderCalendarPage();
});

// 다른 탭을 이용하다가 캘린더로 돌아왔을 때 갱신
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible") {
    loadTodos();
    renderCalendarPage();
  }
});

// 12. 최초 실행
loadTodos();
renderCalendarPage();

// 검색창 삭제 버튼
{
  const searchInput = document.querySelector("#todo-search");
  const clearButton = document.querySelector(".search-clear");

  if (searchInput && clearButton) {
    function updateClearButton() {
      clearButton.hidden = searchInput.value.length === 0;
    }

    searchInput.addEventListener("input", updateClearButton);

    clearButton.addEventListener("click", () => {
      searchInput.value = "";
      searchInput.dispatchEvent(new Event("input", { bubbles: true }));
      searchInput.focus();
    });

    updateClearButton();
  }
}
