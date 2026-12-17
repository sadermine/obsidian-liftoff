import { describe, it, expect, afterEach } from "vitest";
import { Platform } from "obsidian";
import { generateWorkoutFilename, templateNameProblem } from "../../src/utils/filename";

describe("generateWorkoutFilename", () => {
	it("generates filename from template name", () => {
		const result = generateWorkoutFilename("2026-03-21", "Push Day", []);
		expect(result).toBe("2026-03-21 Push Day.md");
	});

	it("uses Workout for freeform sessions", () => {
		const result = generateWorkoutFilename("2026-03-21", null, []);
		expect(result).toBe("2026-03-21 Workout.md");
	});

	it("appends counter on collision", () => {
		const existing = ["2026-03-21 Push Day.md"];
		const result = generateWorkoutFilename("2026-03-21", "Push Day", existing);
		expect(result).toBe("2026-03-21 Push Day 2.md");
	});

	it("increments counter on multiple collisions", () => {
		const existing = ["2026-03-21 Push Day.md", "2026-03-21 Push Day 2.md"];
		const result = generateWorkoutFilename("2026-03-21", "Push Day", existing);
		expect(result).toBe("2026-03-21 Push Day 3.md");
	});
});

describe("templateNameProblem", () => {
	afterEach(() => {
		Platform.isWin = false;
		Platform.isAndroidApp = false;
	});

	const systems = [
		{ system: "Windows", flags: { isWin: true, isAndroidApp: false }, refused: "\\ / : * \" < > ? |", allowed: "#[]" },
		{ system: "Android", flags: { isWin: false, isAndroidApp: true }, refused: "\\ / : * \" < > ?", allowed: "#[]|" },
		{ system: "macOS, Linux and iOS", flags: { isWin: false, isAndroidApp: false }, refused: "\\ / :", allowed: "#[]*\"<>?|" },
	];

	for (const { system, flags, refused, allowed } of systems) {
		it(`names every refused character on ${system}`, () => {
			Object.assign(Platform, flags);
			for (const c of refused.split(" ")) {
				expect(templateNameProblem(`Curl${c}hammer`), c).toBe(
					`Template names cannot contain any of these characters: ${refused}`
				);
			}
		});

		it(`allows the other characters on ${system}`, () => {
			Object.assign(Platform, flags);
			for (const c of allowed) {
				expect(templateNameProblem(`Curl${c}hammer`), c).toBeNull();
			}
		});
	}

	it("allows an ordinary name", () => {
		expect(templateNameProblem("Push Day")).toBeNull();
	});
});
