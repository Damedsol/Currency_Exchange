// @vitest-environment node

import { existsSync, readFileSync, statSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const rootDir = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const indexHtml = readFileSync(resolve(rootDir, "index.html"), "utf-8");

const OG_IMAGES = [
	"public/og/og-currencyexchange.webp",
	"public/og/og-currencyexchange.avif",
];

describe("og images", () => {
	it("og assets exist and are non-empty", () => {
		for (const rel of OG_IMAGES) {
			const abs = resolve(rootDir, rel);
			expect(existsSync(abs), rel).toBe(true);
			expect(statSync(abs).size, rel).toBeGreaterThan(0);
		}
	});

	it("index.html exposes the webp as og:image with dimensions", () => {
		expect(indexHtml).toMatch(
			/<meta\s[^>]*property="og:image"[^>]*content="\/og\/og-currencyexchange\.webp"/,
		);
		expect(indexHtml).toMatch(
			/<meta\s[^>]*property="og:image:width"[^>]*content="1200"/,
		);
		expect(indexHtml).toMatch(
			/<meta\s[^>]*property="og:image:height"[^>]*content="630"/,
		);
	});

	it("index.html exposes a twitter large-image card", () => {
		expect(indexHtml).toMatch(
			/<meta\s[^>]*name="twitter:card"[^>]*content="summary_large_image"/,
		);
		expect(indexHtml).toMatch(
			/<meta\s[^>]*name="twitter:image"[^>]*content="\/og\/og-currencyexchange\.webp"/,
		);
	});
});
