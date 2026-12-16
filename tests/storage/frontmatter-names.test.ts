import { describe, expect, it, vi } from "vitest";
import { TFolder, type App } from "obsidian";
import { parse } from "yaml";
import { WorkoutStore } from "../../src/storage/workout-store";
import { TemplateStore } from "../../src/storage/template-store";
import { DEFAULT_SETTINGS } from "../../src/types";

// Names that need quoting in YAML, and one that needs escaping once quoted
const NAMES = ["Curl: hammer", "[Superset] A", "Bench #2", "#1 Bench", 'Say "hi" \\ back'];

/** A vault whose folders exist and whose `create` captures the written text. */
function captureVault() {
	const create = vi.fn().mockResolvedValue({});
	const app = {
		vault: { getAbstractFileByPath: () => Object.assign(new TFolder(), { children: [] }), create },
	} as unknown as App;
	return { app, written: () => create.mock.calls[0]![1] as string };
}

/** Parse the frontmatter with a real YAML parser, as Obsidian does. */
function frontmatter(text: string): Record<string, unknown> {
	const match = /^---\n([\s\S]*?)\n---/.exec(text);
	expect(match).not.toBeNull();
	return parse(match![1]!) as Record<string, unknown>;
}

describe("names written to frontmatter", () => {
	it.each(NAMES)("WorkoutStore.saveWorkout keeps the template and exercise name %j", async (name) => {
		const { app, written } = captureVault();
		await new WorkoutStore(app, () => DEFAULT_SETTINGS).saveWorkout({
			type: "workout", template: name, date: "2026-12-16", start: "18:00",
			end: "18:40", duration: 40,
			exercises: [{ name, sets: [{ weight: 20, reps: 10, unit: "kg", completed: true }] }],
		});
		const fm = frontmatter(written());
		expect(fm.template).toBe(name);
		expect((fm.exercises as Array<Record<string, unknown>>)[0]!.name).toBe(name);
	});

	it.each(NAMES)("TemplateStore.saveTemplate keeps the template and exercise name %j", async (name) => {
		const { app, written } = captureVault();
		await new TemplateStore(app, () => DEFAULT_SETTINGS).saveTemplate({
			type: "workout-template", name,
			exercises: [{ name, targetSets: 3 }],
		});
		const fm = frontmatter(written());
		expect(fm.name).toBe(name);
		expect((fm.exercises as Array<Record<string, unknown>>)[0]!.name).toBe(name);
	});
});
