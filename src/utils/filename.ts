import { Platform } from "obsidian";

export function generateWorkoutFilename(
	date: string,
	templateName: string | null,
	existingFilenames: string[]
): string {
	const base = templateName ?? "Workout";
	const candidate = `${date} ${base}.md`;

	if (!existingFilenames.includes(candidate)) {
		return candidate;
	}

	let counter = 2;
	while (existingFilenames.includes(`${date} ${base} ${counter}.md`)) {
		counter++;
	}
	return `${date} ${base} ${counter}.md`;
}

/**
 * The characters Obsidian's vault.create refuses in a file name on this
 * system, copied from Obsidian 1.15.1. Obsidian reads `\` and `/` as folder
 * separators and never reports them itself, so they are listed here too.
 */
function refusedNameCharacters(): string[] {
	if (Platform.isWin) return ["\\", "/", ":", "*", "\"", "<", ">", "?", "|"];
	if (Platform.isAndroidApp) return ["\\", "/", ":", "*", "\"", "<", ">", "?"];
	return ["\\", "/", ":"];
}

/** The notice to show when Obsidian would refuse `name` as a template file name, or null. */
export function templateNameProblem(name: string): string | null {
	const refused = refusedNameCharacters();
	if (!refused.some((c) => name.includes(c))) return null;
	return `Template names cannot contain any of these characters: ${refused.join(" ")}`;
}
