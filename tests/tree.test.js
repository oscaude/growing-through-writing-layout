import assert from "node:assert/strict";
import test from "node:test";
import { parse } from "../src/tree.js";

const draw = (code) => parse(code).map(({ branches, name }) => (branches.join("") + name).trimEnd());

test("items are joined to the folder that holds them", () => {
  assert.deepEqual(draw("blog/\n  posts/\n    hello.md\n  site.yaml"), [
    "blog/",
    "├── posts/",
    "│   └── hello.md",
    "└── site.yaml",
  ]);
});

test("a blank line does not end the folders around it", () => {
  assert.deepEqual(draw("blog/\n  posts/\n    hello.md\n\n  site.yaml\n"), [
    "blog/",
    "├── posts/",
    "│   └── hello.md",
    "│",
    "└── site.yaml",
    "",
  ]);
});

test("a name without a slash is a folder when something is inside it", () => {
  const [blog, , hello] = parse("blog\n\n  hello.md");
  assert.equal(blog.folder, true);
  assert.equal(hello.folder, false);
});
