import { execSync } from "node:child_process";
import { mkdirSync, rmSync } from "node:fs";

const distDir = new URL("../dist/", import.meta.url);
const zipPath = new URL("./focusguard.zip", distDir);

rmSync(distDir, { recursive: true, force: true });
mkdirSync(distDir, { recursive: true });

// Use system zip (present on macOS).
execSync(`cd "extension" && zip -r "${zipPath.pathname}" . -x "**/.DS_Store"`, {
  stdio: "inherit",
});

console.log(`\nCreated: ${zipPath.pathname}\n`);

