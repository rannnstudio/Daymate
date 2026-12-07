import {
  CATEGORY_STORAGE_KEY, CATEGORY_CHANGE_EVENT, CATEGORY_COLORS, DEFAULT_CATEGORIES, UNCATEGORIZED,
} from "./constants.js";

export function readCategories() {
  try {
    const saved = localStorage.getItem(CATEGORY_STORAGE_KEY);

    // 전체 삭제 후 빈 배열 유지
    if (saved !== null) {
      const categories = JSON.parse(saved);
      if (
        Array.isArray(categories) &&
        categories.every(
          (category) =>
            typeof category?.id === "string" &&
            typeof category.name === "string" &&
            category.name.trim() &&
            CATEGORY_COLORS.includes(category.color),
        )
      ) {
        return categories;
      }
    }
  } catch (error) {
    console.warn("카테고리를 불러올 수 없습니다.", error);
  }

  return DEFAULT_CATEGORIES.map((category) => ({ ...category }));
}

// 카테고리 조회 기준 (신규 항목은 ID, 기존 항목은 이름)
export function getCategory(todo, categories) {
  const category = categories.find((item) =>
    todo.categoryId ? item.id === todo.categoryId : item.name === todo.category,
  );
  return category ?? { name: todo.category || UNCATEGORIZED, color: null };
}

export async function updateCategories(update) {
  function save() {
    // 저장 직전 다른 탭의 변경 사항 반영
    const categories = update(readCategories());
    localStorage.setItem(CATEGORY_STORAGE_KEY, JSON.stringify(categories));

    window.dispatchEvent(new Event(CATEGORY_CHANGE_EVENT));
  }

  try {
    // Web Locks 지원 시 탭 간 순차 저장
    if (navigator.locks) {
      await navigator.locks.request(CATEGORY_STORAGE_KEY, save);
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

window.addEventListener(CATEGORY_CHANGE_EVENT, renderSidebar);

// 다른 탭의 변경 사항 반영
window.addEventListener("storage", (event) => {
  if (
    event.storageArea === localStorage &&
    (event.key === CATEGORY_STORAGE_KEY || event.key === null)
  ) {
    window.dispatchEvent(new Event(CATEGORY_CHANGE_EVENT));
  }
});

// 캐시 복원 시 목록 갱신
window.addEventListener("pageshow", (event) => {
  if (event.persisted) window.dispatchEvent(new Event(CATEGORY_CHANGE_EVENT));
});

renderSidebar();
