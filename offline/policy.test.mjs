import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const read = name => readFileSync(root + name, "utf8");
const desktop = "crates/desktop/artcraft/";

test("only the offline entry points are executable", () => {
  const { packages } = JSON.parse(execFileSync("cargo",
    ["metadata", "--no-deps", "--format-version", "1", "--frozen"], { cwd: root }));
  const targets = name => packages.find(p => p.name === name).targets;
  const native = targets("artcraft_native").filter(t => t.kind.includes("bin"));
  assert.equal(native.length, 1);
  assert.match(native[0].src_path, /offline\.rs$/);
  assert.match(targets("artcraft").find(t => t.name === "artcraft_app_lib").src_path, /offline\.rs$/);
  const shell = read(desktop + "src/offline.rs");
  assert.doesNotMatch(shell, /\.plugin\(/);
  assert.deepEqual(shell.match(/\.invoke_handler.*$/gm), [".invoke_handler(tauri::generate_handler![save_png])"]);
});

test("the shell and canvas deny network connections", () => {
  const config = JSON.parse(read(desktop + "tauri.conf.json"));
  assert.deepEqual(config.build, { frontendDist: "../../../offline/dist" });
  assert.deepEqual(JSON.parse(read(desktop + "capabilities/default.json")).permissions, []);
  for (const policy of [config.app.security.csp, read("offline/index.html")]) {
    assert.match(policy, /connect-src 'none';/);
    assert.match(policy, /default-src 'none';/);
    assert.doesNotMatch(policy, /https?:|wss?:/);
  }
  assert.doesNotMatch(read("offline/dist/canvas.js"), /posthog\.com|clarity\.ms|google-analytics\.com|googletagmanager\.com|storyteller\.ai/);
});
