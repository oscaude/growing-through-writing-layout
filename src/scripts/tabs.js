// Turns the files in a :::tabs block into tabs.
// Without JavaScript, and in print, they show one after another.
document.querySelectorAll(".tabs").forEach((tabs, group) => {
  const panels = [...tabs.children];
  const list = document.createElement("div");
  list.className = "tablist";
  list.setAttribute("role", "tablist");

  const buttons = panels.map((panel, i) => {
    const title = panel.querySelector("figcaption");
    const button = document.createElement("button");
    button.type = "button";
    button.id = `tab-${group}-${i}`;
    button.textContent = title.textContent;
    button.setAttribute("role", "tab");
    button.setAttribute("aria-controls", (panel.id = `panel-${group}-${i}`));
    button.onclick = () => show(i);
    panel.setAttribute("role", "tabpanel");
    panel.setAttribute("aria-labelledby", button.id);
    return button;
  });

  const show = (chosen) => {
    panels.forEach((panel, i) => (panel.hidden = i !== chosen));
    buttons.forEach((button, i) => {
      button.setAttribute("aria-selected", i === chosen);
      button.tabIndex = i === chosen ? 0 : -1;
    });
  };

  // The arrow keys move between tabs.
  list.onkeydown = ({ key }) => {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[key];
    if (!step) return;
    const next = (buttons.indexOf(document.activeElement) + step + buttons.length) % buttons.length;
    show(next);
    buttons[next].focus();
  };

  list.append(...buttons);
  tabs.prepend(list);
  tabs.classList.add("ready");
  show(0);
});
