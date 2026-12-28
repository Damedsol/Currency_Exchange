/// <reference types="node" />

import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const rootDir = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const readRoot = (file: string) =>
	readFileSync(resolve(rootDir, file), "utf-8");

const packageJson = JSON.parse(readRoot("package.json")) as {
	volta?: { node?: string; pnpm?: string };
	packageManager?: string;
	engineStrict?: boolean;
	engines?: { node?: string; pnpm?: string };
};
const dockerfile = readRoot("Dockerfile");
const nvmrc = readRoot(".nvmrc").trim();
const readme = readRoot("README.md");
const agents = readRoot("AGENTS.md");

describe("toolchain pinning", () => {
	it("declares Volta with Node 24 LTS and latest stable pnpm", () => {
		expect(packageJson.volta?.node).toBe("24.24.0");
		expect(packageJson.volta?.pnpm).toBe("12.31.0");
	});

	it("declares packageManager consistent with the Volta pnpm pin", () => {
		expect(packageJson.packageManager).toBe(`pnpm@${packageJson.volta?.pnpm}`);
	});

	it("keeps engines coherent with the Volta pins and the Docker builder", () => {
		expect(packageJson.engineStrict).toBe(true);
		expect(packageJson.engines?.node).toMatch(/^>=24\./);
		expect(packageJson.engines?.pnpm).toBe(`>=${packageJson.volta?.pnpm}`);
		expect(dockerfile).toMatch(/^ARG NODE_VERSION=24-alpine$/m);
		expect(dockerfile).toMatch(/^ARG PNPM_VERSION=12$/m);
	});

	it("keeps .nvmrc and docs aligned with the pinned Node 24 LTS", () => {
		const nodeMajor = packageJson.volta?.node?.split(".")[0];
		expect(nvmrc).toBe(nodeMajor);
		expect(readme).toContain("24.24.0");
		expect(agents).toContain("24.24.0");
	});
});
