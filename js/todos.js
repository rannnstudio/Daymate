import { createId } from "./id.js";
import {
  TODO_STATUS,
  DEFAULT_PRIORITY,
  TODO_STORAGE_KEY,
  LEGACY_TODO_STORAGE_KEY,
} from "./constants.js";
import { localDate } from "./date.js";

// 날짜 미지정 시 현지 작성일 적용
// 작성일 누락 시 빈 날짜 유지
function withDefaults(todo) {
  const createdAt = new Date(todo.createdAt);
  const createdDate =
    todo.createdAt && !Number.isNaN(createdAt.getTime())
      ? localDate(createdAt)
      : "";
  return {
    ...todo,
    dueDate: todo.dueDate || createdDate,
    priority: todo.priority || DEFAULT_PRIORITY,
  };
}

function readList(key) {
  const value = JSON.parse(localStorage.getItem(key) ?? "[]");
  if (!Array.isArray(value))
    throw new Error("저장된 할 일 목록을 확인해주세요.");
  return value;
}

// 저장소별 독립 조회 및 오류 처리
function readForDisplay(key) {
  try {
    return readList(key)
      .map((todo, index) => ({ todo, index }))
      .filter(({ todo }) => typeof todo?.title === "string")
      .map(({ todo, index }) => ({
        ...withDefaults(todo),
        storageKey: key,
        storageIndex: index,
      }));
  } catch (error) {
    console.error("할 일을 불러오지 못했습니다.", error);
    return [];
  }
}

// 기존 데이터 원본 유지 및 통합 조회
export function loadTodos() {
  const current = readForDisplay(TODO_STORAGE_KEY);
  const legacy = readForDisplay(LEGACY_TODO_STORAGE_KEY);
  const ids = new Set(current.map((todo) => todo.id).filter(Boolean));
  return [...legacy.filter((todo) => !ids.has(todo.id)), ...current];
}

// 추가 및 완료 처리 직전 최신 목록 조회
async function updateTodos(key, update) {
  function save() {
    const todos = readList(key);
    const result = update(todos);

    // 로컬 스토리지에 변경된 할 일 저장
    localStorage.setItem(key, JSON.stringify(todos));

    // 같은 탭에서도 할 일 변경을 감지하도록 이벤트 발생
    window.dispatchEvent(new Event("todos-changed"));

    return result;
  }

  if (navigator.locks) {
    return navigator.locks.request(key, save);
  }

  return save();
}

export function addTodo(todo) {
  return updateTodos(TODO_STORAGE_KEY, (todos) => todos.push(todo));
}

async function updateTodoStatus(todo, changeStatus) {
  const saved = await updateTodos(todo.storageKey, (todos) => {
    const item = todo.id
      ? todos.find((entry) => entry?.id === todo.id)
      : todos[todo.storageIndex];

    if (!item || (!todo.id && (item.id || item.title !== todo.title))) {
      throw new Error(
        "할 일 목록이 변경되었습니다. 새로고침 후 다시 시도해주세요.",
      );
    }

    const now = new Date().toISOString();
    if (!item.id) item.id = createId();

    changeStatus(item, now);
    item.updatedAt = now;
    return item;
  });

  Object.assign(todo, withDefaults(saved));
}

export function setTodoCompleted(todo, checked) {
  return updateTodoStatus(todo, (item, now) => {
    if (checked && item.status !== TODO_STATUS.DONE) {
      item.previousStatus =
        item.status === TODO_STATUS.IN_PROGRESS
          ? TODO_STATUS.IN_PROGRESS
          : TODO_STATUS.TODO;
      item.completedAt = now;
    } else if (!checked) {
      item.completedAt = null;
    }

    item.status = checked
      ? TODO_STATUS.DONE
      : (item.previousStatus ?? TODO_STATUS.TODO);

    if (!checked) delete item.previousStatus;
  });
}

// 할 일 진행 상태 변경
export function moveTodo(todo, status) {
  return updateTodoStatus(todo, (item, now) => {
    // 현재 상태 변경
    item.status = status;

    // 완료 상태로 변경할 때
    if (status === TODO_STATUS.DONE) {
      item.completedAt = item.completedAt || now;
    } else {
      // 완료가 아닌 상태로 변경하면 완료일 초기화
      item.completedAt = null;
    }

    // 이전 상태 기록 제거
    delete item.previousStatus;
  });
}

export function getDateTodos(todos, date) {
  return todos.filter((todo) => todo.dueDate === date);
}

export function onTodosChange(refresh) {
  // 같은 탭에서 할 일 변경 시 갱신
  window.addEventListener("todos-changed", refresh);

  // 다른 탭에서 할 일 변경 시 갱신
  window.addEventListener("storage", (event) => {
    if ([TODO_STORAGE_KEY, LEGACY_TODO_STORAGE_KEY, null].includes(event.key)) {
      refresh();
    }
  });

  // 이전 페이지로 돌아왔을 때 갱신
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) refresh();
  });

  // 다른 화면에서 돌아왔을 때 갱신
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") {
      refresh();
    }
  });
}
// 카테고리 정렬 함수
function sortByCategory() {
  const list = document.querySelector(".today-todo-list");
  const items = Array.from(list.children);
  const order = ["health", "work", "study", "persnal"];
  items.sort((a, b) => {
    const A = a.querySelector(".todo-category-name").textContent.trim();
    const B = b.querySelector(".todo-category-name").textContent.trim();
    return order.indexOf(A) - order.indexOf(B);
  });
  items.forEach((item) => list.appendChild(item));
}
//우선순위
function sortByPriority() {
  const list = document.querySelector(".today-todo-list");
  const items = Array.from(list.querySelectorAll(".todo-item"));
  const order = ["높음", "보통", "낮음"];
  items.sort((a, b) => {
    const A = a.querySelector(".todo-priority").textContent.trim();
    const B = b.querySelector(".todo-priority").textContent.trim();
    return order.indexOf(A) - order.indexOf(B);
  });
  items.forEach((item) => list.appendChild(item));
}
// 정렬 카테고리
// 정렬 버튼 선택
const sortbtn = document.querySelector(".todo-sort-button");

// 정렬 목록 선택
const sortlist = document.querySelector(".todo-sort-list");

// 정렬 목록 안의 모든 버튼 선택
const sortitems = document.querySelectorAll(".todo-sort-list button");

// 정렬 전체 컨테이너 선택
const sortcontainer = document.querySelector(".todo-sort-container");

// 정렬 요소가 존재할 때만 실행
if (sortbtn && sortlist && sortcontainer) {
  const sorttext = sortbtn.querySelector("span");

  // 정렬 버튼 클릭 이벤트
  sortbtn.addEventListener("click", () => {
    sortlist.hidden = !sortlist.hidden;

    sortbtn.setAttribute("aria-expanded", String(!sortlist.hidden));
  });

  // 정렬 목록 클릭 이벤트
  sortitems.forEach((item) => {
    item.addEventListener("click", () => {
      // 기존 선택 상태 제거
      sortitems.forEach((el) => {
        el.classList.remove("active");
      });

      // 클릭한 항목 선택
      item.classList.add("active");

      // 정렬 버튼의 텍스트 변경
      if (sorttext) {
        sorttext.textContent = item.textContent;
      }
      //카테고리 정렬
      if (item.dataset.value === "sort-title") {
        sortByCategory();
      }
      //우선순위정렬
      if (item.dataset.value === "sort-priority") {
        sortByPriority();
      }
      // 정렬 목록 닫기
      sortlist.hidden = true;
      sortbtn.setAttribute("aria-expanded", "false");
    });
  });

  // 정렬 목록 바깥 클릭 시 닫기
  document.addEventListener("click", (e) => {
    if (!sortcontainer.contains(e.target)) {
      sortlist.hidden = true;
      sortbtn.setAttribute("aria-expanded", "false");
    }
  });
}

// 할 일 수정 및 진행 상태 연동
export function editTodo(todo, changes) {
  return updateTodoStatus(todo, (item, now) => {
    // 수정하기 전 상태
    const previousStatus = item.status;

    // 제목, 내용, 카테고리, 우선순위,
    // 날짜, 시간, 진행 상태 수정
    Object.assign(item, changes);

    // 진행 상태를 수정한 경우
    if (changes.status !== undefined) {
      // 완료 상태로 변경
      if (item.status === TODO_STATUS.DONE) {
        // 이미 완료한 할 일이면 완료일 유지
        // 새롭게 완료한 경우 현재 시간 저장
        if (previousStatus !== TODO_STATUS.DONE) {
          item.completedAt = now;
        }
      } else {
        // 완료가 아닌 상태는 완료일 제거
        item.completedAt = null;
      }

      // 이전 진행 상태 기록 제거
      if (previousStatus !== item.status) {
        delete item.previousStatus;
      }
    }
  });
}

export async function deleteTodo(todo) {
  return updateTodos(todo.storageKey, (todos) => {
    const index = todo.id
      ? todos.findIndex((item) => item?.id === todo.id)
      : todo.storageIndex;
    const item = todos[index];
    if (!item || (!todo.id && (item.id || item.title !== todo.title))) {
      throw new Error("삭제할 할 일을 찾지 못했습니다.");
    }
    todos.splice(index, 1);
  });
}
