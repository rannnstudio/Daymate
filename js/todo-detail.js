/* == 할 일 상세 보기 모달 == */

// 1. DOM 요소 선택
const detailModal = document.querySelector(".todo-detail-modal");
const detailCloseBtn = document.querySelector(".todo-detail-close");
const detailConfirmBtn = document.querySelector(".todo-detail-confirm");

// 2. 상수 선언
const priorityLabels = {
  high: "높음",
  medium: "보통",
  low: "낮음",
};

const statusLabels = {
  todo: "할 일",
  inProgress: "진행 중",
  done: "완료",
};

// 3. 상세 정보 표시 함수
function renderTodoDetail(todo) {
  if (!detailModal || !todo) return;

  detailModal.querySelector("#detail-title").textContent =
    todo.title || "제목 없음";

  detailModal.querySelector("#detail-description").textContent =
    todo.description || "등록된 상세 내용이 없습니다.";

  detailModal.querySelector("#detail-category").textContent =
    todo.category || "미지정";

  detailModal.querySelector("#detail-priority").textContent =
    priorityLabels[todo.priority] || "미지정";

  detailModal.querySelector("#detail-date").textContent =
    todo.dueDate || "날짜 미지정";

  detailModal.querySelector("#detail-time").textContent =
    todo.time || "시간 미지정";

  detailModal.querySelector("#detail-status").textContent =
    statusLabels[todo.status] || "할 일";
}

// 4. 상세 모달 열기
export function openTodoDetail(todo) {
  if (!detailModal || !todo) return;

  renderTodoDetail(todo);

  if (!detailModal.open) {
    detailModal.showModal();
  }
}

// 5. 상세 모달 닫기
function closeTodoDetail() {
  if (!detailModal?.open) return;

  detailModal.close();
}

// 6. 이벤트 연결
detailCloseBtn?.addEventListener("click", closeTodoDetail);
detailConfirmBtn?.addEventListener("click", closeTodoDetail);

// 모달 바깥 배경 클릭 시 닫기
detailModal?.addEventListener("click", (event) => {
  const rect = detailModal.getBoundingClientRect();

  const clickedOutside =
    event.clientX < rect.left ||
    event.clientX > rect.right ||
    event.clientY < rect.top ||
    event.clientY > rect.bottom;

  if (clickedOutside) {
    closeTodoDetail();
  }
});
