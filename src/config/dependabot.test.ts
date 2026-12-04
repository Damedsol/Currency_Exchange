/// <reference types="node" />

import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const dependabotConfig = readFileSync(
	resolve(
		dirname(fileURLToPath(import.meta.url)),
		"../../.github/dependabot.yml",
	),
	"utf-8",
);

describe(".github/dependabot.yml", () => {
	it("uses version 2 of the Dependabot config schema", () => {
		expect(dependabotConfig).toMatch(/^version:\s*2/m);
	});

	it("configures the npm ecosystem (pnpm lockfile v9 support)", () => {
		expect(dependabotConfig).toMatch(/package-ecosystem:\s*["']?npm["']?/);
	});

	it("targets the repository root directory", () => {
		expect(dependabotConfig).toMatch(/directory:\s*["']?\/["']?/);
	});

	it("schedules updates on a weekly cadence", () => {
		expect(dependabotConfig).toMatch(/interval:\s*["']?weekly["']?/);
	});

	it("sets a bounded open pull-requests limit", () => {
		expect(dependabotConfig).toMatch(/open-pull-requests-limit:\s*\d+/);
	});

	it("keeps the nanoid major ignore (postcss 8.5.x requires ^3.3.16)", () => {
		expect(dependabotConfig).toMatch(
			/dependency-name:\s*["']?nanoid["']?[\s\S]*?versions:\s*\[[^\]]*>=4\.0\.0/,
		);
	});

	it("groups minor and patch updates into one PR stream (R5)", () => {
		expect(dependabotConfig).toMatch(/^\s{4}groups:/m);
		expect(dependabotConfig).toMatch(
			/update-types:\s*\[[^\]]*["']?minor["']?[^\]]*["']?patch["']?[^\]]*\]/,
		);
	});

	it("configures the docker ecosystem for base-image digest updates", () => {
		expect(dependabotConfig).toMatch(/package-ecosystem:\s*["']?docker["']?/);
	});

	it("does not ignore undici 8.x (now our line via jsdom 30)", () => {
		expect(dependabotConfig).not.toMatch(/versions:\s*\[[^\]]*>=8\.0\.0/);
	});

	it("does not ignore react-motion 9.16+ (unpinned with Fluent 9.75)", () => {
		expect(dependabotConfig).not.toMatch(/versions:\s*\[[^\]]*>=9\.16\.0/);
	});

	it("documents every ignore rule with a comment (R5)", () => {
		const lines = dependabotConfig.split("\n");
		const undocumented: string[] = [];
		lines.forEach((line, index) => {
			if (!/^\s*-\s*dependency-name:/.test(line)) return;
			const context = lines.slice(Math.max(0, index - 4), index + 1);
			if (!context.some((entry) => entry.includes("#"))) {
				undocumented.push(line.trim());
			}
		});
		expect(undocumented, "ignore rule without a documented reason").toEqual([]);
	});
});
