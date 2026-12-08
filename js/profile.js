import { MOBILE_QUERY } from "./constants.js";

/* 프로필 저장 */
const PROFILE_KEY = "daymate-profile-v1";
const LEGACY_PHOTO_KEY = "daymate-profile-photo-v1";
const DEFAULT_NAME = "보람3조";
const modal = document.querySelector(".profile-modal");
const dropdown = document.querySelector("#profile-dropdown");
const mobileButton = document.querySelector(".mobile-profile");
const desktopButton = document.querySelector(".search-header-button-profile");
const mobileQuery = window.matchMedia(MOBILE_QUERY);

if (modal && dropdown && mobileButton && desktopButton) {
  const form = modal.querySelector("form");
  const nickname = modal.querySelector("#todo-profile");
  const email = modal.querySelector("#todo-email");
  const count = modal.querySelector(".todo-profile-top-count");
  const closeButton = modal.querySelector(".modal-close");
  const cameraButton = modal.querySelector(".modal-profile-camera");
  const avatar = modal.querySelector(".madal-profile-profile");
  const editButton = dropdown.querySelector(".profile-dropdown-edit");
  const signoutButton = dropdown.querySelector(".profile-signout");
  const dropdownName = dropdown.querySelector(".profile-dropdown-info h3");
  const greeting = document.querySelector(".main-header-title");
  const defaultGreeting = greeting?.textContent || "";

  let profile = { nickname: DEFAULT_NAME, email: "", photo: "" };
  let draftPhoto = null;
  let selectionVersion = 0;

  try {
    const stored = JSON.parse(localStorage.getItem(PROFILE_KEY) || "null");
    if (stored && typeof stored === "object") {
      profile = {
        nickname:
          typeof stored.nickname === "string" ? stored.nickname : DEFAULT_NAME,
        email: typeof stored.email === "string" ? stored.email : "",
        photo: typeof stored.photo === "string" ? stored.photo : "",
      };
    } else {
      profile.photo = localStorage.getItem(LEGACY_PHOTO_KEY) || "";
    }
  } catch (error) {
    console.warn("프로필 정보를 불러오지 못했습니다.", error);
  }

  /* 카메라 버튼과 사진 미리보기 */
  const photoInput = document.createElement("input");
  photoInput.type = "file";
  photoInput.accept = "image/png,image/jpeg,image/webp,image/gif,image/avif";
  photoInput.hidden = true;
  photoInput.setAttribute("aria-label", "프로필 사진 선택");
  avatar?.append(photoInput);

  const preview = document.createElement("img");
  preview.className = "modal-profile-photo";
  preview.alt = "프로필 사진";
  preview.hidden = true;
  avatar?.insertBefore(preview, cameraButton);

  function displayPhoto(src) {
    preview.hidden = !src;
    if (src) preview.src = src;
    else preview.removeAttribute("src");
  }

  function showProfile() {
    const name = profile.nickname || DEFAULT_NAME;
    if (dropdownName) dropdownName.textContent = `${name}님`;
    if (greeting) {
      if (defaultGreeting.includes("보람3조님")) {
        greeting.textContent = defaultGreeting.replace(
          "보람3조님",
          `${name}님`,
        );
      } else {
        greeting.textContent = `좋은 하루예요, ${name}님!`;
      }
    }
    displayPhoto(profile.photo);
  }

  function activeButton() {
    return mobileQuery.matches ? mobileButton : desktopButton;
  }
  function setDropdown(open) {
    dropdown.hidden = !open;
    for (const button of [mobileButton, desktopButton]) {
      button.setAttribute(
        "aria-expanded",
        String(open && button === activeButton()),
      );
    }
  }
  function placeDropdown() {
    setDropdown(false);
    activeButton().after(dropdown);
  }
  placeDropdown();
  mobileQuery.addEventListener("change", placeDropdown);
  for (const button of [mobileButton, desktopButton]) {
    button.addEventListener("click", () => setDropdown(dropdown.hidden));
  }
  dropdown
    .querySelector(".profile-dropdown-close")
    ?.addEventListener("click", () => {
      setDropdown(false);
      activeButton().focus();
    });
  document.addEventListener("click", (event) => {
    if (
      !dropdown.hidden &&
      !dropdown.contains(event.target) &&
      !mobileButton.contains(event.target) &&
      !desktopButton.contains(event.target)
    )
      setDropdown(false);
  });

  /* 모달 열기 및 취소 */
  function resetDraft() {
    selectionVersion++;
    nickname.value = profile.nickname || DEFAULT_NAME;
    email.value = profile.email;
    count.textContent = `${nickname.value.length} / ${nickname.maxLength}`;
    draftPhoto = null;
    photoInput.value = "";
    displayPhoto(profile.photo);
  }
  function openModal() {
    setDropdown(false);
    resetDraft();
    modal.classList.add("active");
    modal.setAttribute("aria-hidden", "false");
    closeButton.focus();
  }
  function closeModal() {
    selectionVersion++;
    draftPhoto = null;
    photoInput.value = "";
    modal.classList.remove("active");
    modal.setAttribute("aria-hidden", "true");
    showProfile();
    activeButton().focus();
  }
  editButton?.addEventListener("click", openModal);
  closeButton.addEventListener("click", closeModal);
  modal.querySelector(".cancel-btn")?.addEventListener("click", closeModal);
  modal.addEventListener("click", (event) => {
    if (event.target === modal) closeModal();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    if (modal.classList.contains("active")) closeModal();
    else if (!dropdown.hidden) {
      setDropdown(false);
      activeButton().focus();
    }
  });
  nickname.addEventListener("input", () => {
    count.textContent = `${nickname.value.length} / ${nickname.maxLength}`;
  });

  cameraButton?.addEventListener("click", () => photoInput.click());
  photoInput.addEventListener("change", async () => {
    const file = photoInput.files?.[0];
    photoInput.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/") || file.size > 5 * 1024 * 1024) {
      alert("5MB 이하의 이미지 파일을 선택해 주세요.");
      return;
    }
    const version = ++selectionVersion;
    try {
      const bitmap = await createImageBitmap(file);
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = 256;
      const context = canvas.getContext("2d");
      if (!context) throw new Error("캔버스 생성 실패");
      const edge = Math.min(bitmap.width, bitmap.height);
      context.drawImage(
        bitmap,
        (bitmap.width - edge) / 2,
        (bitmap.height - edge) / 2,
        edge,
        edge,
        0,
        0,
        256,
        256,
      );
      bitmap.close?.();
      if (version !== selectionVersion || !modal.classList.contains("active"))
        return;
      draftPhoto = canvas.toDataURL("image/jpeg", 0.82);
      displayPhoto(draftPhoto);
    } catch (error) {
      console.error("프로필 사진 처리 오류", error);
      alert("사진을 열 수 없습니다. 다른 사진을 선택해 주세요.");
    }
  });

  /* 저장하기: 사진·닉네임·이메일 동시 저장 */
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const name = nickname.value.trim();
    const address = email.value.trim();
    if (!name) {
      nickname.setCustomValidity("닉네임을 입력해 주세요.");
      nickname.reportValidity();
      nickname.setCustomValidity("");
      return;
    }
    if (!address || !email.checkValidity()) {
      email.reportValidity();
      return;
    }
    const next = {
      nickname: name,
      email: address,
      photo: draftPhoto ?? profile.photo,
    };
    try {
      localStorage.setItem(PROFILE_KEY, JSON.stringify(next));
      profile = next;
      draftPhoto = null;
      showProfile();
      closeModal();
    } catch (error) {
      console.error("프로필 저장 오류", error);
      alert("프로필 저장에 실패했습니다. 저장 공간을 확인해 주세요.");
    }
  });

  showProfile();
}
