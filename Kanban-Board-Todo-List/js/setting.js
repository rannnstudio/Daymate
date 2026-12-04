document.addEventListener("DOMContentLoaded", () => {
  /* =========================
     DOM 요소 선택
  ========================= */

  const alarmTimeBtn = document.querySelector("#alarm-time-btn");
  const alarmPopup = document.querySelector("#alarm-time-popup");
  const alarmInput = document.querySelector("#alarm-time-input");
  const alarmSaveBtn = document.querySelector("#alarm-save-btn");
  const alarmCancelBtn = document.querySelector("#alarm-cancel-btn");
  const alarmTimeValue = document.querySelector(".alarm-time-value");

  // 필요한 요소가 없으면 실행하지 않음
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

  /* =========================
     기본 설정
  ========================= */

  const STORAGE_KEY = "daymate-alarm-time";
  const DEFAULT_TIME = "08:00";

  // HTML을 수정하지 않고 입력창 접근성 이름 지정
  alarmInput.setAttribute("aria-label", "알림 받을 시간");

  // 올바른 시간 형식인지 확인
  function isValidTime(time) {
    if (typeof time !== "string") return false;

    const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(time);

    return match !== null;
  }

  /* =========================
     저장된 시간 불러오기
  ========================= */

  function loadAlarmTime() {
    try {
      const savedTime = localStorage.getItem(STORAGE_KEY);

      return isValidTime(savedTime) ? savedTime : DEFAULT_TIME;
    } catch (error) {
      console.warn("알림 시간 불러오기 실패:", error);
      return DEFAULT_TIME;
    }
  }

  // 현재 확정된 시간
  let currentTime = loadAlarmTime();

  /* =========================
     시간 표시 형식 변경
  ========================= */

  function formatAlarmTime(time) {
    const [hour, minute] = time.split(":").map(Number);

    const period = hour < 12 ? "오전" : "오후";
    const displayHour = hour % 12 || 12;

    return `${period} ${String(displayHour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
  }

  /* =========================
     화면에 시간 반영
  ========================= */

  function renderAlarmTime() {
    alarmTimeValue.textContent = formatAlarmTime(currentTime);
    alarmInput.value = currentTime;
  }

  /* =========================
     설정창 열기 / 닫기
  ========================= */

  function setPopupOpen(isOpen) {
    alarmPopup.hidden = !isOpen;

    alarmTimeBtn.setAttribute("aria-expanded", String(isOpen));

    // 닫힐 때 버튼으로 키보드 포커스 복귀
    if (!isOpen && alarmPopup.contains(document.activeElement)) {
      alarmTimeBtn.focus();
    }
  }

  /* =========================
     알림 시간 버튼 이벤트
  ========================= */

  alarmTimeBtn.addEventListener("click", () => {
    const isOpen = !alarmPopup.hidden;

    if (isOpen) {
      setPopupOpen(false);
      return;
    }

    // 현재 저장된 시간을 입력창에 복원
    alarmInput.value = currentTime;

    setPopupOpen(true);

    // 입력창으로 포커스 이동
    alarmInput.focus();
  });

  /* =========================
     취소 버튼 이벤트
  ========================= */

  alarmCancelBtn.addEventListener("click", () => {
    // 변경 전 시간으로 복원
    alarmInput.value = currentTime;

    setPopupOpen(false);
  });

  /* =========================
     저장 버튼 이벤트
  ========================= */

  alarmSaveBtn.addEventListener("click", () => {
    const selectedTime = alarmInput.value;

    // 유효하지 않은 시간은 저장하지 않음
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
      localStorage.setItem(STORAGE_KEY, currentTime);
    } catch (error) {
      console.warn("알림 시간 저장 실패:", error);
    }

    setPopupOpen(false);
  });

  /* =========================
     ESC 키로 설정창 닫기
  ========================= */

  alarmPopup.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      alarmInput.value = currentTime;
      setPopupOpen(false);
    }
  });

  /* =========================
     최초 화면 설정
  ========================= */

  renderAlarmTime();
  setPopupOpen(false);
});
