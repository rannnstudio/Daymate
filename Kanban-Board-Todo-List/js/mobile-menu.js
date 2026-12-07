// 모바일 햄버거 메뉴
const menuButton = document.querySelector(".mobile-menu-btn");
const sidebar = document.querySelector(".sidebar");
const closeButton = document.querySelector(".sidebar-close-btn");
const overlay = document.querySelector(".sidebar-overlay");

// 메뉴 열기
function openMenu() {
  sidebar.classList.add("is-open");
  overlay.classList.add("is-open");
  document.body.classList.add("menu-open");
  menuButton.setAttribute("aria-expanded", "true");
  sidebar.inert = false;
  closeButton.focus();
}

// 메뉴 닫기
function closeMenu(restoreFocus = true) {
  sidebar.classList.remove("is-open");
  overlay.classList.remove("is-open");
  document.body.classList.remove("menu-open");
  menuButton.setAttribute("aria-expanded", "false");

  // 모바일에서 닫힌 메뉴 비활성화
  sidebar.inert = window.matchMedia("(max-width: 768px)").matches;

  // X 버튼이나 배경을 눌렀을 때만 햄버거 버튼에 포커스 이동
  if (restoreFocus) {
    menuButton.focus();
  }
}

// 이벤트 연결
if (menuButton && sidebar && closeButton && overlay) {
  const mobileMedia = window.matchMedia("(max-width: 768px)");

  function syncMenu() {
    sidebar.classList.remove("is-open");
    overlay.classList.remove("is-open");
    document.body.classList.remove("menu-open");
    menuButton.setAttribute("aria-expanded", "false");
    sidebar.inert = mobileMedia.matches;
  }

  syncMenu();
  mobileMedia.addEventListener("change", syncMenu);

  menuButton.addEventListener("click", openMenu);
  closeButton.addEventListener("click", closeMenu);
  overlay.addEventListener("click", closeMenu);

  // 사이드바 메뉴 클릭 시 자동으로 닫기
  sidebar.querySelectorAll(".nav-list a").forEach((link) => {
    link.addEventListener("click", () => {
      closeMenu(false);
    });
  });

  // ESC 키로 닫기
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && sidebar.classList.contains("is-open")) {
      closeMenu();
    }
  });
}

// 할 일 보드 화면인지 확인
function updateBoardView() {
  // 메인 페이지가 아니면 실행하지 않음
  if (!document.body.classList.contains("home-page")) {
    return;
  }

  // 현재 주소에 #todo-board가 있는지 확인
  const isBoardView = window.location.hash === "#todo-board";

  // 주소에 따라 화면 변경
  document.body.classList.toggle("board-view", isBoardView);

  // 사이드바 메뉴 선택
  const homeMenu = document.querySelector(
    '.sidebar-nav a[href="./index.html"]',
  );

  const boardMenu = document.querySelector(
    '.sidebar-nav a[href="./index.html#todo-board"]',
  );

  // 기존 활성화 상태를 정리한 뒤 현재 화면만 활성화
  homeMenu?.classList.toggle("active", !isBoardView);
  boardMenu?.classList.toggle("active", isBoardView);

  // 모바일에서 화면 전환 시 맨 위로 이동
  if (window.matchMedia("(max-width: 768px)").matches) {
    requestAnimationFrame(() => {
      window.scrollTo(0, 0);
    });
  }
}

// 페이지 최초 실행
updateBoardView();

// 주소가 변경되면 화면 갱신
window.addEventListener("hashchange", updateBoardView);
