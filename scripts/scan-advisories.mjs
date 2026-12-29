// .agents/.state/scan-advisories.mjs — one-off SCA sweep (read-only, no repo writes)
// Cross-checks every resolved version in pnpm-lock.yaml against OSV (the DB that
// feeds GitHub Dependabot alerts). Usage: node .agents/.state/scan-advisories.mjs
import { readFileSync } from "node:fs";

const lock = readFileSync("pnpm-lock.yaml", "utf8");
const argv = process.argv.slice(2);

/** @type {Set<string>} "name@version" pairs (packages section only) */
const pkgs = new Set();
for (const raw of lock.split("\n")) {
	if (!/^ {2}\S/.test(raw) || !raw.trimEnd().endsWith(":")) continue;
	const key = raw.trim().replace(/:$/, "").replace(/^'|'$/g, "");
	if (key.includes("(") || key.includes(" ")) continue;
	const m = key.match(/^(.+?)@(\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?)$/);
	if (!m) continue;
	pkgs.add(`${m[1]}@${m[2]}`);
}

const entries = [...pkgs].map((key) => {
	const at = key.lastIndexOf("@");
	return [key.slice(0, at), key.slice(at + 1)];
});
const target =
	argv.length > 0
		? argv.map((key) => {
				const at = key.lastIndexOf("@");
				return [key.slice(0, at), key.slice(at + 1)];
			})
		: entries;
if (entries.some(([name, version]) => !name || !/^\d/.test(version))) {
	throw new Error("parser bug: malformed name@version pair");
}
const queries = target.map(([name, version]) => ({
	package: { name, ecosystem: "npm" },
	version,
}));

const res = await fetch("https://api.osv.dev/v1/querybatch", {
	method: "POST",
	headers: { "content-type": "application/json" },
	body: JSON.stringify({ queries }),
});
if (!res.ok) throw new Error(`OSV querybatch ${res.status} ${res.statusText}`);
const { results } = await res.json();

/** @type {Set<string>} */
const ids = new Set();
/** @type {Array<{pkg: string, vulns: string[]}>} */
const hits = [];
results.forEach((r, i) => {
	const vulns = (r.vulns ?? []).map((v) => v.id);
	if (vulns.length === 0) return;
	hits.push({ pkg: `${target[i][0]}@${target[i][1]}`, vulns });
	for (const id of vulns) ids.add(id);
});

console.log(
	`scanned ${target.length} package(s)${argv.length ? " (custom list)" : ` of ${pkgs.size} unique`} · ${hits.length} with advisories`,
);
if (hits.length === 0) process.exit(0);

const details = [];
for (const id of ids) {
	const r = await fetch(`https://api.osv.dev/v1/vulns/${id}`);
	if (!r.ok) continue;
	const v = await r.json();
	const fixed = [];
	for (const aff of v.affected ?? []) {
		for (const range of aff.ranges ?? []) {
			for (const ev of range.events ?? []) if (ev.fixed) fixed.push(ev.fixed);
		}
	}
	if (v.database_specific?.introduced)
		fixed.push(`introduced ${v.database_specific.introduced}`);
	details.push({
		id: v.id,
		aliases: (v.aliases ?? []).filter((a) => a !== v.id),
		severity: v.database_specific?.severity ?? "(none)",
		cvss: v.severity?.[0]?.score ?? "",
		source: (v.references ?? [])[0]?.url ?? "",
		summary: (v.summary ?? "").slice(0, 140),
		fixed: [...new Set(fixed)].sort().join(", "),
	});
}

for (const h of hits) console.log(`\n## ${h.pkg}\n  ${h.vulns.join("\n  ")}`);
console.log("\n--- advisory details ---");
for (const d of details.sort((a, b) => a.id.localeCompare(b.id))) {
	console.log(
		`${d.id} ${d.severity.padEnd(9)} ${d.cvss.padEnd(4)} ${d.aliases.join(",")} fixed:${d.fixed || "-"}\n   ${d.summary}`,
	);
}
