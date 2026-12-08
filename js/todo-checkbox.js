import { TODO_STATUS } from "./constants.js";
import { setTodoCompleted, moveTodo } from "./todos.js";

// 홈과 달력 공통 완료 상태 표시 및 저장
export function bindTodoCheckbox(
  row,
  todo,
  onSaved,
  uncheckedStatus = TODO_STATUS.TODO,
) {
  const checkbox = row.querySelector(".todo-check");
  checkbox.setAttribute("aria-label", todo.title + " 완료");

  function renderStatus() {
    checkbox.checked = todo.status === TODO_STATUS.DONE;
    row.classList.toggle("done", checkbox.checked);
  }

  renderStatus();

  checkbox.addEventListener("change", async () => {
    checkbox.disabled = true;

    try {
      // 완료 해제 시 지정한 상태로 이동
      if (!checkbox.checked && todo.status === TODO_STATUS.DONE) {
        await moveTodo(todo, uncheckedStatus);
      } else {
        // 기존 완료 처리
        await setTodoCompleted(todo, checkbox.checked);
      }
    } catch (error) {
      console.error(error);
      alert("완료 상태를 저장하지 못했습니다. 새로고침 후 다시 시도해주세요.");
    } finally {
      renderStatus();
      checkbox.disabled = false;
    }

    onSaved?.();
  });
}
