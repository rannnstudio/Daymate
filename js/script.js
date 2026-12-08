import { bindTodoCheckbox } from "./todo-checkbox.js";
import "./search.js";
import { createId } from "./id.js";
import {
  CATEGORY_CHANGE_EVENT,
  DATE_PATTERN,
  DEFAULT_PRIORITY,
  HOME_CALENDAR_CELLS,
  PRIORITY_LABELS,
  TODO_STATUS,
} from "./constants.js";
import { getCategory, readCategories } from "./category.js";
import { formatTime, localDate, weekday } from "./date.js";
import {
  addTodo,
  getDateTodos,
  loadTodos,
  moveTodo,
  onTodosChange,
  editTodo,
  deleteTodo,
} from "./todos.js";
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

// 할 일 목록 영역
const todoList = document.querySelector(".today-todo-list");
const todoTemplate = document.querySelector("#today-todo-template");
const todoHeading = document.querySelector(".today-todo-heading");
const categoryPreview = document.querySelector(
  ".todo-category-field .todo-category-dot",
);

function paintCategoryDot(dot, color) {
  if (!dot) return;

  dot.hidden = !color;
  dot.style.backgroundColor = color ? `var(--category-${color})` : "";
}

function updateCategoryPreview() {
  const selectedOption = todoCategory?.selectedOptions[0];
  paintCategoryDot(categoryPreview, selectedOption?.dataset.color);
}

function addTodoRow(todo, categories) {
  const item = todoTemplate.content.querySelector("li").cloneNode(true);

  item.dataset.todoId = todo.id;

  const category = getCategory(todo, categories);
  const priority = item.querySelector(".todo-priority");

  bindTodoCheckbox(item, todo, refresh);

  item.querySelector(".todo-name").textContent = todo.title;
  item.querySelector(".todo-category-name").textContent = category.name;
  paintCategoryDot(item.querySelector(".todo-category-dot"), category.color);

  priority.textContent = PRIORITY_LABELS[todo.priority] || "";
  priority.dataset.priority = todo.priority;
  item.querySelector(".todo-time").textContent = formatTime(todo.time);
  const moreBtn = item.querySelector(".todo-more");
  const menu = boardTemplate.content
    .querySelector(".board-menu")
    .cloneNode(true);

  moreBtn.parentElement.append(menu);
  moreBtn.addEventListener("click", (event) => {
    event.stopPropagation();
    const isHidden = menu.hidden;
    closeBoardMenus();
    if (isHidden) {
      menu.hidden = false;
      const rect = moreBtn.getBoundingClientRect();
      menu.style.top = `${rect.top - menu.offsetHeight - 5}px`;
      menu.style.left = `${rect.right - menu.offsetWidth}px`;
    }
  });
  menu.querySelector(".board-edit").addEventListener("click", () => {
    closeBoardMenus();
    openEditTodo(todo);
  });
  menu.querySelector(".board-delete").addEventListener("click", () => {
    closeBoardMenus();
    openDeleteTodo(todo);
  });
  todoList.append(item);
}

/* == 할 일 상세 보기 모달 == */

//DOM 요소 선택
const detailModal = document.querySelector(".todo-detail-modal");
const detailCloseBtn = document.querySelector(".todo-detail-close");
const detailConfirmBtn = document.querySelector(".todo-detail-confirm");

//우선순위 및 상태 한글 표시
const detailPriorityLabels = {
  high: "높음",
  medium: "보통",
  low: "낮음",
};

const detailStatusLabels = {
  todo: "할 일",
  inProgress: "진행 중",
  done: "완료",
};

//상세 정보 표시 함수
function renderTodoDetail(todo) {
  if (!detailModal || !todo) return;

  detailModal.querySelector("#detail-title").textContent =
    todo.title || "제목 없음";

  detailModal.querySelector("#detail-description").textContent =
    todo.description || "등록된 상세 내용이 없습니다.";

  detailModal.querySelector("#detail-category").textContent =
    todo.category || "미지정";

  detailModal.querySelector("#detail-priority").textContent =
    detailPriorityLabels[todo.priority] || "미지정";

  detailModal.querySelector("#detail-date").textContent =
    todo.dueDate || "날짜 미정";

  // 할 일 시간 표시
  detailModal.querySelector("#detail-time").textContent = todo.time
    ? formatTime(todo.time)
    : "시간 미설정";

  detailModal.querySelector("#detail-status").textContent =
    detailStatusLabels[todo.status] || "할 일";

  // 모달 열기
  detailModal.hidden = false;
  detailModal.classList.add("active");
  detailModal.setAttribute("aria-hidden", "false");
}

//상세 보기 모달 닫기
function closeTodoDetail() {
  if (!detailModal) return;

  detailModal.classList.remove("active");
  detailModal.hidden = true;
  detailModal.setAttribute("aria-hidden", "true");
}

//오늘의 할 일 클릭 시 상세 보기
todoList?.addEventListener("click", (event) => {
  // 체크박스, 버튼 등 클릭은 제외
  if (event.target.closest("button, input, a, label")) return;

  const item = event.target.closest("li[data-todo-id]");
  if (!item) return;

  const todo = loadTodos().find((todo) => todo.id === item.dataset.todoId);

  if (todo) renderTodoDetail(todo);
});

//닫기 버튼
detailCloseBtn?.addEventListener("click", closeTodoDetail);
detailConfirmBtn?.addEventListener("click", closeTodoDetail);

//모달 바깥 클릭 시 닫기
detailModal?.addEventListener("click", (event) => {
  if (event.target === detailModal) {
    closeTodoDetail();
  }
});

//ESC 키로 닫기
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && detailModal?.classList.contains("active")) {
    closeTodoDetail();
  }
});

function renderCategoryOptions() {
  if (!todoCategory) return;

  const selectedId = todoCategory.selectedOptions[0]?.dataset.id;
  const colorOptions = CSS.supports("appearance", "base-select");

  const options = readCategories().map(({ id, name, color }) => {
    const option = new Option(name, name);
    option.dataset.id = id;
    option.dataset.color = color;
    option.selected = id === selectedId;

    // 지원 브라우저에서는 펼친 선택지에도 색 원을 표시합니다.
    if (colorOptions) {
      const dot = document.createElement("span");
      dot.className = "todo-category-dot";
      dot.setAttribute("aria-hidden", "true");
      paintCategoryDot(dot, color);
      option.prepend(dot);
    }

    return option;
  });

  todoCategory.replaceChildren(new Option("카테고리 선택", ""), ...options);
  updateCategoryPreview();
}

renderCategoryOptions();
window.addEventListener(CATEGORY_CHANGE_EVENT, () => {
  renderCategoryOptions();
  todoCategory?.addEventListener("change", updateCategoryPreview);
  render();
});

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
  const addForm = modal.querySelector("form");
  const priorityInput = addForm.querySelector("#todo-category-sub");
  const dateInput = addForm.querySelector("#todo-date");
  // 글자 수 표시 요소 선택
  const titleCount = modal.querySelector(".todo-description-top-count");
  const descriptionInput = modal.querySelector("#todo-description");
  const descriptionCount = modal.querySelector(".todo-description-count");

  // 제목 글자 수 계산
  todoInput.addEventListener("input", (event) => {
    titleCount.textContent = event.currentTarget.value.length + "/50자";
  });
  // 상세 내용 글자 수 계산
  descriptionInput.addEventListener("input", (event) => {
    descriptionCount.textContent = event.currentTarget.value.length + "/100자";
  });
  //입력창이 초기화되면 글자 수도 초기화
  addForm.addEventListener("reset", () => {
    titleCount.textContent = "0/50자";
    descriptionCount.textContent = "0/100자";
  });

  // 추가 폼 기본값 설정
  addbtn.addEventListener("click", () => {
    renderCategoryOptions();
    dateInput.value = localDate();
    priorityInput.value = DEFAULT_PRIORITY;
    modal.hidden = false;
    modal.style.display = "flex";
    modal.setAttribute("aria-hidden", "false");
    modal.classList.add("active");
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

  // 입력값 검증 및 할 일 저장
  addForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const title = todoInput.value.trim();
    if (!title || submitBtn.disabled) return;

    const now = new Date().toISOString();
    const todo = {
      id: createId(),
      title,
      status: TODO_STATUS.TODO,
      createdAt: now,
      updatedAt: now,
      completedAt: null,
      categoryId: todoCategory.selectedOptions[0]?.dataset.id ?? "",
      category: todoCategory.value,
      time: todoTime.value,
      description: addForm.querySelector("#todo-description").value.trim(),
      priority: priorityInput.value || DEFAULT_PRIORITY,
      dueDate: dateInput.value || localDate(),
    };

    submitBtn.disabled = true;
    try {
      await addTodo(todo);
    } catch (error) {
      console.error(error);
      alert("할 일을 저장하지 못했습니다.");
      return;
    } finally {
      submitBtn.disabled = false;
    }
    refresh();
    addForm.reset();
    updateCategoryPreview();
    closeAddModal();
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
  date: "",
};

// 날짜 유효성 검사
function validDate(text) {
  if (typeof text !== "string" || !DATE_PATTERN.test(text)) {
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

  const dayName = weekday(new Date(year, month - 1, day));

  return `${year}.${String(month).padStart(2, "0")}.${String(day).padStart(2, "0")} (${dayName})`;
}

// 요소 생성
function element(tag, text, className) {
  const node = document.createElement(tag);

  if (text !== undefined) node.textContent = text;
  if (className) node.className = className;

  return node;
}

// 저장 데이터 기반 목록, 달력, 진행률 갱신
function refresh() {
  state.todos = loadTodos();
  render();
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

    // 해당 날짜의 할 일 유무 확인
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
  while (cells.length < HOME_CALENDAR_CELLS) {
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
  const todayTodos = getDateTodos(state.todos, localDate());
  const total = todayTodos.length;
  const completed = todayTodos.filter((todo) => {
    return todo.status === TODO_STATUS.DONE;
  }).length;
  // 진행률 계산
  const percent = total === 0 ? 0 : Math.round((completed / total) * 100);
  progressPercent.textContent = percent + "%";
  progressBar.max = 100;
  progressBar.value = percent;
  progressCount.textContent = completed + " / " + total + "개 완료";
}

// 할 일 보드 요소
const boardTemplate = document.querySelector("#board-todo-template");

const boardLists = {
  [TODO_STATUS.TODO]: document.querySelector(".todo-board-column .todo-list"),
  [TODO_STATUS.IN_PROGRESS]: document.querySelector(
    ".todo-board-column .progress-list",
  ),
  [TODO_STATUS.DONE]: document.querySelector(".todo-board-column .done-list"),
};

const editModal = document.querySelector(".modal");
const deleteModal = document.querySelector(".delete-modal");

// 수정 모달 글자 수 표시 요소 선택
const editTitleInput = editModal.querySelector("#edit-todo-title");
const editTitleCount = editModal.querySelector(".todo-description-top-count");
const editDescriptionInput = editModal.querySelector("#edit-todo-description");
const editDescriptionCount = editModal.querySelector(".todo-description-count");

// 제목 글자 수 계산
editTitleInput.addEventListener("input", (event) => {
  editTitleCount.textContent = event.currentTarget.value.length + "/50자";
});

// 상세 내용 글자 수 계산
editDescriptionInput.addEventListener("input", (event) => {
  editDescriptionCount.textContent =
    event.currentTarget.value.length + "/100자";
});

let selectedTodo = null;
function openEditTodo(todo) {
  selectedTodo = todo;
  editModal.querySelector("#edit-todo-title").value = todo.title;
  editModal.querySelector("#edit-todo-description").value =
    todo.description || "";
  openBoardModal(editModal);
}
function openDeleteTodo(todo) {
  selectedTodo = todo;

  openBoardModal(deleteModal);
}
function openBoardModal(modal) {
  modal.hidden = false;
  modal.classList.add("active");
  modal.setAttribute("aria-hidden", "false");
}
function closeBoardModal(modal) {
  modal.hidden = true;
  modal.classList.remove("active");
  modal.setAttribute("aria-hidden", "true");
}
editModal.querySelector(".cancel-btn")?.addEventListener("click", () => {
  closeBoardModal(editModal);
});
editModal.querySelector(".modal-close")?.addEventListener("click", () => {
  closeBoardModal(editModal);
});
deleteModal
  .querySelector(".modal-delete-box-button-cancel")
  ?.addEventListener("click", () => {
    closeBoardModal(deleteModal);
  });
deleteModal
  .querySelector(".modal-delete-box-cancel button")
  ?.addEventListener("click", () => {
    closeBoardModal(deleteModal);
  });
function closeBoardMenus() {
  document.querySelectorAll(".board-menu").forEach((menu) => {
    menu.hidden = true;
  });
  document
    .querySelectorAll(".board-menu-container .todo-more")
    .forEach((button) => {
      button.setAttribute("aria-expanded", "false");
    });
}
// 보드 카드 하나 만들기
function createBoardCard(todo, status, refresh) {
  const card = boardTemplate.content.querySelector("li").cloneNode(true);
  const moveButton = card.querySelector(".board-todo-move");

  const nextStatus =
    status === TODO_STATUS.TODO ? TODO_STATUS.IN_PROGRESS : TODO_STATUS.TODO;

  const date =
    typeof todo.dueDate === "string" ? todo.dueDate.replaceAll("-", ".") : "";

  card.querySelector(".board-todo-name").textContent = todo.title;

  card.querySelector(".board-todo-date").textContent = [
    date,
    formatTime(todo.time),
  ]
    .filter(Boolean)
    .join(" ");

  bindTodoCheckbox(card, todo, refresh);

  moveButton.hidden = status === TODO_STATUS.DONE;

  moveButton.textContent =
    nextStatus === TODO_STATUS.IN_PROGRESS ? "진행 중으로" : "해야 할 일로";

  moveButton.addEventListener("click", async () => {
    moveButton.disabled = true;

    try {
      await moveTodo(todo, nextStatus);
    } catch (error) {
      console.error(error);
      alert("할 일 상태를 저장하지 못했습니다.");
    } finally {
      moveButton.disabled = false;
    }

    refresh();
  });

  //수정삭제드롭다운
  const moreBtn = card.querySelector(".todo-more");
  const menu = card.querySelector(".board-menu");
  const editBtn = card.querySelector(".board-edit");
  const deleteBtn = card.querySelector(".board-delete");
  moreBtn.addEventListener("click", (event) => {
    event.stopPropagation();
    const isHidden = menu.hidden;
    closeBoardMenus();
    if (isHidden) {
      menu.hidden = false;
      const rect = moreBtn.getBoundingClientRect();
      menu.style.top = `${rect.top - menu.offsetHeight - 5}px`;
      menu.style.left = `${rect.right - menu.offsetWidth}px`;
      moreBtn.setAttribute("aria-expanded", "true");
    }
  });
  editBtn.addEventListener("click", () => {
    closeBoardMenus();
    openEditTodo(todo);
  });
  deleteBtn.addEventListener("click", () => {
    closeBoardMenus();
    openDeleteTodo(todo);
  });
  // 할 일 카드 클릭 시 상세 보기
  card.addEventListener("click", (event) => {
    // 버튼과 체크박스 클릭은 제외
    if (event.target.closest("button, input, a")) return;
    renderTodoDetail(todo);
  });
  return card;
}
document.addEventListener("click", (event) => {
  if (!event.target.closest(".board-menu-container")) {
    closeBoardMenus();
  }
});
window.addEventListener("scroll", closeBoardMenus, true);
window.addEventListener("resize", closeBoardMenus);

// 전체 할 일을 상태별 열에 표시하기
function renderBoard(todos, refresh) {
  if (!boardTemplate) return;

  // 다시 그릴 때 각 열에서 보던 스크롤 위치를 기억합니다.
  const scrollPositions = new Map();

  for (const list of Object.values(boardLists)) {
    scrollPositions.set(list, list.scrollTop);
    list.replaceChildren();
  }

  for (const todo of todos) {
    const status =
      todo.status === TODO_STATUS.DONE ||
      todo.status === TODO_STATUS.IN_PROGRESS
        ? todo.status
        : TODO_STATUS.TODO;

    boardLists[status].append(createBoardCard(todo, status, refresh));
  }

  for (const [list, scrollTop] of scrollPositions) {
    list.scrollTop = scrollTop;
  }
}

// 7. 전체 화면 렌더링
function render() {
  if (todoList && todoTemplate) {
    const categories = readCategories();
    const currentDate = localDate();
    const selectedDate = state.date || currentDate;

    todoHeading.textContent =
      selectedDate === currentDate
        ? "오늘의 할 일"
        : prettyDate(selectedDate) + " 할 일";

    const dayTodos = getDateTodos(state.todos, selectedDate);
    todoList.replaceChildren();

    if (dayTodos.length === 0) {
      const message = element(
        "li",
        "등록된 할 일이 없어요.",
        "today-todo-empty",
      );
      todoList.append(message);
    } else {
      dayTodos.forEach((todo) => {
        addTodoRow(todo, categories);
      });
    }
  }

  renderBoard(state.todos, refresh);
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
  render();
});

// 날짜 선택 이벤트
dates?.addEventListener("click", (event) => {
  const clicked = event.target.closest("button[data-date]");
  if (!clicked) return;
  const selectedDate = clicked.dataset.date;

  // 같은 날짜 재선택 시 선택 해제
  state.date = state.date === selectedDate ? "" : selectedDate;

  // 캘린더 화면 갱신
  render();

  // 선택한 날짜에 키보드 포커스 복원
  dates.querySelector(`[data-date="` + selectedDate + `"]`)?.focus();
});

onTodosChange(refresh);
refresh();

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
// 메인 검색 결과 드롭다운
const searchForm = document.querySelector(".search-box");
const searchInput = document.querySelector("#todo-search");
const searchResults = document.querySelector(".todo-search-results");
const searchCount = document.querySelector(".todo-search-count");
const searchList = document.querySelector(".todo-search-list");

// 검색 결과 닫기
function closeSearchResults() {
  searchResults.hidden = true;
  searchInput.setAttribute("aria-expanded", "false");
}

// 검색 결과 표시
function renderSearchResults() {
  const keyword = searchInput.value.trim().toLowerCase();

  // 검색어가 없으면 드롭다운 닫기
  if (!keyword) {
    searchCount.textContent = "";
    searchList.replaceChildren();
    closeSearchResults();
    return;
  }
  // 저장된 할 일 검색
  const results = loadTodos().filter((todo) => {
    const text = `${todo.title} ${todo.description ?? ""}`.toLowerCase();
    return text.includes(keyword);
  });

  // 결과 개수 표시
  searchCount.textContent = `검색 결과 ${results.length}개`;

  // 이전 결과 지우기
  searchList.replaceChildren();

  // 결과가 없을 때
  if (results.length === 0) {
    const empty = document.createElement("li");
    empty.textContent = "검색 결과가 없습니다.";
    empty.className = "todo-search-empty";
    searchList.append(empty);
  }

  // 검색 결과 한 줄씩 만들기
  results.forEach((todo) => {
    const li = document.createElement("li");
    const button = document.createElement("button");
    const title = document.createElement("span");
    const priority = document.createElement("span");
    button.type = "button";
    button.className = "todo-search-item";
    title.className = "todo-search-title";
    title.textContent = todo.title;
    priority.className = `todo-search-priority ${todo.priority}`;
    priority.textContent = PRIORITY_LABELS[todo.priority] || "보통";
    button.append(title, priority);
    li.append(button);
    searchList.append(li);

    // 결과 선택
    button.addEventListener("click", () => {
      searchInput.value = todo.title;
      closeSearchResults();
      renderTodoDetail(todo);
    });
  });

  // 결과창 열기
  searchResults.hidden = false;
  searchInput.setAttribute("aria-expanded", "true");
}

// 검색창 클릭과 입력
searchInput.addEventListener("focus", renderSearchResults);
searchInput.addEventListener("input", renderSearchResults);

// 검색 버튼 또는 Enter
searchForm.addEventListener("submit", (event) => {
  event.preventDefault();
  renderSearchResults();
});

// 검색창 밖을 클릭하면 닫기
document.addEventListener("click", (event) => {
  if (!searchForm.contains(event.target)) {
    closeSearchResults();
  }
});

// ESC 키로 닫기
searchInput.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeSearchResults();
    searchInput.blur();
  }
});

// 할 일 변경 시 결과 갱신
onTodosChange(() => {
  if (!searchResults.hidden) {
    renderSearchResults();
  }
});
const editSubmitBtn = editModal.querySelector(".edit-btn");
const deleteSubmitBtn = deleteModal.querySelector(
  ".modal-delete-box-button-delete",
);
editSubmitBtn.addEventListener("click", async () => {
  if (!selectedTodo || editSubmitBtn.disabled) return;
  const title = editModal.querySelector("#edit-todo-title").value.trim();
  const description = editModal
    .querySelector("#edit-todo-description")
    .value.trim();
  if (!title) {
    alert("할 일을 입력해주세요.");
    return;
  }
  editSubmitBtn.disabled = true;
  try {
    await editTodo(selectedTodo, {
      title,
      description,
    });
    closeBoardModal(editModal);
    selectedTodo = null;
    refresh();
  } catch (error) {
    console.error(error);
    alert("수정하지 못했습니다.");
  } finally {
    editSubmitBtn.disabled = false;
  }
});
deleteSubmitBtn.addEventListener("click", async () => {
  if (!selectedTodo || deleteSubmitBtn.disabled) return;
  deleteSubmitBtn.disabled = true;
  try {
    await deleteTodo(selectedTodo);
    closeBoardModal(deleteModal);
    selectedTodo = null;
    refresh();
  } catch (error) {
    console.error(error);
    alert("삭제하지 못했습니다.");
  } finally {
    deleteSubmitBtn.disabled = false;
  }
});
