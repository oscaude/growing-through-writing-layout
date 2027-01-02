// What posts can do beyond ordinary Markdown: admonitions, tabs, steps, and options for code blocks.

const kinds = { note: "Note", tip: "Tip", warning: "Warning" };

/** An HTML element for the code transformers to add. */
export const element = (tagName, properties = {}, children = []) => ({ type: "element", tagName, properties, children });

// What comes after the language of a code block: its title, the lines to mark and the other options as a list of words.
function parseMeta(meta) {
  meta ??= "";
  const ranges = meta.match(/\{([\d,\s-]+)\}/)?.[1].split(",") ?? [];
  return {
    title: meta.match(/title="([^"]*)"/)?.[1],
    marked: ranges.map((range) => {
      const [from, to = from] = range.split("-").map(Number);
      return { from, to };
    }),
    words: meta.replace(/title="[^"]*"|\{[^}]*\}/g, "").split(/\s+/),
  };
}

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
      if (!parseMeta(child.meta).title) throw new Error("Every code block inside :::tabs needs a title.");
      panels.push(box("div", ["panel"], [child]));
    } else if (panels.length) panels.at(-1).children.push(child);
    else throw new Error(":::tabs has to start with a code block.");
  }
  // One wide or full block makes the whole group that width.
  const width = ["wide", "full"].filter((option) =>
    children.some(({ type, meta }) => type === "code" && parseMeta(meta).words.includes(option)),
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
    const { title, marked, words } = parseMeta(this.options.meta?.__raw);
    const lines = code.split("\n");
    Object.assign(this.meta, { title, marked, words });
    this.meta.place = words.find((word) => ["right", "inline"].includes(word)) ?? annotationsGo;
    this.meta.annotations = lines.map((text) => text.match(annotation)?.[1].match(/\d+/g));
    return lines.map((text) => text.replace(annotation, "")).join("\n");
  },
  line(line, number) {
    const numbers = this.meta.annotations[number - 1];
    if (numbers) {
      const group = element("span", { class: "annotation" }, numbers.map((n) => element("span", { "data-number": n })));
      if (this.meta.place === "inline") line.children.push(group);
      else line.children.unshift(group);
    }
    if (this.meta.marked.some(({ from, to }) => number >= from && number <= to)) this.addClassToHast(line, "marked");
  },
  root(root) {
    const { title, words } = this.meta;
    const options = ["numbers", "wide", "full", "wrap"].filter((option) => words.includes(option));
    if (this.meta.annotations.some(Boolean)) options.push("annotated", this.meta.place);
    root.children = [
      element("figure", { class: ["code", ...options].join(" ") }, [
        ...(title ? [element("figcaption", {}, [{ type: "text", value: title }])] : []),
        ...root.children,
      ]),
    ];
  },
};

// Going up from a cell: is it inside a <Table> component?
const inTable = (node, ctx) => {
  for (let parent = ctx.parent(node); parent; parent = ctx.parent(parent)) {
    if (parent.type === "mdxJsxFlowElement" && parent.name === "Table") return true;
  }
  return false;
};

/**
 * Says what the heading cells of a table are headings for, which Markdown can't.
 * The cells of the top row head their columns. Inside <Table>, the first cell of every other row heads its row.
 */
export const tableHeadings = {
  name: "table-headings",
  element: {
    filter: ["th", "td"],
    visit(cell, ctx) {
      if (cell.tagName === "th") return ctx.setProperty(cell, "scope", "col");
      const first = ctx.parent(cell)?.children.findIndex(({ type }) => type === "element");
      if (first !== ctx.indexOf(cell) || !inTable(cell, ctx)) return;
      return { ...cell, tagName: "th", properties: { ...cell.properties, scope: "row" } };
    },
  },
};

// How wide a picture is shown, so that a browser can pick a file of the right size before it has the styles.
// Nothing is wider than the text unless <Figure> says so, and the text is never wider than 40rem.
export const pictureSizes = { text: "(min-width: 42em) 40rem, 100vw", full: "100vw", half: "(min-width: 50em) 50vw, 100vw", offset: "(min-width: 50em) 40rem, 75vw" };

/** Gives every picture in a post the sizes of one that is as wide as the text. */
export const pictures = {
  name: "picture-sizes",
  element: {
    filter: ["img"],
    visit(img, ctx) {
      if (!img.properties?.sizes) ctx.setProperty(img, "sizes", pictureSizes.text);
    },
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
