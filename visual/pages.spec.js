import { expect, test } from "@playwright/test";

// Opens a page and waits until nothing on it will move: fonts, pictures and the scripts for tabs and notes.
async function open(page, path) {
  await page.goto(path, { waitUntil: "networkidle" });
  await page.evaluate(async () => {
    const pictures = [...document.images];
    for (const img of pictures) img.loading = "eager";
    await Promise.all(pictures.map((img) => img.decode().catch(() => {})));
    await document.fonts.ready;
  });
}

// The year in the footer changes every January.
const options = (page) => ({ fullPage: true, mask: [page.locator(".copyright")] });

for (const [name, path] of [
  ["home", "/"],
  ["tag", "/tags/drafts/"],
  ["post", "/writing/2026/12/keep-the-bad-first-draft/"],
]) {
  test(name, async ({ page }) => {
    await open(page, path);
    await expect(page).toHaveScreenshot(`${name}.png`, options(page));
  });
}

// The formatting sample is long, so it is compared one section at a time: a change shows up in the section it is in.
test("formatting", async ({ page }) => {
  await open(page, "/writing/formatting/");
  const { width } = page.viewportSize();
  const sections = await page.evaluate(() => {
    const top = (element) => Math.round(element.getBoundingClientRect().top + scrollY);
    const starts = [...document.querySelectorAll("main > h2")].map((h2) => ({ name: h2.id, y: top(h2) - 16 }));
    const all = [{ name: "top", y: 0 }, ...starts, { name: "footer", y: top(document.querySelector("main + hr")) - 16 }];
    const end = document.documentElement.scrollHeight;
    return all.map(({ name, y }, i) => ({ name, y, height: (all[i + 1]?.y ?? end) - y }));
  });
  for (const { name, y, height } of sections) {
    await expect
      .soft(page)
      .toHaveScreenshot(`formatting-${name}.png`, { ...options(page), clip: { x: 0, y, width, height } });
  }
});

test("the second tab shows the second file", async ({ page }) => {
  await open(page, "/writing/formatting/");
  const tabs = page.locator(".tabs").first();
  await tabs.getByRole("tab").nth(1).click();
  await expect(tabs).toHaveScreenshot("tabs-second.png");
});

test("a note opens under its line on a narrow screen", async ({ page }, { project }) => {
  test.skip(project.name !== "narrow", "Notes sit in the margin on a wide screen.");
  await open(page, "/writing/formatting/");
  const ref = page.getByRole("button", { name: "Note 1", exact: true });
  await ref.click();
  await expect(ref).toHaveAttribute("aria-expanded", "true");
  await expect(page.locator("main > p", { has: ref })).toHaveScreenshot("note-open.png");
});
