// What posts can do beyond ordinary Markdown: admonitions, tabs, steps, and options for code blocks.

const kinds = { note: "Note", tip: "Tip", warning: "Warning" };

const box = (tagName, className, children) => ({
  type: "blockquote",
  data: { hName: tagName, hProperties: { className } },
  children,
});

// Each code block starts a new tab, and anything after it stays with it.
function tabs({ children }) {
  const panels = [];
  for (const child of children) {
    if (child.type === "code") {
      if (!/title="[^"]+"/.test(child.meta ?? "")) throw new Error("Every code block inside :::tabs needs a title.");
      panels.push(box("div", ["panel"], [child]));
    } else if (panels.length) panels.at(-1).children.push(child);
    else throw new Error(":::tabs has to start with a code block.");
  }
  // One wide or full block makes the whole group that width.
  const width = ["wide", "full"].filter((option) =>
    children.some(({ type, meta }) => type === "code" && words(meta).includes(option)),
  );
  return box("div", ["tabs", ...width], panels);
}

// A numbered list with room in each item for text, code and anything else.
function steps({ children }) {
  const [list] = children;
  if (children.length !== 1 || list.type !== "list" || !list.ordered) {
    throw new Error(
      "::::steps has to hold one numbered list and nothing else. Indent everything in a step to line up with its first " +
        "word, and use four colons around the steps if there is a ::: block inside.",
    );
  }
  const items = list.children.map((item) => {
    // A first line that is all bold is the title of its step.
    const [first, ...rest] = item.children;
    const titled = first?.type === "paragraph" && first.children.length === 1 && first.children[0].type === "strong";
    const title = { ...first, data: { hProperties: { className: ["title"] } } };
    return { ...item, spread: true, children: titled ? [title, ...rest] : item.children };
  });
  return { ...list, spread: true, data: { hProperties: { className: ["steps"] } }, children: items };
}

/**
 * :::tip[An optional title]
 * Some text.
 * :::
 *
 * :::tabs around several code blocks shows them as the tabs of one block.
 * ::::steps around a numbered list makes each item a step, for a how-to guide. The fourth colon lets a step hold a ::: block.
 */
export const blocks = {
  name: "blocks",
  containerDirective(node, ctx) {
    if (node.name === "tabs") return ctx.replaceNode(node, tabs(node));
    if (node.name === "steps") return ctx.replaceNode(node, steps(node));
    const title = kinds[node.name];
    if (!title) {
      throw new Error(`":::${node.name}" isn't a kind of block. Use ${Object.keys(kinds).join(", ")}, tabs or steps.`);
    }
    const [first, ...rest] = node.children;
    const own = first?.data?.directiveLabel;
    const label = {
      type: "paragraph",
      data: { hProperties: { className: ["label"] } },
      children: [
        {
          type: "emphasis",
          data: { hName: "span" },
          children: own ? first.children : [{ type: "text", value: title }],
        },
      ],
    };
    const children = [label, ...(own ? rest : node.children)];
    ctx.replaceNode(node, box("aside", ["admonition", `admonition-${node.name}`], children));
  },
};

// The options of a code block as a list of words, without its title and marked lines.
const words = (meta = "") => meta.replace(/title="[^"]*"|\{[^}]*\}/g, "").split(/\s+/);

const annotation = /\s*(?:\/\/|#|<!--)((?: \[\d+\])+)(?: -->)?\s*$/;

// Where annotation numbers go when a block doesn't say: "right" (the edge of the block) or "inline" (after the code).
const annotationsGo = "right";

/**
 * Options after the language of a code block, in any combination:
 * ```js title="count.js" {2,4-6} numbers wide full wrap inline
 *
 * A line that ends in // [1] gets that number at its right edge instead, in any language, and // [1] [2] gets two.
 * With "inline" the numbers come straight after the code.
 * A numbered list straight after the block then explains each one.
 */
export const codeOptions = {
  name: "code-options",
  preprocess(code) {
    this.meta.place = words(this.options.meta?.__raw).find((word) => ["right", "inline"].includes(word)) ?? annotationsGo;
    this.meta.annotations = code.split("\n").map((text) => text.match(annotation)?.[1].match(/\d+/g));
    return code.split("\n").map((text) => text.replace(annotation, "")).join("\n");
  },
  line(line, number) {
    const numbers = this.meta.annotations[number - 1];
    if (numbers) {
      const span = (properties, children = []) => ({ type: "element", tagName: "span", properties, children });
      const group = span({ class: "annotation" }, numbers.map((n) => span({ "data-number": n })));
      if (this.meta.place === "inline") line.children.push(group);
      else line.children.unshift(group);
    }
    const marked = this.options.meta?.__raw?.match(/\{([\d,\s-]+)\}/)?.[1].split(",") ?? [];
    const inside = marked.some((range) => {
      const [from, to = from] = range.split("-").map(Number);
      return number >= from && number <= to;
    });
    if (inside) this.addClassToHast(line, "marked");
  },
  root(root) {
    const meta = this.options.meta?.__raw ?? "";
    const title = meta.match(/title="([^"]*)"/)?.[1];
    const options = ["numbers", "wide", "full", "wrap"].filter((option) => words(meta).includes(option));
    if (this.meta.annotations.some(Boolean)) options.push("annotated", this.meta.place);
    const element = (tagName, properties, children) => ({ type: "element", tagName, properties, children });
    root.children = [
      element("figure", { class: ["code", ...options].join(" ") }, [
        ...(title ? [element("figcaption", {}, [{ type: "text", value: title }])] : []),
        ...root.children,
      ]),
    ];
  },
};

// The colours browsers use when you view the source of a page.
const colour = (foreground, ...scope) => ({ scope, settings: { foreground } });
export const codeTheme = {
  name: "view-source",
  type: "light",
  colors: { "editor.background": "#f4f4f4", "editor.foreground": "#111111" },
  tokenColors: [
    colour("#236e25", "comment", "punctuation.definition.comment", "markup.inserted"),
    colour("#1a1aa6", "string", "punctuation.definition.string"),
    colour("#881280", "keyword", "storage", "entity.name.tag", "punctuation.definition.tag", "support.type.property-name"),
    colour("#994500", "constant", "entity.other.attribute-name", "entity.name.function", "support.function"),
    colour("#b00000", "markup.deleted"),
  ],
};
