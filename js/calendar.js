import { bindTodoCheckbox } from "./todo-checkbox.js";
import { bindTodoActions, initTodoActions } from "./todo-action.js";
import "./search.js";
import { CATEGORY_CHANGE_EVENT, PRIORITY_LABELS } from "./constants.js";
import { getCategory, readCategories } from "./category.js";
import { formatTime, localDate, weekday } from "./date.js";
import { getDateTodos, loadTodos, onTodosChange } from "./todos.js";

/* == 달력 DOM 요소 == */

const calendarPage = document.querySelector(".calendar-page");
const yearMonth = calendarPage.querySelector(".year-month");
const dates = calendarPage.querySelector(".dates");
const prevBtn = calendarPage.querySelector(".go-prev");
const nextBtn = calendarPage.querySelector(".go-next");

const dayTitle = calendarPage.querySelector(".day-list-title");
const dayList = calendarPage.querySelector(".today-todo-list");
const template = document.querySelector("#day-todo-template");

/* == 달력 기본 데이터 == */

// 달력과 목록의 공통 선택 날짜
let selectedDate = new Date();
let todos = [];
let categories = [];

// 저장 데이터 다시 불러오기
function refresh() {
  todos = loadTodos();
  categories = readCategories();
  renderCalendarPage();
}

// 카테고리 색상
function categoryColor(category) {
  return category.color
    ? `var(--category-${category.color})`
    : "var(--divider)";
}

/* == 달력 날짜 생성 == */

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

// 날짜 한 칸 생성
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

  // 오늘 날짜 표시
  if (dateText === localDate()) {
    button.setAttribute("aria-current", "date");
  }

  // 선택한 날짜 표시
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

  // 해당 날짜에 할 일이 있으면 카테고리 점 표시
  if (dateCategories.size) {
    date.append(createDots(dateCategories));
  }

  return date;
}

/* == 날짜별 할 일 목록 생성 == */

function createTodoRow(todo) {
  // HTML 템플릿 복제
  const row = template.content.querySelector("li").cloneNode(true);

  // 할 일 고유 ID 저장
  // 기존 데이터에는 ID가 없을 수 있으므로 있을 때만 저장
  if (todo.id) {
    row.dataset.todoId = todo.id;
  }

  // 카테고리 정보
  const category = getCategory(todo, categories);

  // 체크박스 공통 기능 연결
  bindTodoCheckbox(row, todo, refresh);

  // 현재 저장된 진행 상태로 체크박스 표시
  const checkbox = row.querySelector(".todo-check");

  if (checkbox) {
    checkbox.checked = todo.status === "done";
  }

  // 완료 상태에 따라 목록 스타일 적용
  row.classList.toggle("done", todo.status === "done");

  // 할 일 제목
  row.querySelector(".day-name").textContent = todo.title;

  // 카테고리 이름 및 색상
  const label = row.querySelector(".day-category");
  label.textContent = category.name;
  label.style.setProperty("--dot-color", categoryColor(category));

  // 우선순위
  const priority = row.querySelector(".day-priority");
  priority.dataset.priority = todo.priority || "";
  priority.textContent = PRIORITY_LABELS[todo.priority] || "";

  // 시간
  const time = row.querySelector(".day-time");
  time.textContent = formatTime(todo.time);

  if (time.textContent) {
    time.dateTime = todo.time;
  }

  // 상세 내용 유지
  const description = row.querySelector(".day-description");
  description.textContent = todo.description || "상세 내용이 없습니다.";

  // 수정·삭제 공통 모듈 연결
  // 점 세 개 버튼을 누르면 수정·삭제 메뉴 표시
  bindTodoActions(row, todo, "calendar");

  // 할 일 목록 클릭 시 상세 보기 모달 열기
  row.addEventListener("click", (event) => {
    // 체크박스, 수정·삭제 버튼 등은 상세 보기에서 제외
    if (event.target.closest("button, input, label, a, select")) {
      return;
    }

    // 클릭한 할 일의 상세 정보 표시
    // ID가 없는 기존 데이터도 상세 보기 가능
    openTodoDetail(todo);
  });

  return row;
}

/* == 할 일 상세 보기 모달 == */

// 모달 DOM 요소
const detailModal = document.querySelector(".todo-detail-modal");
const detailCloseBtn = document.querySelector(".todo-detail-close");
const detailConfirmBtn = document.querySelector(".todo-detail-confirm");

// 진행 상태 한글 표시
const detailStatusLabels = {
  todo: "해야 할 일",
  inProgress: "진행 중",
  done: "완료함",
};

// 상세 보기 모달 열기
function openTodoDetail(todo) {
  if (!detailModal || !todo) return;

  // 저장된 최신 할 일 정보 조회
  const latestTodo =
    loadTodos().find((item) => todo.id && item.id === todo.id) ||
    loadTodos().find(
      (item) =>
        item.storageKey === todo.storageKey &&
        item.storageIndex === todo.storageIndex,
    ) ||
    todo;

  const category = getCategory(latestTodo, readCategories());

  // 제목
  detailModal.querySelector("#detail-title").textContent =
    latestTodo.title || "제목 없음";

  // 상세 내용
  detailModal.querySelector("#detail-description").textContent =
    latestTodo.description || "등록된 상세 내용이 없습니다.";

  // 카테고리
  detailModal.querySelector("#detail-category").textContent =
    category.name || "미지정";

  // 우선순위
  detailModal.querySelector("#detail-priority").textContent =
    PRIORITY_LABELS[latestTodo.priority] || "미지정";

  // 날짜
  detailModal.querySelector("#detail-date").textContent =
    latestTodo.dueDate || "날짜 미정";

  // 시간
  detailModal.querySelector("#detail-time").textContent = latestTodo.time
    ? formatTime(latestTodo.time)
    : "시간 미설정";

  // 진행 상태
  detailModal.querySelector("#detail-status").textContent =
    detailStatusLabels[latestTodo.status] || "해야 할 일";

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

// ESC 키로 상세 보기 닫기
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && detailModal?.classList.contains("active")) {
    closeTodoDetail();
  }
});

/* == 날짜별 할 일 목록 표시 == */

function renderDayList() {
  const month = selectedDate.getMonth() + 1;
  const day = selectedDate.getDate();

  dayTitle.textContent = `${month}월 ${day}일 (${weekday(selectedDate)})의 할 일`;

  // 선택한 날짜에 등록된 할 일
  const items = getDateTodos(todos, localDate(selectedDate));

  // 할 일이 없을 때
  if (!items.length) {
    const empty = document.createElement("li");
    empty.className = "day-empty";
    empty.textContent = "등록된 할 일이 없어요.";

    dayList.replaceChildren(empty);
    return;
  }

  // 할 일이 있을 때
  dayList.replaceChildren(...items.map(createTodoRow));
}

/* == 달력 전체 화면 렌더링 == */

function renderCalendarPage() {
  const year = selectedDate.getFullYear();
  const month = selectedDate.getMonth();

  // 연도와 월 표시
  yearMonth.textContent = `${year}년 ${month + 1}월`;

  // 해당 월의 첫 번째 요일
  const firstDay = new Date(year, month, 1).getDay();

  // 해당 월의 마지막 날짜
  const lastDate = new Date(year, month + 1, 0).getDate();

  const cells = [];

  // 첫 번째 날짜 이전 빈칸
  for (let i = 0; i < firstDay; i++) {
    const empty = document.createElement("div");
    empty.setAttribute("aria-hidden", "true");
    cells.push(empty);
  }

  // 날짜 생성
  for (let day = 1; day <= lastDate; day++) {
    cells.push(createDate(new Date(year, month, day)));
  }

  // 포커스된 날짜 기억
  const focusedDate = document.activeElement?.dataset.date;

  // 달력 다시 그리기
  dates.replaceChildren(...cells);

  // 선택한 날짜의 할 일 다시 그리기
  renderDayList();

  // 날짜 버튼 포커스 복원
  if (focusedDate) {
    const focusedButton = Array.from(dates.querySelectorAll(".date-btn")).find(
      (button) => button.dataset.date === focusedDate,
    );

    focusedButton?.focus({
      preventScroll: true,
    });
  }
}

/* == 이전 달 / 다음 달 이동 == */

// 월 이동 시 기본 선택일
// 이번 달은 오늘, 다른 달은 1일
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

// 이전 달 버튼
prevBtn.addEventListener("click", () => moveMonth(-1));

// 다음 달 버튼
nextBtn.addEventListener("click", () => moveMonth(1));

// 날짜 버튼 클릭
dates.addEventListener("click", (event) => {
  const button = event.target.closest(".date-btn");

  if (!button) return;

  selectedDate = new Date(button.dataset.date + "T00:00:00");

  renderCalendarPage();
});

/* == 데이터 변경 감지 == */

// 할 일 추가·수정·삭제 시 달력 갱신
onTodosChange(refresh);

// 카테고리 변경 시 달력 갱신
window.addEventListener(CATEGORY_CHANGE_EVENT, refresh);

// 첫 화면 표시
refresh();

/* == 캘린더 수정·삭제 공통 기능 초기화 == */

// todo-action.js에서 수정·삭제 모달 연결
initTodoActions("calendar");

{
  const profileModal = document.querySelector(".profile-modal");
  const profileBtns = document.querySelectorAll(
    ".search-header-button-profile",
  );
  // 모바일 프로필 버튼과 드롭다운
  const mobileProfileBtn = document.querySelector(".mobile-profile");
  const mobileProfileDropdown = document.querySelector(
    "#mobile-profile-dropdown",
  );
  const mobileProfileEditBtn = document.querySelector(".mobile-profile-edit");

  if (profileModal) {
    const profileCloseBtn = profileModal.querySelector(".modal-close");
    const profileCancelBtn = profileModal.querySelector(".cancel-btn");
    // 프로필 글자 수 표시 요소 선택
    const profileInput = profileModal.querySelector("#todo-profile");
    const profileCount = profileModal.querySelector(".todo-profile-top-count");

    // 닉네임 글자 수 계산
    profileInput.addEventListener("input", (event) => {
      profileCount.textContent = event.currentTarget.value.length + " / 20";
    });

    let lastProfileBtn = null;
    profileBtns.forEach((button) => {
      button.addEventListener("click", () => {
        lastProfileBtn = button;

        profileModal.classList.add("active");
        profileModal.setAttribute("aria-hidden", "false");

        profileCloseBtn.focus();
      });
    });
    function closeMobileDropdown() {
      mobileProfileDropdown.hidden = true;
      mobileProfileBtn.setAttribute("aria-expanded", "false");
    }

    // 모바일 프로필 드롭다운 열기/닫기
    mobileProfileBtn?.addEventListener("click", () => {
      if (!mobileProfileDropdown) return;
      const isOpen = mobileProfileDropdown.hidden;

      mobileProfileDropdown.hidden = !isOpen;
      mobileProfileBtn.setAttribute("aria-expanded", String(isOpen));
    });
    // 모바일 프로필 수정 버튼 클릭
    mobileProfileEditBtn?.addEventListener("click", () => {
      // 드롭다운 닫기
      closeMobileDropdown();

      // 기존 프로필 수정 모달 열기
      lastProfileBtn = mobileProfileBtn;
      profileModal.classList.add("active");
      profileModal.setAttribute("aria-hidden", "false");

      // 닫기 버튼으로 포커스 이동
      profileCloseBtn.focus();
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
