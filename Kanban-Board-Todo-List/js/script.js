// 오늘의 할 일 영역
// DOM 요소 선택
// 할 일 추가 버튼 선택
const addbtn = document.querySelector(".todo-board-top-plus-button");

// 모달창 전체 컨테이너 선택
const modal = document.querySelector(".add-modal");

// 할 일 입력창 선택
const todoInput = document.querySelector("#todo-title");

// 시간 입력창 선택
const todoTime = document.querySelector("#todo-time");

// 카테고리 선택
const todoCategory = document.querySelector("#todo-category");

// 등록 버튼 선택
const submitBtn = document.querySelector(".add-modal .add-btn");

// 취소 버튼 선택
const cancelBtn = document.querySelector(".add-modal .cancel-btn");
const addCloseBtn = document.querySelector(".add-modal .modal-close");

// 할 일이 추가될 보드 영역 선택
const todoList = document.querySelector(".today-todo-list");

// 캘린더 복구
if (
  addbtn &&
  modal &&
  todoInput &&
  todoTime &&
  todoCategory &&
  submitBtn &&
  cancelBtn &&
  todoList
) {
  // 저장된 할 일 데이터 가져오기 (추가)
  const todos = JSON.parse(localStorage.getItem("todos")) || [];

  // 모달창 열기
  addbtn.addEventListener("click", () => {
    modal.hidden = false;
    modal.style.display = "flex";
    modal.setAttribute("aria-hidden", "false");
    modal.classList.add("active");
  });

  // 등록 버튼 클릭 이벤트
  modal.querySelector("form").addEventListener("submit", (event) => {
    event.preventDefault();

    // 제목, 시간, 카테고리 가져오기
    const value = todoInput.value.trim();
    const time = todoTime.value;
    const category = todoCategory.value;

    // 빈 내용이면 등록하지 않기
    if (value === "") {
      return;
    }

    // 새로운 할 일 요소 생성
    const item = document.createElement("li");

    // 제목 요소 생성
    const title = document.createElement("span");
    title.textContent = value;

    // 시간 요소 생성
    const timeText = document.createElement("span");
    timeText.textContent = time;

    // 제목과 카테고리를 묶을 div 생성
    const info = document.createElement("div");

    // 카테고리 요소 생성
    const categoryText = document.createElement("span");
    categoryText.textContent = category;

    // 클래스 추가
    item.classList.add("todo-item");
    title.classList.add("todo-name");
    timeText.classList.add("todo-time");
    categoryText.classList.add("todo-category");
    info.classList.add("todo-info");

    // 제목과 카테고리 묶기
    info.append(title, categoryText);

    // 제목 영역과 시간 추가
    item.append(info, timeText);

    // 할 일 목록에 추가
    todoList.append(item);

    // 할 일 데이터를 배열에 추가 (새로 추가)
    todos.push({
      title: value,
      time: time,
      category: category,
    });

    // 브라우저에 데이터 저장
    localStorage.setItem("todos", JSON.stringify(todos));

    // 입력창 초기화
    todoInput.value = "";
    todoTime.value = "";
    todoCategory.value = "";

    // 포커스 해제 및 이동
    cancelBtn.blur();
    addbtn.focus();

    // 모달창 닫기 (취소 버튼)
    modal.hidden = true;
    modal.classList.remove("active");
    modal.setAttribute("aria-hidden", "true");
    modal.style.display = "none";
  });

  function closeAddModal() {
    cancelBtn.blur();
    addbtn.focus();

    modal.hidden = true;
    modal.classList.remove("active");
    modal.setAttribute("aria-hidden", "true");
    modal.style.display = "none";
  }

  cancelBtn.addEventListener("click", closeAddModal);
  addCloseBtn.addEventListener("click", closeAddModal);

  // 저장된 할 일 목록 불러오기
  todos.forEach((todo) => {
    // 요소 생성
    const item = document.createElement("li");
    const title = document.createElement("span");
    const timeText = document.createElement("span");
    const categoryText = document.createElement("span");
    const info = document.createElement("div");

    // 저장된 데이터 넣기
    title.textContent = todo.title;
    timeText.textContent = todo.time;
    categoryText.textContent = todo.category;

    // 클래스 추가
    item.classList.add("todo-item");
    title.classList.add("todo-name");
    timeText.classList.add("todo-time");
    categoryText.classList.add("todo-category");
    info.classList.add("todo-info");

    // 요소 묶기
    info.append(title, categoryText);
    item.append(info, timeText);

    // 할 일 목록에 추가
    todoList.append(item);
  });
}
// 1. DOM 요소 선택

const $ = (selector) => document.querySelector(selector);
// 캘린더 요소
const calendar = $(".calendar");
const yearMonth = $(".calendar .year-month");
const dates = $(".calendar .dates");
const prevBtn = $(".calendar .go-prev");
const nextBtn = $(".calendar .go-next");
const todayBtn = $(".calendar .go-today");
// 오늘의 진행률 요소
const progressPercent = $(".progress-percent");
const progressBar = $(".progress-bar");
const progressCount = $(".progress-count");

// 2.기본 설정
const storageKey = "daymate-todos-v1";

// 오늘 날짜
let today = localDate();

// 현재 캘린더의 연도와 월
let calendarMonth = new Date(
  new Date().getFullYear(),
  new Date().getMonth(),
  1,
);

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
// 3. 날짜 및 유틸리티 함수
// 날짜를 YYYY-MM-DD 형식으로 변환
function localDate(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return year + "-" + month + "-" + day;
}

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

// 요소 생성
function element(tag, text, className) {
  const node = document.createElement(tag);

  if (text !== undefined) node.textContent = text;
  if (className) node.className = className;

  return node;
}

// 4. 할 일 데이터 관리
// 할 일 데이터 저장하기
function saveTodos() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(state.todos));
  } catch (error) {
    console.error("할 일을 저장하지 못했습니다.", error);
  }
}

// 저장된 할 일 불러오기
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

// 5. 캘린더 화면 렌더링
function renderCalendar() {
  if (!calendar || !yearMonth || !dates) {
    return;
  }
  const year = calendarMonth.getFullYear();
  const month = calendarMonth.getMonth();

  today = localDate();

  // 연도와 월 표시
  yearMonth.textContent = `${year}년 ${month + 1}월`;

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

    // 해당 날짜에 할 일이 있는지 확인
    const hasTodo = state.todos.some((todo) => {
      return todo?.dueDate === date;
    });

    // 할 일이 있는 날짜에 점 표시
    if (hasTodo) {
      cell.classList.add("has-todo");
    }

    // 날짜 버튼 접근성 설정
    cell.setAttribute(
      "aria-label",
      prettyDate(date) + (hasTodo ? "할 일 있음" : "할 일 없음"),
    );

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

  // 생성한 날짜를 HTML에 표시
  dates.replaceChildren(...cells);
}

// 6. 오늘의 진행률 렌더링
function renderProgress() {
  if (!progressPercent || !progressBar || !progressCount) {
    return;
  }
  const currentDate = localDate();
  const todayTodos = state.todos.filter((todo) => {
    return todo?.dueDate === currentDate;
  });
  const total = todayTodos.length;
  const completed = todayTodos.filter((todo) => {
    return todo.status === "done";
  }).length;
  // 진행률 계산
  const percent = total === 0 ? 0 : Math.round((completed / total) * 100);
  progressPercent.textContent = percent + "%";
  progressBar.max = 100;
  progressBar.value = percent;
  progressCount.textContent = completed + " / " + total + "개 완료";
}

// 7. 전체 화면 렌더링
function render() {
  // 팀원 코드 통합 후 연결
  // renderBoard();
  renderCalendar();
  renderProgress();
}
// 8. 캘린더 이벤트
// 이전 달 버튼 이벤트
prevBtn?.addEventListener("click", () => {
  calendarMonth = new Date(
    calendarMonth.getFullYear(),
    calendarMonth.getMonth() - 1,
    1,
  );

  renderCalendar();
});

// 다음 달 버튼 이벤트
nextBtn?.addEventListener("click", () => {
  calendarMonth = new Date(
    calendarMonth.getFullYear(),
    calendarMonth.getMonth() + 1,
    1,
  );

  renderCalendar();
});

// 오늘 날짜 이동 이벤트
todayBtn?.addEventListener("click", () => {
  const now = new Date();
  calendarMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  state.date = "";
  state.nav = "all";
  render();
});

// 날짜 선택 이벤트
dates?.addEventListener("click", (event) => {
  const clicked = event.target.closest("button[data-date]");
  if (!clicked) return;
  const selectedDate = clicked.dataset.date;

  // 같은 날짜를 다시 클릭하면 선택 해제
  state.date = state.date === selectedDate ? "" : selectedDate;
  state.nav = state.date ? "calendar" : "all";

  // 캘린더 화면 갱신
  render();

  // 선택한 날짜에 키보드 포커스 복원
  dates.querySelector(`[data-date="` + selectedDate + `"]`)?.focus();
});

// 9. 다른 탭 데이터 변경 감지
window.addEventListener("storage", (event) => {
  if (
    event.storageArea === localStorage &&
    (event.key === storageKey || event.key === null)
  ) {
    loadTodos();
    render();
  }
});
// 페이지 복귀 시 최신 데이터 갱신
window.addEventListener("pageshow", () => {
  loadTodos();
  render();
});
// 다른 탭을 이용하다가 돌아왔을 때 갱신
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible") {
    loadTodos();
    render();
  }
});
// 10. 최초 화면 설정
loadTodos();
render();

// 오늘 날짜 표시
const todayDate = document.querySelector(".today-date");

if (todayDate) {
  const today = new Date();

  todayDate.textContent = today.toLocaleDateString("ko-KR", {
    year: "numeric",
    month: "long",
    day: "numeric",
    weekday: "long",
  });
}
{
  const profileModal = document.querySelector(".profile-modal");
  const profileBtns = document.querySelectorAll(
    ".mobile-profile, .search-header-button-profile",
  );

  if (profileModal) {
    const profileCloseBtn = profileModal.querySelector(".modal-close");
    const profileCancelBtn = profileModal.querySelector(".cancel-btn");
    let lastProfileBtn = null;
    profileBtns.forEach((button) => {
      button.addEventListener("click", () => {
        lastProfileBtn = button;

        profileModal.classList.add("active");
        profileModal.setAttribute("aria-hidden", "false");

        profileCloseBtn.focus();
      });
    });
    function closeProfileModal() {
      profileModal.classList.remove("active");
      profileModal.setAttribute("aria-hidden", "true");
      lastProfileBtn?.focus();
    }
    profileCloseBtn.addEventListener("click", closeProfileModal);
    profileCancelBtn.addEventListener("click", closeProfileModal);
    profileModal.addEventListener("click", (event) => {
      if (event.target === profileModal) {
        closeProfileModal();
      }
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && profileModal.classList.contains("active")) {
        closeProfileModal();
      }
    });
    profileModal.querySelector("form")?.addEventListener("submit", (event) => {
      event.preventDefault();
    });
  }
}
