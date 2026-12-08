import { MOBILE_QUERY } from "./constants.js";

// 프로필 버튼
const mobileButton = document.querySelector(".mobile-profile");
const desktopButton = document.querySelector(".search-header-button-profile");

// 프로필 드롭다운
const dropdown = document.querySelector("#profile-dropdown");

// 프로필 수정 모달
const modal = document.querySelector(".profile-modal");
const closeButton = modal.querySelector(".modal-close");

// 닉네임 입력창 및 글자 수
const nickname = modal.querySelector("#todo-profile");
const count = modal.querySelector(".todo-profile-top-count");

// 모바일 화면 감지
const mobile = window.matchMedia(MOBILE_QUERY);
function profileButton() {
  return mobile.matches ? mobileButton : desktopButton;
}

// 드롭다운 위치 설정
function placeDropdown() {
  dropdown.hidden = true;

  mobileButton.setAttribute("aria-expanded", "false");
  desktopButton.setAttribute("aria-expanded", "false");

  profileButton().after(dropdown);
}

// 최초 실행
placeDropdown();

// 화면 크기 변경 감지
mobile.addEventListener("change", placeDropdown);

function setDropdown(open) {
  dropdown.hidden = !open;
  profileButton().setAttribute("aria-expanded", String(open));
}

// 드롭다운 닫기
function closeDropdown() {
  setDropdown(false);
  profileButton().focus();
}

// PC 및 모바일 프로필 버튼 클릭
for (const button of [mobileButton, desktopButton]) {
  button.addEventListener("click", () => {
    setDropdown(dropdown.hidden);
  });
}

// 드롭다운 화살표 버튼 클릭
dropdown
  .querySelector(".profile-dropdown-close")
  .addEventListener("click", closeDropdown);

// 드롭다운 외부 클릭 시 닫기
document.addEventListener("click", (event) => {
  if (dropdown.hidden || profileButton().contains(event.target)) return;

  if (!dropdown.contains(event.target)) {
    setDropdown(false);
  }
});

// 프로필 수정 모달 열기
function openModal() {
  setDropdown(false);

  modal.classList.add("active");
  modal.setAttribute("aria-hidden", "false");

  closeButton.focus();
}

// 프로필 수정 모달 닫기
function closeModal() {
  profileButton().focus();

  modal.classList.remove("active");
  modal.setAttribute("aria-hidden", "true");
}

dropdown
  .querySelector(".profile-dropdown-edit")
  .addEventListener("click", openModal);

// X 버튼
closeButton.addEventListener("click", closeModal);

// 취소 버튼
modal.querySelector(".cancel-btn").addEventListener("click", closeModal);

// 모달 외부 클릭
modal.addEventListener("click", (event) => {
  if (event.target === modal) {
    closeModal();
  }
});
// ESC 키 입력 시 닫기
document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;

  if (modal.classList.contains("active")) {
    closeModal();
  } else if (!dropdown.hidden) {
    closeDropdown();
  }
});

// 닉네임 글자 수 표시
nickname.addEventListener("input", () => {
  count.textContent = nickname.value.length + " / " + nickname.maxLength;
});

// 폼 기본 제출 방지
modal.querySelector("form").addEventListener("submit", (event) => {
  event.preventDefault();
});
