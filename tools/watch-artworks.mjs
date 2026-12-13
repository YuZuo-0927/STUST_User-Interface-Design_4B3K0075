/* Keep this process running while adding images to artworks/. */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { spawn } from "node:child_process";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const artworkDir = path.join(root, "artworks");
let timer;
let running = false;
let queued = false;

function rebuild() {
  if (running) { queued = true; return; }
  running = true;
  const child = spawn(process.execPath, [path.join(root, "tools", "generate-artworks.mjs")], { cwd: root, stdio: "inherit" });
  child.on("exit", () => {
    running = false;
    if (queued) { queued = false; rebuild(); }
  });
}

console.log("監看 artworks/ 中的圖片變動；新增作品後會自動重建資料。按 Ctrl+C 停止。\n");
rebuild();
fs.watch(artworkDir, { recursive: true }, (_event, filename) => {
  if (filename && !/\.(jpe?g|png|webp|gif|avif)$/i.test(String(filename))) return;
  clearTimeout(timer);
  timer = setTimeout(rebuild, 700);
});
