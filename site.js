"use strict";
document.documentElement.classList.add("js");

const tabs = [...document.querySelectorAll('[role="tab"]')];
const tabList = document.querySelector('[role="tablist"]');
function selectTab(tab, focus = false) {
  for (const item of tabs) {
    const selected = item === tab;
    item.setAttribute("aria-selected", String(selected));
    item.tabIndex = selected ? 0 : -1;
    const panel = document.getElementById(item.getAttribute("aria-controls"));
    panel.hidden = !selected;
  }
  if (focus) tab.focus();
}
if (tabs.length && tabList) {
  for (const tab of tabs) {
    document.getElementById(tab.getAttribute("aria-controls")).setAttribute("role", "tabpanel");
    tab.addEventListener("click", () => selectTab(tab));
    tab.addEventListener("keydown", (event) => {
      let index = tabs.indexOf(tab);
      switch (event.key) {
        case "ArrowRight": index = (index + 1) % tabs.length; break;
        case "ArrowLeft": index = (index + tabs.length - 1) % tabs.length; break;
        case "Home": index = 0; break;
        case "End": index = tabs.length - 1; break;
        default: return;
      }
      event.preventDefault();
      selectTab(tabs[index], true);
    });
  }
  selectTab(tabs[0]);
  tabList.hidden = false;
}

const status = document.getElementById("copy-status");
for (const button of document.querySelectorAll(".copy")) {
  let resetTimer;
  button.addEventListener("click", async () => {
    const code = button.parentElement.querySelector("code");
    if (!code) return;
    clearTimeout(resetTimer);
    try {
      await navigator.clipboard.writeText(code.textContent);
      button.textContent = "Copied";
      status.textContent = "Command copied to clipboard.";
    } catch {
      const selection = window.getSelection();
      if (selection) {
        const range = document.createRange();
        range.selectNodeContents(code);
        selection.removeAllRanges();
        selection.addRange(range);
      }
      button.textContent = "Select";
      status.textContent = "Clipboard unavailable. Select and copy the command manually.";
    }
    resetTimer = setTimeout(() => { button.textContent = "Copy"; }, 1800);
  });
}
