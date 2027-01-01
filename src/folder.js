import { existsSync } from "node:fs";
import { resolve } from "node:path";

// The folder that holds the writing. CONTENT=../writing points the layout at the real one.
// Without it, the layout shows the samples.
export const folder = resolve(process.env.CONTENT || "sample");

if (!existsSync(`${folder}/site.yaml`)) {
  throw new Error(`There is no writing in ${folder}. CONTENT should point to a folder that has a site.yaml file.`);
}
