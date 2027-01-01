// Turns every <small class="note"> into a numbered sidenote.
// Without JavaScript the notes still show, in the margin or under their line.
const wide = matchMedia("(min-width: 64em)");

document.querySelectorAll(".note").forEach((note, i) => {
  const n = i + 1;
  note.id ||= `note-${n}`;
  const ref = document.createElement("button");
  ref.type = "button";
  ref.className = "ref";
  ref.textContent = `[${n}]`;
  ref.setAttribute("aria-label", `Note ${n}`);
  ref.setAttribute("aria-controls", note.id);
  ref.onclick = () => {
    if (!wide.matches) ref.setAttribute("aria-expanded", ref.getAttribute("aria-expanded") !== "true");
  };

  const num = document.createElement("span");
  num.className = "num";
  num.textContent = `${n}.`;
  note.prepend(num, " ");

  // Keep the number on the same line as the word before it.
  const wrap = document.createElement("span");
  wrap.className = "noted";
  const before = note.previousSibling;
  note.before(wrap);
  if (before?.nodeType === Node.TEXT_NODE) {
    const word = before.data.match(/\S*\s*$/)[0];
    before.data = before.data.slice(0, before.data.length - word.length);
    wrap.append(word.trimEnd());
  }
  wrap.append(ref, note);
});

// In the margin a note is always open, so the number isn't a toggle there.
const sync = () => document.querySelectorAll(".ref").forEach((ref) =>
  wide.matches ? ref.removeAttribute("aria-expanded") : ref.setAttribute("aria-expanded", "false"));
wide.addEventListener("change", sync);
sync();
