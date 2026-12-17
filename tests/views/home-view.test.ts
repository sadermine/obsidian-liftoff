// @vitest-environment jsdom
import { describe, expect, it, vi } from "vitest";
import { TFile, notices, type WorkspaceLeaf } from "obsidian";
import type LiftOffPlugin from "../../src/main";
import { HomeView } from "../../src/views/home-view";
import { TemplateStore } from "../../src/storage/template-store";
import { DEFAULT_SETTINGS } from "../../src/types";
import { click, input } from "../helpers/dom";

function setup(create = vi.fn((path: string) => Promise.resolve(Object.assign(new TFile(), { path })))) {
	notices.length = 0;
	const vault = {
		getAbstractFileByPath: vi.fn(() => null),
		createFolder: vi.fn().mockResolvedValue(undefined),
		create,
		modify: vi.fn().mockResolvedValue(undefined),
		on: vi.fn(),
	};
	const app = { vault, metadataCache: { on: vi.fn() } };
	const settings = { ...DEFAULT_SETTINGS, exerciseLibrary: [] };
	const plugin = {
		settings,
		activeWorkout: null,
		templateStore: new TemplateStore(app as never, () => settings),
		workoutStore: { getRecentWorkouts: vi.fn(() => []) },
	};
	const view = new HomeView({ app } as unknown as WorkspaceLeaf, plugin as unknown as LiftOffPlugin);
	document.body.appendChild(view.containerEl);
	return { view, vault };
}

async function createTemplate(view: HomeView, name: string): Promise<void> {
	await view.renderHome();
	click(view.containerEl, ".ln-new-template-btn");
	input(document, ".ln-modal-input", name);
	click(document, ".modal .mod-cta");
	await vi.runAllTimersAsync();
}

describe("HomeView new template", () => {
	it("refuses a name with a character Obsidian refuses, and says why", async () => {
		const { view, vault } = setup();
		await createTemplate(view, "Curl: hammer");

		expect(vault.create).not.toHaveBeenCalled();
		expect(vault.createFolder).not.toHaveBeenCalled();
		expect(document.querySelector(".ln-template-editor")).toBeNull();
		expect(notices.map((n) => n.message)).toEqual([
			"Template names cannot contain any of these characters: \\ / :",
		]);
	});

	it("creates a template with an allowed name and opens its editor", async () => {
		const { view, vault } = setup();
		await createTemplate(view, "Push Day");

		expect(vault.create).toHaveBeenCalledWith(`${DEFAULT_SETTINGS.templateFolder}/Push Day.md`, expect.any(String));
		expect(document.querySelector(".ln-template-editor h3")?.textContent).toBe("Push Day");
		expect(notices).toHaveLength(0);
	});

	it("tells the user when the write fails, and opens no editor", async () => {
		const { view } = setup(vi.fn(() => Promise.reject(new Error("File name cannot contain \"CON\""))));
		await createTemplate(view, "CON");

		expect(document.querySelector(".ln-template-editor")).toBeNull();
		expect(notices.map((n) => n.message)).toEqual([
			"Error creating template: Error: File name cannot contain \"CON\"",
		]);
	});
});
