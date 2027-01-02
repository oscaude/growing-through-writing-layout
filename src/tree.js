// Draws the folders and files in a ```tree block:
//
// my-blog/
//   posts/       # folders end in /
//     hello.md
//
// Output pasted from the `tree` command works too.

import { element } from "./markdown.js";

const isTree = ({ options }) => options.lang === "tree";

/** Splits each line into its depth, name and comment, and works out which lines to draw beside it. */
export function parse(code) {
  const open = []; // how far each folder we are inside is indented
  const rows = code.split("\n").map((text) => {
    const [, lead, rest] = text.match(/^([\s│├└─]*)(.*)$/);
    const [, name, comment = ""] = rest.match(/^(.*?)(?:\s+(#\s.*))?$/);
    if (!name) return { depth: 0, name: "", comment: "" };
    while (open.length && open.at(-1) >= lead.length) open.pop();
    open.push(lead.length);
    return { depth: open.length - 1, name: name.trimEnd(), comment };
  });

  // Blank lines belong to whatever comes after them.
  const after = (row) => rows.slice(row + 1).find(({ name }) => name);
  // Is there another item at this level, before the folder that holds it ends?
  const continues = (row, level) => rows.slice(row + 1).find(({ name, depth }) => name && depth <= level)?.depth === level;
  const column = Math.max(0, ...rows.filter(({ comment }) => comment).map(({ depth, name }) => depth * 4 + name.length)) + 2;

  return rows.map(({ depth, name, comment }, row) => {
    // A blank line only carries the lines that run past it.
    const branches = Array.from({ length: name ? depth : (after(row)?.depth ?? 0) }, (_, i) => {
      if (name && i + 1 === depth) return continues(row, depth) ? "├── " : "└── ";
      return continues(row, i + 1) ? "│   " : "    ";
    });
    const folder = name.endsWith("/") || after(row)?.depth > depth;
    return { branches, name, folder, comment: comment && " ".repeat(column - depth * 4 - name.length) + comment };
  });
}

const kinds = { "├": "tee", "└": "elbow", "│": "pipe", " ": "gap" };

export const fileTree = {
  name: "file-tree",
  preprocess(code) {
    if (!isTree(this)) return;
    this.meta.tree = parse(code);
    return this.meta.tree.map(({ branches, name, comment }) => branches.join("") + name + comment).join("\n");
  },
  line(line, number) {
    if (!isTree(this)) return;
    const { branches, name, folder, comment } = this.meta.tree[number - 1];
    const span = (properties, value) => element("span", properties, [{ type: "text", value }]);
    const parts = [
      ...branches.map((text) => span({ class: `branch ${kinds[text[0]]}`, "aria-hidden": "true" }, text)),
      ...(name ? [span({ class: folder ? "folder" : "file" }, name)] : []),
      ...(comment ? [span({ class: "comment" }, comment)] : []),
    ];
    const at = line.children.findIndex(({ properties }) => properties.class !== "annotation");
    if (at >= 0) line.children.splice(at, 1, ...parts);
  },
};
