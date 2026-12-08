import { createId } from "./id.js";
import {
  ALARM_STORAGE_KEY,
  DEFAULT_ALARM_TIME,
  TIME_PATTERN,
  CATEGORY_CHANGE_EVENT,
  CATEGORY_COLORS,
} from "./constants.js";
import { readCategories, updateCategories } from "./category.js";
import { formatTime } from "./date.js";

document.addEventListener("DOMContentLoaded", () => {
  /* == DOM 요소 선택 == */

  const alarmTimeBtn = document.querySelector("#alarm-time-btn");
  const alarmPopup = document.querySelector("#alarm-time-popup");
  const alarmInput = document.querySelector("#alarm-time-input");
  const alarmSaveBtn = document.querySelector("#alarm-save-btn");
  const alarmCancelBtn = document.querySelector("#alarm-cancel-btn");
  const alarmTimeValue = document.querySelector(".alarm-time-value");

  // 필수 요소 누락 시 종료
  if (
    !alarmTimeBtn ||
    !alarmPopup ||
    !alarmInput ||
    !alarmSaveBtn ||
    !alarmCancelBtn ||
    !alarmTimeValue
  ) {
    return;
  }

  // 입력창 접근성 이름 지정
  alarmInput.setAttribute("aria-label", "알림 받을 시간");

  // 시간 형식 검증
  function isValidTime(time) {
    if (typeof time !== "string") return false;

    return TIME_PATTERN.test(time);
  }

  /* == 저장된 시간 불러오기 == */

  function loadAlarmTime() {
    try {
      const savedTime = localStorage.getItem(ALARM_STORAGE_KEY);

      return isValidTime(savedTime) ? savedTime : DEFAULT_ALARM_TIME;
    } catch (error) {
      console.warn("알림 시간 불러오기 실패:", error);
      return DEFAULT_ALARM_TIME;
    }
  }

  // 현재 확정된 시간
  let currentTime = loadAlarmTime();

  /* == 화면에 시간 반영 == */

  function renderAlarmTime() {
    alarmTimeValue.textContent = formatTime(currentTime);
    alarmInput.value = currentTime;
  }

  /* == 설정창 열기 / 닫기 == */

  function setPopupOpen(isOpen, targetBtn = alarmTimeBtn) {
    alarmPopup.hidden = !isOpen;

    alarmTimeBtn.setAttribute("aria-expanded", String(isOpen));

    // 닫힐 때 버튼으로 키보드 포커스 복귀
    if (!isOpen && alarmPopup.contains(document.activeElement)) {
      alarmTimeBtn.focus();
    }
  }

  /* == 알림 시간 버튼 이벤트 == */

  alarmTimeBtn.addEventListener("click", (event) => {
    // 버튼 내부 요소 클릭 시 상위 버튼 탐색
    const button = event.target.closest("#alarm-time-btn");
    if (!button) return;
    const isOpen = !alarmPopup.hidden;

    if (isOpen) {
      setPopupOpen(false);
      return;
    }

    // 현재 저장된 시간을 입력창에 복원
    alarmInput.value = currentTime;

    setPopupOpen(true, button);
  });

  /* == 시간 입력창(박스 전체) 클릭 시 선택창 열기 == */
  function openTimePicker(event) {
    event.preventDefault();
    try {
      alarmInput.showPicker();
    } catch (error) {
      // 팝업 중복 열기 오류 무시
    }
  }

  alarmInput.addEventListener("mousedown", openTimePicker);

  /* == 취소 버튼 이벤트 == */

  alarmCancelBtn.addEventListener("click", () => {
    // 변경 전 시간으로 복원
    alarmInput.value = currentTime;

    setPopupOpen(false);
  });

  /* == 저장 버튼 이벤트 == */

  alarmSaveBtn.addEventListener("click", () => {
    const selectedTime = alarmInput.value;

    // 잘못된 시간 저장 방지
    if (!isValidTime(selectedTime)) {
      alarmInput.focus();
      return;
    }

    // 현재 설정값 업데이트
    currentTime = selectedTime;

    // 화면에 적용
    renderAlarmTime();

    // 브라우저에 저장
    try {
      localStorage.setItem(ALARM_STORAGE_KEY, currentTime);
    } catch (error) {
      console.warn("알림 시간 저장 실패:", error);
    }

    setPopupOpen(false);
  });

  /* == ESC 키로 설정창 닫기 == */

  alarmPopup.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      alarmInput.value = currentTime;
      setPopupOpen(false);
    }
  });

  /* == 최초 화면 설정 == */

  renderAlarmTime();
  setPopupOpen(false);
});

/* == 알림 토글 상태 저장 및 복원 == */

document.addEventListener("DOMContentLoaded", () => {
  const toggles = [
    document.querySelector("#todo-alarm-toggle"),
    document.querySelector("#due-date-alarm-toggle"),
  ];

  toggles.forEach((toggle) => {
    if (!toggle) return;

    // 최초 상태 복원 중에는 애니메이션 사용 안 함
    const switchBox = toggle.closest(".switch");
    switchBox?.classList.add("no-transition");

    // 저장된 값 복원 (최초 기본값 OFF)
    const savedState = localStorage.getItem(toggle.id);
    toggle.checked = savedState === "true";

    // 사용자가 변경한 상태 저장
    toggle.addEventListener("change", () => {
      localStorage.setItem(toggle.id, String(toggle.checked));
    });
  });

  // 초기 상태가 화면에 반영된 후 애니메이션 활성화
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      document.querySelectorAll(".switch").forEach((switchBox) => {
        switchBox.classList.remove("no-transition");
      });
    });
  });
});

/* =========================
   카테고리 관리
========================= */

document.addEventListener("DOMContentLoaded", () => {
  const openCategoryModalBtn = document.querySelector(".category-manage-btn");
  const categoryModal = document.querySelector("#category-modal");
  const closeCategoryModalBtn = document.querySelector("#todo-category-close");

  // 필수 요소 확인
  if (!openCategoryModalBtn || !categoryModal || !closeCategoryModalBtn) {
    console.error("카테고리 모달 요소를 찾을 수 없습니다.");
    return;
  }

  /* 모달 열기*/

  function openCategoryModal() {
    categoryModal.classList.add("is-open");

    categoryModal.setAttribute("aria-hidden", "false");
  }

  /* 모달 닫기 */

  function closeCategoryModal() {
    categoryModal.classList.remove("is-open");

    categoryModal.setAttribute("aria-hidden", "true");
  }

  /*  이벤트 등록 */

  // 화살표 버튼 클릭 시 열기
  openCategoryModalBtn.addEventListener("click", (event) => {
    event.stopPropagation();

    openCategoryModal();
  });

  // X 버튼 클릭 시 닫기
  closeCategoryModalBtn.addEventListener("click", () => {
    closeCategoryModal();
  });

  // 배경 클릭 시 닫기
  categoryModal.addEventListener("click", (event) => {
    if (event.target === categoryModal) {
      closeCategoryModal();
    }
  });

  // Escape 키로 닫기
  document.addEventListener("keydown", (event) => {
    if (
      event.key === "Escape" &&
      categoryModal.classList.contains("is-open") &&
      !document.querySelector(".delete-modal.active")
    ) {
      closeCategoryModal();
    }
  });

  /* 기존 카테고리 관리 기능 */

  const myCategoryList = categoryModal.querySelector(".my-category-list");
  const categoryForm = categoryModal.querySelector("#category-add-form");
  const categoryInput = categoryForm.querySelector("#category-name");
  const addPalette = categoryForm.querySelector(".color-palette-list");
  const addButton = categoryForm.querySelector("#addCategoryBtn");

  // 기존 수정 및 삭제 버튼의 SVG 재사용
  const editIcon =
    myCategoryList.querySelector(".edit-btn")?.innerHTML || "수정";
  const deleteIcon =
    myCategoryList.querySelector(".delete-btn")?.innerHTML || "삭제";

  let selectedColor = CATEGORY_COLORS[0];
  let editingRow = null;

  function connectPalette(palette, initialColor, onSelect) {
    const buttons = palette.querySelectorAll(".category-dot");

    function selectColor(color) {
      buttons.forEach((button) => {
        const selected = button.classList.contains(color);
        button.classList.toggle("selected", selected);
        button.setAttribute("aria-pressed", String(selected));
      });
      onSelect(color);
    }

    buttons.forEach((button) => {
      const color = CATEGORY_COLORS.find((name) =>
        button.classList.contains(name),
      );
      button.addEventListener("click", () => selectColor(color));
    });

    selectColor(initialColor);
  }

  connectPalette(addPalette, selectedColor, (color) => {
    selectedColor = color;
  });

  function renderCategories() {
    const categories = readCategories();

    // 다른 탭에서 항목 삭제 시 편집 종료
    if (
      editingRow &&
      !categories.some(({ id }) => id === editingRow.dataset.id)
    ) {
      editingRow = null;
    }

    const items = categories.map(({ id, name, color }) => {
      if (editingRow?.dataset.id === id) return editingRow;

      const row = document.createElement("li");
      row.className = "my-category-item";
      row.dataset.id = id;
      row.innerHTML = `
        <div class="category-info">
          <span class="category-dot" aria-hidden="true"></span>
          <span class="category-name"></span>
        </div>
        <div class="category-actions">
          <button type="button" class="edit-btn" aria-label="수정">${editIcon}</button>
          <button type="button" class="delete-btn" aria-label="삭제">${deleteIcon}</button>
        </div>
      `;

      // 사용자 입력값의 일반 텍스트 처리
      row.querySelector(".category-name").textContent = name;
      row.querySelector(".category-dot").classList.add(color);
      return row;
    });

    if (!editingRow || editingRow.parentNode !== myCategoryList) {
      myCategoryList.replaceChildren(...items);
      return;
    }

    // 목록 갱신 시 편집 중인 행과 포커스 유지
    const editIndex = items.indexOf(editingRow);
    for (const row of [...myCategoryList.children]) {
      if (row !== editingRow) row.remove();
    }
    editingRow.before(...items.slice(0, editIndex));
    editingRow.after(...items.slice(editIndex + 1));
  }

  categoryForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (addButton.disabled) return;

    const inputValue = categoryInput.value;
    const name = inputValue.trim();

    if (!name) {
      alert("카테고리 이름을 입력해주세요.");
      categoryInput.focus();
      return;
    }

    const color = selectedColor;
    // 같은 이름의 카테고리 구분용 ID 생성
    const id = createId();

    addButton.disabled = true;
    const saved = await updateCategories((categories) => [
      ...categories,
      { id, name, color },
    ]);
    addButton.disabled = false;

    if (saved && categoryInput.value === inputValue) categoryInput.value = "";
    if (categoryModal.classList.contains("is-open")) categoryInput.focus();
  });

  function startEditCategory(id) {
    const category = readCategories().find((item) => item.id === id);
    if (!category) return;

    editingRow = document.createElement("li");
    editingRow.className = "my-category-item is-editing";
    editingRow.dataset.id = id;
    editingRow.innerHTML = `
      <div class="category-info">
        <span class="category-dot" aria-hidden="true"></span>
        <input type="text" class="edit-category-input" aria-label="카테고리 이름 수정" />
      </div>
      <div class="category-actions">
        <button type="button" class="save-btn">저장</button>
        <button type="button" class="cancel-btn">취소</button>
      </div>
    `;

    const input = editingRow.querySelector(".edit-category-input");
    input.defaultValue = category.name;

    // 편집용 색상 팔레트 복제
    const palette = addPalette.cloneNode(true);
    palette.classList.add("edit-color-palette");
    palette.setAttribute("aria-label", "카테고리 수정 색상");

    const dot = editingRow.querySelector(".category-dot");
    connectPalette(palette, category.color, (color) => {
      dot.className = `category-dot ${color}`;
      dot.dataset.color = color;
    });
    dot.dataset.originalColor = category.color;
    editingRow.append(palette);

    renderCategories();
    input.focus();
  }

  async function saveEditCategory(row) {
    const input = row.querySelector(".edit-category-input");
    const name = input.value.trim();

    if (!name) {
      alert("카테고리 이름을 입력해주세요.");
      input.focus();
      return;
    }

    const saveButton = row.querySelector(".save-btn");
    if (saveButton.disabled) return;
    saveButton.disabled = true;

    const id = row.dataset.id;
    const { color, originalColor } = row.querySelector(".category-dot").dataset;
    const nameChanged = name !== input.defaultValue;

    // 변경한 필드만 저장해 다른 탭의 수정값 보존
    const saved = await updateCategories((categories) =>
      categories.map((category) => {
        if (category.id !== id) return category;
        return {
          ...category,
          name: nameChanged ? name : category.name,
          color: color !== originalColor ? color : category.color,
        };
      }),
    );

    saveButton.disabled = false;
    if (saved && editingRow === row) cancelEditCategory();
  }

  function cancelEditCategory() {
    editingRow = null;
    renderCategories();
  }
  const deleteModal = document.querySelector(".delete-modal");
  const deleteConfirmBtn = deleteModal.querySelector(
    ".modal-delete-box-button-delete",
  );
  const deleteCancelBtn = deleteModal.querySelector(
    ".modal-delete-box-button-cancel",
  );
  const deleteCloseBtn = deleteModal.querySelector(
    ".modal-delete-box-cancel button",
  );
  let deleteCategoryId = null;
  function openDeleteModal(id) {
    deleteCategoryId = id;
    deleteModal.classList.add("active");
    deleteModal.setAttribute("aria-hidden", "false");
    deleteCancelBtn.focus();
  }
  function closeDeleteModal() {
    deleteModal.classList.remove("active");
    deleteModal.setAttribute("aria-hidden", "true");
    deleteCategoryId = null;
  }
  deleteCancelBtn.addEventListener("click", closeDeleteModal);
  deleteCloseBtn.addEventListener("click", closeDeleteModal);
  deleteConfirmBtn.addEventListener("click", async () => {
    if (deleteCategoryId === null) return;
    if (deleteConfirmBtn.disabled) return;

    const id = deleteCategoryId;
    deleteConfirmBtn.disabled = true;

    try {
      const saved = await updateCategories((categories) =>
        categories.filter((category) => category.id !== id),
      );

      if (saved) {
        closeDeleteModal();
      }
    } finally {
      deleteConfirmBtn.disabled = false;
    }
  });

  // 모달 바깥 클릭 시 닫기
  deleteModal.addEventListener("click", (event) => {
    if (event.target === deleteModal) {
      closeDeleteModal();
    }
  });

  // ESC 클릭 시 닫기
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && deleteModal.classList.contains("active")) {
      closeDeleteModal();
    }
  });

  myCategoryList.addEventListener("click", (event) => {
    const row = event.target.closest(".my-category-item");
    if (!row) return;

    const id = row.dataset.id;
    if (event.target.closest(".edit-btn")) {
      startEditCategory(id);
    } else if (event.target.closest(".save-btn")) {
      saveEditCategory(row);
    } else if (event.target.closest(".cancel-btn")) {
      cancelEditCategory();
    } else if (event.target.closest(".delete-btn")) {
      openDeleteModal(id);
    }
  });

  myCategoryList.addEventListener("keydown", (event) => {
    if (event.isComposing || !event.target.closest(".is-editing")) return;

    if (event.key === "Enter" && event.target.matches(".edit-category-input")) {
      event.preventDefault();
      saveEditCategory(event.target.closest(".my-category-item"));
    } else if (event.key === "Escape") {
      cancelEditCategory();
    }
  });

  window.addEventListener(CATEGORY_CHANGE_EVENT, renderCategories);
  renderCategories();
});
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
