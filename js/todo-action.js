import { editTodo, deleteTodo, loadTodos } from "./todos.js";
import { readCategories } from "./category.js";

/* == 할 일 수정·삭제 공통 기능 == */

// 현재 수정하거나 삭제할 할 일
let selectedTodo = null;

// 현재 열려 있는 드롭다운
let openedMenu = null;
let openedButton = null;

// 메인 페이지 모달
const editModal = document.querySelector(".modal");
const deleteModal = document.querySelector(".delete-modal");

// 중복 이벤트 등록 방지
let homeInitialized = false;

// == 캘린더 기능 추가 ==
// 캘린더 수정·삭제 메뉴
let calendarActionMenu = null;
let calendarInitialized = false;

/* == 모달 열기 / 닫기 == */

// 모달 열기
function openModal(modal) {
  if (!modal) return;

  modal.hidden = false;
  modal.classList.add("active");
  modal.setAttribute("aria-hidden", "false");
}

// 모달 닫기
function closeModal(modal) {
  if (!modal) return;

  modal.hidden = true;
  modal.classList.remove("active");
  modal.setAttribute("aria-hidden", "true");

  selectedTodo = null;
}

/* == 수정·삭제 드롭다운 == */

// 열려 있는 드롭다운 닫기
function closeActionMenu() {
  if (openedMenu) {
    openedMenu.hidden = true;

    // 캘린더 메뉴 숨김 처리
    if (openedMenu.classList.contains("calendar-action-menu")) {
      openedMenu.style.display = "none";
    }
  }

  if (openedButton) {
    openedButton.setAttribute("aria-expanded", "false");
  }

  openedMenu = null;
  openedButton = null;
}

// 드롭다운 열기
function openActionMenu(button, menu) {
  // 이미 열린 메뉴인지 확인
  const isOpened = openedMenu === menu && !menu.hidden;

  closeActionMenu();

  // 같은 버튼을 다시 누르면 닫기
  if (isOpened) return;

  menu.hidden = false;

  // 캘린더 드롭다운 표시
  if (menu.classList.contains("calendar-action-menu")) {
    menu.style.display = "flex";
  }

  // 버튼 위치에 맞춰 드롭다운 배치
  const rect = button.getBoundingClientRect();

  menu.style.top = `${rect.top - menu.offsetHeight - 5}px`;
  menu.style.left = `${rect.right - menu.offsetWidth}px`;

  button.setAttribute("aria-expanded", "true");

  openedMenu = menu;
  openedButton = button;
}

/* == 수정 모달 == */

// 수정 모달 열기
function openEditTodo(todo) {
  if (!editModal) return;

  // 저장된 최신 데이터 사용
  selectedTodo = loadTodos().find((item) => item.id === todo.id) || todo;

  // 기존 제목 표시
  editModal.querySelector("#edit-todo-title").value = selectedTodo.title || "";

  // 기존 상세 내용 표시
  editModal.querySelector("#edit-todo-description").value =
    selectedTodo.description || "";

  // 기존 진행 상태 표시
  editModal.querySelector("#edit-todo-status").value =
    selectedTodo.status || "todo";

  openModal(editModal);
}

// 수정 내용 저장
async function saveEditTodo() {
  if (!selectedTodo || !editModal) return;

  const submitBtn = editModal.querySelector(".edit-btn");

  if (submitBtn?.disabled) return;

  const title = editModal.querySelector("#edit-todo-title").value.trim();

  const description = editModal
    .querySelector("#edit-todo-description")
    .value.trim();

  const status = editModal.querySelector("#edit-todo-status").value;

  // 제목 필수 입력
  if (!title) {
    alert("할 일을 입력해주세요.");
    return;
  }

  if (submitBtn) submitBtn.disabled = true;

  try {
    await editTodo(selectedTodo, {
      title,
      description,
      status,
    });

    closeModal(editModal);
  } catch (error) {
    console.error(error);
    alert("수정하지 못했습니다.");
  } finally {
    if (submitBtn) submitBtn.disabled = false;
  }
}

/* == 삭제 모달 == */

// 삭제 확인 모달 열기
function openDeleteTodo(todo) {
  if (!deleteModal) return;

  selectedTodo = loadTodos().find((item) => item.id === todo.id) || todo;

  openModal(deleteModal);
}

// 할 일 삭제
async function confirmDeleteTodo() {
  if (!selectedTodo || !deleteModal) return;

  const deleteBtn = deleteModal.querySelector(
    ".modal-delete-box-button-delete",
  );

  if (deleteBtn?.disabled) return;

  if (deleteBtn) deleteBtn.disabled = true;

  try {
    await deleteTodo(selectedTodo);

    closeModal(deleteModal);
  } catch (error) {
    console.error(error);
    alert("삭제하지 못했습니다.");
  } finally {
    if (deleteBtn) deleteBtn.disabled = false;
  }
}

/* == 할 일 카드에 수정·삭제 연결 == */

export function bindTodoActions(row, todo, mode = "home") {
  // == 캘린더 기능 추가 ==
  if (mode === "calendar") {
    const moreBtn = row.querySelector(".day-more");

    if (!moreBtn) return;

    moreBtn.setAttribute("aria-label", `${todo.title} 수정 및 삭제`);
    moreBtn.setAttribute("aria-expanded", "false");

    moreBtn.addEventListener("click", (event) => {
      event.stopPropagation();

      // 현재 선택한 할 일
      selectedTodo = loadTodos().find((item) => item.id === todo.id) || todo;

      if (calendarActionMenu) {
        openActionMenu(moreBtn, calendarActionMenu);
      }
    });

    return;
  }

  // 기존 메인 페이지 기능
  if (mode !== "home") return;

  // 점 세 개 버튼 찾기
  const moreBtn = row.querySelector(".todo-more");

  if (!moreBtn) return;

  // 기존 보드 메뉴가 있으면 그대로 사용
  let menu = row.querySelector(".board-menu");

  // 오늘의 할 일은 보드 메뉴를 복제해서 사용
  if (!menu) {
    const template = document.querySelector("#board-todo-template");

    const menuTemplate = template?.content.querySelector(".board-menu");

    if (!menuTemplate) return;

    menu = menuTemplate.cloneNode(true);

    moreBtn.parentElement.append(menu);
  }

  // 처음에는 메뉴 숨기기
  menu.hidden = true;

  // 점 세 개 버튼 클릭
  moreBtn.addEventListener("click", (event) => {
    event.stopPropagation();

    openActionMenu(moreBtn, menu);
  });

  // 수정 버튼 클릭
  menu.querySelector(".board-edit")?.addEventListener("click", (event) => {
    event.stopPropagation();

    closeActionMenu();
    openEditTodo(todo);
  });

  // 삭제 버튼 클릭
  menu.querySelector(".board-delete")?.addEventListener("click", (event) => {
    event.stopPropagation();

    closeActionMenu();
    openDeleteTodo(todo);
  });
}

/* == 메인 페이지 이벤트 초기화 == */

export function initTodoActions(mode = "home") {
  // == 캘린더 기능 추가 ==
  if (mode === "calendar") {
    initCalendarActions();
    return;
  }

  // 기존 메인 페이지 기능
  if (mode !== "home" || homeInitialized) return;

  if (!editModal || !deleteModal) {
    console.warn("수정·삭제 모달을 찾을 수 없습니다.");
    return;
  }

  homeInitialized = true;

  // 수정 저장 버튼
  editModal.querySelector(".edit-btn")?.addEventListener("click", saveEditTodo);

  // 수정 취소 버튼
  editModal
    .querySelector(".cancel-btn")
    ?.addEventListener("click", () => closeModal(editModal));

  // 수정 X 버튼
  editModal
    .querySelector(".modal-close")
    ?.addEventListener("click", () => closeModal(editModal));

  // 삭제 확정 버튼
  deleteModal
    .querySelector(".modal-delete-box-button-delete")
    ?.addEventListener("click", confirmDeleteTodo);

  // 삭제 취소 버튼
  deleteModal
    .querySelector(".modal-delete-box-button-cancel")
    ?.addEventListener("click", () => closeModal(deleteModal));

  // 삭제 X 버튼
  deleteModal
    .querySelector(".modal-delete-box-cancel button")
    ?.addEventListener("click", () => closeModal(deleteModal));

  // 모달 바깥 클릭 시 닫기
  [editModal, deleteModal].forEach((modal) => {
    modal.addEventListener("click", (event) => {
      if (event.target === modal) {
        closeModal(modal);
      }
    });
  });

  // 드롭다운 외부 클릭 시 닫기
  document.addEventListener("click", (event) => {
    if (!event.target.closest(".board-menu-container, .board-menu")) {
      closeActionMenu();
    }
  });

  // 화면 스크롤 또는 크기 변경 시 닫기
  window.addEventListener("scroll", closeActionMenu, true);
  window.addEventListener("resize", closeActionMenu);

  // ESC 키로 닫기
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;

    closeActionMenu();

    if (!editModal.hidden) closeModal(editModal);
    if (!deleteModal.hidden) closeModal(deleteModal);
  });
}

/* ======================================
   캘린더 수정·삭제 기능 추가
====================================== */

// 캘린더 수정·삭제 기능 초기화
function initCalendarActions() {
  if (calendarInitialized) return;

  // 캘린더 수정 모달
  const calendarEditModal = document.querySelector("#calendar-edit-modal");

  // 캘린더 삭제 모달
  const calendarDeleteModal = document.querySelector("#delete-modal");

  if (!calendarEditModal || !calendarDeleteModal) {
    console.warn("캘린더 수정·삭제 모달을 찾을 수 없습니다.");
    return;
  }

  calendarInitialized = true;

  /* == 캘린더 수정·삭제 드롭다운 생성 == */

  calendarActionMenu = document.createElement("div");
  calendarActionMenu.className = "calendar-action-menu";
  calendarActionMenu.hidden = true;

  calendarActionMenu.innerHTML = `
    <button type="button" class="calendar-action-edit">수정</button>
    <button type="button" class="calendar-action-delete">삭제</button>
  `;

  // 드롭다운 디자인
  Object.assign(calendarActionMenu.style, {
    display: "none",
    position: "fixed",
    flexDirection: "column",
    width: "120px",
    padding: "6px",
    backgroundColor: "#fff",
    border: "1px solid #e5e5e5",
    borderRadius: "10px",
    boxShadow: "0 4px 12px rgba(0, 0, 0, 0.12)",
    zIndex: "10000",
  });

  // 메뉴 버튼 디자인
  calendarActionMenu.querySelectorAll("button").forEach((button) => {
    Object.assign(button.style, {
      width: "100%",
      padding: "10px",
      border: "none",
      borderRadius: "6px",
      backgroundColor: "transparent",
      textAlign: "left",
      cursor: "pointer",
      fontSize: "14px",
    });
  });

  calendarActionMenu.querySelector(".calendar-action-delete").style.color =
    "#d34b4b";

  document.body.append(calendarActionMenu);

  /* == 수정 버튼 클릭 == */

  calendarActionMenu
    .querySelector(".calendar-action-edit")
    .addEventListener("click", (event) => {
      event.stopPropagation();

      closeActionMenu();

      if (!selectedTodo) return;

      const todo = selectedTodo;

      // 기존 제목 표시
      calendarEditModal.querySelector("#calendar-edit-title").value =
        todo.title || "";

      // 기존 상세 내용 표시
      calendarEditModal.querySelector("#calendar-edit-description").value =
        todo.description || "";

      // 기존 날짜 표시
      calendarEditModal.querySelector("#calendar-edit-date").value =
        todo.dueDate || "";

      // 카테고리 목록 가져오기
      const categorySelect = calendarEditModal.querySelector(
        "#calendar-edit-category",
      );

      const categories = readCategories();

      categorySelect.replaceChildren(new Option("카테고리 선택", ""));

      categories.forEach((category) => {
        categorySelect.add(new Option(category.name, category.id));
      });

      // 기존 카테고리 선택
      const currentCategory = categories.find(
        (category) =>
          category.id === todo.categoryId || category.name === todo.category,
      );

      categorySelect.value = currentCategory?.id || "";

      // 기존 우선순위 표시
      calendarEditModal.querySelector("#calendar-edit-priority").value =
        todo.priority || "medium";

      // 기존 시간 표시
      calendarEditModal.querySelector("#calendar-edit-time").value =
        todo.time || "";

      // 기존 진행 상태 표시
      calendarEditModal.querySelector("#calendar-edit-status").value =
        todo.status || "todo";

      // 수정 모달 열기
      openModal(calendarEditModal);
    });

  /* == 수정 내용 저장 == */

  calendarEditModal
    .querySelector("form")
    .addEventListener("submit", async (event) => {
      event.preventDefault();

      if (!selectedTodo) return;

      const submitBtn = calendarEditModal.querySelector(
        "#calendar-edit-submit",
      );

      if (!submitBtn || submitBtn.disabled) return;

      // 수정 모달 입력값 가져오기
      const title = calendarEditModal
        .querySelector("#calendar-edit-title")
        .value.trim();

      const description = calendarEditModal
        .querySelector("#calendar-edit-description")
        .value.trim();

      const dueDate = calendarEditModal.querySelector(
        "#calendar-edit-date",
      ).value;

      const time = calendarEditModal.querySelector("#calendar-edit-time").value;

      const priority = calendarEditModal.querySelector(
        "#calendar-edit-priority",
      ).value;

      const status = calendarEditModal.querySelector(
        "#calendar-edit-status",
      ).value;

      const categoryId = calendarEditModal.querySelector(
        "#calendar-edit-category",
      ).value;

      const category = readCategories().find((item) => item.id === categoryId);

      // 입력값 검사
      if (!title) {
        alert("할 일 제목을 입력해주세요.");
        return;
      }

      if (!dueDate) {
        alert("날짜를 선택해주세요.");
        return;
      }

      if (!["todo", "inProgress", "done"].includes(status)) {
        alert("진행 상태를 확인해주세요.");
        return;
      }

      submitBtn.disabled = true;

      try {
        // 최신 저장 데이터에서 수정할 할 일 확인
        const currentTodo =
          loadTodos().find(
            (item) => selectedTodo.id && item.id === selectedTodo.id,
          ) ||
          loadTodos().find(
            (item) =>
              item.storageKey === selectedTodo.storageKey &&
              item.storageIndex === selectedTodo.storageIndex,
          );

        if (!currentTodo) {
          throw new Error("수정할 할 일을 찾지 못했습니다.");
        }

        // 수정 내용 전체 저장
        await editTodo(currentTodo, {
          title,
          description,
          dueDate,
          time,
          priority: priority || "medium",
          status,
          categoryId: category?.id || "",
          category: category?.name || "",
        });

        // 저장 완료 후 모달 닫기
        closeModal(calendarEditModal);
      } catch (error) {
        console.error(error);
        alert("할 일을 수정하지 못했습니다.");
      } finally {
        submitBtn.disabled = false;
      }
    });

  /* == 삭제 버튼 클릭 == */

  calendarActionMenu
    .querySelector(".calendar-action-delete")
    .addEventListener("click", (event) => {
      event.stopPropagation();

      closeActionMenu();

      if (!selectedTodo) return;

      // 삭제 확인 모달 열기
      openModal(calendarDeleteModal);
    });

  /* == 실제 할 일 삭제 == */

  const calendarDeleteBtn = calendarDeleteModal.querySelector("#delete-delete");

  calendarDeleteBtn?.addEventListener("click", async () => {
    if (!selectedTodo || calendarDeleteBtn.disabled) return;

    calendarDeleteBtn.disabled = true;

    try {
      await deleteTodo(selectedTodo);

      closeModal(calendarDeleteModal);
    } catch (error) {
      console.error(error);
      alert("할 일을 삭제하지 못했습니다.");
    } finally {
      calendarDeleteBtn.disabled = false;
    }
  });

  /* == 수정 모달 취소 및 닫기 == */

  calendarEditModal
    .querySelector("#calendar-edit-close")
    ?.addEventListener("click", () => closeModal(calendarEditModal));

  calendarEditModal
    .querySelector("#calendar-edit-cancel")
    ?.addEventListener("click", () => closeModal(calendarEditModal));

  /* == 삭제 모달 취소 및 닫기 == */

  calendarDeleteModal
    .querySelector("#delete-modal-close")
    ?.addEventListener("click", () => closeModal(calendarDeleteModal));

  calendarDeleteModal
    .querySelector("#delete-cancel")
    ?.addEventListener("click", () => closeModal(calendarDeleteModal));

  /* == 모달 바깥 클릭 시 닫기 == */

  [calendarEditModal, calendarDeleteModal].forEach((modal) => {
    modal.addEventListener("click", (event) => {
      if (event.target === modal) {
        closeModal(modal);
      }
    });
  });

  /* == 메뉴 바깥 클릭 시 닫기 == */

  document.addEventListener("click", (event) => {
    if (!event.target.closest(".day-more, .calendar-action-menu")) {
      closeActionMenu();
    }
  });

  /* == 스크롤 및 창 크기 변경 시 메뉴 닫기 == */

  window.addEventListener("scroll", closeActionMenu, true);
  window.addEventListener("resize", closeActionMenu);

  /* == ESC 키로 닫기 == */

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;

    closeActionMenu();

    if (!calendarEditModal.hidden) {
      closeModal(calendarEditModal);
    }

    if (!calendarDeleteModal.hidden) {
      closeModal(calendarDeleteModal);
    }
  });
}
