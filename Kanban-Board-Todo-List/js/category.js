(() => {
  const storageKey = "daymate-categories-v1";
  const changeEvent = "daymate:categories-changed";
  const colors = Object.freeze([
    "pink",
    "orange",
    "blue",
    "green",
    "purple",
    "mint",
    "brown",
    "coral",
  ]);

  const defaults = [
    { id: "work", name: "Work", color: "orange" },
    { id: "study", name: "Study", color: "pink" },
    { id: "personal", name: "Personal", color: "blue" },
    { id: "health", name: "Health", color: "green" },
  ];

  function readCategories() {
    try {
      const saved = localStorage.getItem(storageKey);

      // 저장된 []는 전체 삭제 결과이므로 그대로 사용
      if (saved !== null) {
        const categories = JSON.parse(saved);
        if (
          Array.isArray(categories) &&
          categories.every(
            (category) =>
              typeof category?.id === "string" &&
              typeof category.name === "string" &&
              category.name.trim() &&
              colors.includes(category.color),
          )
        ) {
          return categories;
        }
      }
    } catch (error) {
      console.warn("카테고리를 불러올 수 없습니다.", error);
    }

    return defaults.map((category) => ({ ...category }));
  }

  async function updateCategories(update) {
    function save() {
      // 저장 직전에 최신 목록을 읽어 다른 탭의 변경을 반영
      const categories = update(readCategories());
      localStorage.setItem(storageKey, JSON.stringify(categories));

      window.dispatchEvent(new Event(changeEvent));
    }

    try {
      // 지원 브라우저에서는 여러 탭의 저장을 한 번에 하나씩 처리.
      if (navigator.locks) {
        await navigator.locks.request(storageKey, save);
      } else {
        save();
      }
      return true;
    } catch (error) {
      console.error("카테고리를 저장할 수 없습니다.", error);
      alert("카테고리를 저장하지 못했습니다.");
      return false;
    }
  }

  function renderSidebar() {
    const list = document.querySelector(".sidebar .category-list");
    if (!list) return;

    const items = readCategories().map(({ name, color }) => {
      const item = document.createElement("li");
      item.className = "category-item";

      const icon = document.createElement("span");
      icon.className = "category-icon";
      icon.setAttribute("aria-hidden", "true");
      icon.style.backgroundColor = `var(--category-${color})`;

      const label = document.createElement("span");
      label.textContent = name;

      item.append(icon, label);
      return item;
    });

    list.replaceChildren(...items);
  }

  window.DaymateCategories = {
    readCategories,
    updateCategories,
    changeEvent,
    colors,
  };

  window.addEventListener(changeEvent, renderSidebar);

  // 다른 탭에서 저장하면 이 탭의 목록도 다시 그림
  window.addEventListener("storage", (event) => {
    if (
      event.storageArea === localStorage &&
      (event.key === storageKey || event.key === null)
    ) {
      window.dispatchEvent(new Event(changeEvent));
    }
  });

  // 뒤로 가기로 캐시된 페이지가 복원된 경우도 갱신
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) window.dispatchEvent(new Event(changeEvent));
  });

  renderSidebar();
})();
