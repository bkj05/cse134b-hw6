import path from "node:path";
export default function(config) {
  config.addPassthroughCopy("src/assets");
  // Build links relative to each output page, including nested project pages.
  config.addFilter("fromPage", (target, here) => {
    const rel = path.posix.relative(here, target) || ".";
    return target.endsWith("/") ? rel + "/" : rel;
  });
  return {dir:{input:"src", includes:"_includes", output:"docs"}};
}
