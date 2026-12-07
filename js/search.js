// 검색창 삭제 버튼 설정
const searchInput = document.querySelector("#todo-search");
const clearButton = document.querySelector(".search-clear");

if (searchInput && clearButton) {
  // 검색어가 있을 때만 삭제 버튼 표시
  function updateClearButton() {
    clearButton.hidden = searchInput.value.length === 0;
  }

  // 검색어 입력 시 버튼 표시 여부 갱신
  searchInput.addEventListener("input", updateClearButton);

  // 삭제 아이콘 클릭 시 검색어 초기화
  clearButton.addEventListener("click", () => {
    searchInput.value = "";
    searchInput.dispatchEvent(new Event("input", { bubbles: true }));
    searchInput.focus();
  });

  // 최초 실행
  updateClearButton();
}
