import { describe, expect, it } from "vitest";
import { execSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const repoRoot = fileURLToPath(new URL("..", import.meta.url));

describe("package-lock.json", () => {
	it("installs with npm ci", () => {
		expect(() =>
			execSync("npm ci --dry-run --ignore-scripts --no-audit --no-fund", { cwd: repoRoot, stdio: "pipe" }),
		).not.toThrow();
	}, 60_000);
});
