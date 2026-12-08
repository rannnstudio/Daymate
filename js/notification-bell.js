const bellButtons = document.querySelectorAll(
  ".mobile-bell, .search-header-button-bell",
);
const bellStorageKey = "daymate-bell-off";
const bellOnIcon = "./icons/bell-on_icon.svg";
const bellOffIcon = "./icons/bell-off_icon.svg";

let bellOff = localStorage.getItem(bellStorageKey) === "true";

function renderBellIcons() {
  for (const button of bellButtons) {
    const icon = button.querySelector("img");
    icon.src = bellOff ? bellOffIcon : bellOnIcon;
    button.setAttribute("aria-pressed", String(bellOff));
  }
}

for (const button of bellButtons) {
  button.addEventListener("click", () => {
    bellOff = !bellOff;
    localStorage.setItem(bellStorageKey, String(bellOff));
    renderBellIcons();
  });
}

renderBellIcons();
