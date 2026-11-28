import { productFeatures, renderInlineMarkdown } from "../content/product.ts";
import { release } from "../domain/release.ts";
import { routePaths, routes, type RoutePath } from "../domain/route.ts";
import { site } from "../domain/site.ts";

const SITE_ORIGIN = site.origin;

function field(name: string, value: string): string {
	return `${name.padEnd(14, ".")} ${value}`;
}

function routeLine(path: RoutePath): string {
	const dots = ".".repeat(Math.max(1, 14 - path.length));
	return `${path} ${dots} ${routes[path].machineLabel} - ${routes[path].summary}`;
}

type MachineSection = readonly [name: string, lines: readonly string[]];

export function machineSections(): readonly MachineSection[] {
	return [
		[
			"COMPANY",
			[
				field("name", site.company.name),
				field("url", site.company.url),
				field("github", site.company.github),
				field("contact", site.company.contact),
			],
		],
		[
			"THIS_SITE",
			[
				field("host", SITE_ORIGIN.replace("https://", "")),
				field("name", site.products.localStudio.name),
				field("source", site.source),
				"HTML routes have markdown twins; use Accept: text/markdown or append .md.",
			],
		],
		[
			"PRODUCTS",
			[
				`${site.products.localStudio.name} - native Mac and Linux coding-agent app`,
				`${site.products.kittyLitter.name} - native mobile companion for coding agents`,
				`${site.products.codexShim.name} - local Responses API shim for Codex Desktop`,
			],
		],
		[
			"LOCAL_STUDIO",
			[
				"Native Mac and Linux app for running many coding-agent threads at once on local and cloud models, built on Eukhe.",
				field("platform", release.platform),
				field("license", release.license),
				field("install", release.install),
				field("repository", release.repository),
				...productFeatures.map(
					(feature) => `${feature.storyTitle}: ${renderInlineMarkdown(feature.storyDescription)}`,
				),
			],
		],
		[
			"KITTYLITTER",
			[
				field("url", site.products.kittyLitter.url),
				field("github", site.products.kittyLitter.source),
				field("ios", site.products.kittyLitter.appStore),
				field("android", site.products.kittyLitter.playStore),
				"Native iOS and Android client. Connect over LAN, SSH, or Alleycat; work stays on the Mac or server.",
			],
		],
		["ROUTES", routePaths.map(routeLine)],
		[
			"DISCOVERY",
			[
				"robots.txt ............. /robots.txt",
				"sitemap.xml ............ /sitemap.xml",
				"llms.txt ............... /llms.txt",
				"llms-full.txt .......... /llms-full.txt",
				"agent-card ............. /.well-known/agent-card.json",
				"api-catalog ............ /.well-known/api-catalog",
				"HTML to markdown: append .md or send Accept: text/markdown.",
			],
		],
	];
}

export function machineText(): string {
	const lines = [
		"local studio :: machine-readable index",
		`company: ${site.company.name} - ${site.company.url}`,
		"",
	];
	for (const [name, body] of machineSections()) lines.push(`── ${name}`, ...body, "");
	lines.push(":: end of index ::", "");
	return lines.join("\n");
}
