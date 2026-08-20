import { rmSync } from "node:fs";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import path from "node:path";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const generatedRouterDir = path.join(projectRoot, ".react-router");

try {
  rmSync(generatedRouterDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
} catch (error) {
  console.error("Could not clean React Router generated files:", error);
  process.exit(1);
}

const routerCli = path.join(projectRoot, "node_modules", "@react-router", "dev", "bin.js");
const child = spawn(process.execPath, [routerCli, "dev", ...process.argv.slice(2)], {
  cwd: projectRoot,
  stdio: "inherit",
  env: process.env,
});

child.on("exit", (code, signal) => {
  if (signal) process.kill(process.pid, signal);
  process.exit(code ?? 1);
});
