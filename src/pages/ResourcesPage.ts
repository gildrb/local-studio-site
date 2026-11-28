import { pageHead } from "../ui/head.ts";
import { Html } from "@effect/ui/html";
import type { View } from "@effect/ui";
import { Schema } from "effect";
import { baseStyles } from "../styles/base-styles.ts";
import { CtaPair } from "../components/Links.ts";
import { Link } from "../components/Links.ts";
import { DocsLayout } from "../components/DocsLayout.ts";
import { PageCta } from "../components/PageCta.ts";
import { PageIntro } from "../components/PageIntro.ts";
import { PageShell } from "../components/PageShell.ts";
import {
	docsPath,
	downloadPath,
	overviewPath,
	routePaths,
	routes,
	setupPath,
} from "../domain/route.ts";
import { release } from "../domain/release.ts";
import { site } from "../domain/site.ts";
import { styles } from "../styles/pages-styles.ts";
import { classes } from "../ui/sx.ts";
import { ArrowRightIcon, ArrowUpRightIcon } from "../ui/icons.ts";

const toc = [
	["Start Here", "start-here"],
	["This Site", "this-site"],
	["Local Studio", "local-studio"],
	["Local Fleet", "local-fleet"],
	["KittyLitter", "kittylitter"],
	["Codex Shim", "codex-shim"],
	["For Machines", "for-machines"],
	["Source and Company", "source"],
] as const;

interface OverviewEntry {
	label: string;
	text: string;
	href?: string;
	external?: boolean;
	plain?: boolean;
	code?: boolean;
	links?: readonly { readonly label: string; readonly href: string }[];
}

const starts: readonly OverviewEntry[] = [
	{
		label: "Documentation",
		text: "Build the app from source, add a project folder, configure a provider, and verify a coding-agent thread end to end.",
		href: docsPath,
	},
	{
		label: "Setup Prompt",
		text: "One portable prompt. Give it to any coding model and it builds Local Studio on the machine it runs on, then proves a real agent thread completes.",
		href: setupPath,
	},
	{
		label: "Download for macOS",
		text: "Native Mac and Linux app. Built from source with nu macos/build.nu; MIT-licensed at GitHub.",
		href: downloadPath,
	},
];

const siteRoutes: readonly OverviewEntry[] = routePaths.map((path) => ({
	label: path,
	text: routes[path].summary,
	href: path,
	code: true,
}));

const studioFacts: readonly OverviewEntry[] = [
	{
		label: "Platform",
		text: release.platform,
	},
	{
		label: "Core",
		text: "One Rust core serves both apps. Terminals run through libghostty-vt with grammar-based highlighting, drawn natively.",
	},
	{
		label: "Daemon",
		text: "Threads keep running in the Eukhe daemon when the window closes; the Eukhe TUI sees the same sessions.",
	},
	{
		label: "License",
		text: "MIT.",
	},
	{
		label: "Repository",
		text: "Source, releases, and issue tracking.",
		href: site.products.localStudio.repository,
		external: true,
	},
];

const studioSurfaces: readonly OverviewEntry[] = [
	{
		label: "Inbox",
		text: "Every thread across every project in one sidebar, with live status: working, needs approval, done.",
	},
	{
		label: "Providers",
		text: "Built-in API keys plus any OpenAI-compatible, OpenAI Responses, or Anthropic endpoint; Local fleet engines appear in the model picker.",
	},
	{
		label: "Local fleet",
		text: "Per-machine dashboards: decode speed, first-token time, KV cache, GPUs, memory, power, and usage charts.",
	},
	{
		label: "Terminal",
		text: "Native terminals through libghostty-vt emulation with grammar-based highlighting.",
	},
];

const runtimes: readonly OverviewEntry[] = [
	{
		label: "Machines",
		text: "Link Macs and Linux boxes into one fleet through the controller and switch between them.",
	},
	{
		label: "Dashboards",
		text: "Decode speed, first-token time, requests in flight, KV cache, GPUs, memory, and power per machine.",
	},
	{
		label: "Registry",
		text: "The Local AI Registry launches known recipes; loaded models show in the thread model picker.",
	},
	{
		label: "Charts",
		text: "A 24-hour decode chart and a year of daily tokens per machine.",
	},
];

const kittyRows: readonly OverviewEntry[] = [
	{
		label: "Connect",
		text: "LAN auto-discovery, SSH to any machine, or Alleycat peer-to-peer QR pairing through NATs and firewalls. No VPN, public IP, or port forwarding.",
	},
	{
		label: "Pairing",
		text: `Local Studio ${site.products.kittyLitter.minimumLocalStudio}+ and KittyLitter ${site.products.kittyLitter.minimumVersion}+. Settings → Profile & phone → Connect your phone, then scan. The QR and copied JSON are controller credentials; treat them as secrets.`,
	},
	{
		label: "In the box",
		text: "Realtime voice, 70+ editor themes, an embedded Ghostty terminal, and LitterWatch for Apple Watch.",
	},
	{
		label: "Get it",
		text: "",
		links: [
			{ label: "kittylitter.app", href: site.products.kittyLitter.url },
			{ label: "App Store", href: site.products.kittyLitter.appStore },
			{ label: "Google Play", href: site.products.kittyLitter.playStore },
		],
	},
	{
		label: "Source",
		text: "GPL-3.0 with an App Store / Google Play exception. Open source and free.",
		href: site.products.kittyLitter.source,
		external: true,
	},
];

const shimRows: readonly OverviewEntry[] = [
	{
		label: "Extras",
		text: "Optional ChatGPT Codex passthrough, Cursor Composer passthrough, an Auto Router that picks the cheapest capable model per task, and a macOS patch that unhides custom catalog entries.",
	},
	{
		label: "Shape",
		text: "Python 3.11+ / aiohttp, binds 127.0.0.1, configures through ~/.codex-shim/models.json. MIT.",
	},
	{
		label: "Repository",
		text: "Source and releases.",
		href: site.products.codexShim.repository,
		external: true,
	},
];

const machineRows: readonly OverviewEntry[] = [
	{
		label: "/machine",
		text: "The whole index as plain text: company, products, architecture, controller API, discovery.",
		href: "/machine",
		plain: true,
		code: true,
	},
	{
		label: "/llms.txt",
		text: "Curated markdown map of the site for language models.",
		href: "/llms.txt",
		plain: true,
		code: true,
	},
	{
		label: "/llms-full.txt",
		text: "Every markdown page in one file.",
		href: "/llms-full.txt",
		plain: true,
		code: true,
	},
	{
		label: "agent-card",
		text: "Agent card for agent-to-agent discovery at /.well-known/agent-card.json.",
		href: "/.well-known/agent-card.json",
		plain: true,
		code: true,
	},
	{
		label: "api-catalog",
		text: "Machine API catalog as linkset JSON at /.well-known/api-catalog.",
		href: "/.well-known/api-catalog",
		plain: true,
		code: true,
	},
	{
		label: "/sitemap.xml",
		text: "Crawler discovery for the canonical HTML routes; /sitemap.md is the markdown twin.",
		href: "/sitemap.xml",
		plain: true,
		code: true,
	},
	{
		label: "/robots.txt",
		text: "Crawl rules, AI bot policy, and content signals.",
		href: "/robots.txt",
		plain: true,
		code: true,
	},
];

const sourceRows: readonly OverviewEntry[] = [
	{
		label: "local-studio",
		text: "The desktop app, controller, and frontend. Apache-2.0.",
		href: site.products.localStudio.repository,
		external: true,
		code: true,
	},
	{
		label: "litter",
		text: "KittyLitter for iOS and Android. GPL-3.0 with a store exception.",
		href: site.products.kittyLitter.source,
		external: true,
		code: true,
	},
	{
		label: "codex-shim",
		text: "The BYOK Responses shim. MIT.",
		href: site.products.codexShim.repository,
		external: true,
		code: true,
	},
	{
		label: "ls-web",
		text: "This website.",
		href: site.source,
		external: true,
		code: true,
	},
	{
		label: "Sybil Solutions",
		text: "The company behind Local Studio. Software, AI, automation.",
		href: site.company.url,
		external: true,
	},
];

const externalAnchor = <M>(h: Html.H<M>, href: string, children: View.Children<M>) =>
	h.a
		.class(
			classes(
				baseStyles.element,
				baseStyles.interactive,
				baseStyles.focusable,
				styles.overviewLink,
			),
		)
		.attrs({ href, target: "_blank", rel: "noreferrer" })
		.children(children);

const plainAnchor = <M>(h: Html.H<M>, href: string, children: View.Children<M>) =>
	h.a
		.class(
			classes(
				baseStyles.element,
				baseStyles.interactive,
				baseStyles.focusable,
				styles.overviewLink,
			),
		)
		.attr("href", href)
		.children(children);

function overviewLabel<M>(h: Html.H<M>, entry: OverviewEntry) {
	return h.span
		.class(
			classes(baseStyles.element, styles.overviewLabel, entry.code && styles.overviewLabelCode),
		)
		.children(entry.label);
}

function overviewArrow<M>(h: Html.H<M>, entry: OverviewEntry) {
	return (entry.external ? ArrowUpRightIcon : ArrowRightIcon)(h, {
		size: 14,
		strokeWidth: 1.25,
	}).class(classes(styles.overviewArrow));
}

function entryText<M>(h: Html.H<M>, entry: OverviewEntry): View.Input<M> {
	if (entry.links === undefined) return entry.text;
	return entry.links.flatMap((link, index) => {
		const anchor = h.a
			.class(
				classes(
					baseStyles.element,
					baseStyles.interactive,
					baseStyles.focusable,
					styles.overviewTextLink,
				),
			)
			.attrs({ href: link.href, target: "_blank", rel: "noreferrer" })
			.children(link.label);
		return index === 0 ? [anchor] : [anchor, " ", "·", " "];
	});
}

function OverviewRow<M>(h: Html.H<M>, entry: OverviewEntry) {
	const label =
		entry.href === undefined
			? overviewLabel(h, entry)
			: entry.external
				? externalAnchor(h, entry.href, [overviewLabel(h, entry), overviewArrow(h, entry)])
				: entry.plain
					? plainAnchor(h, entry.href, [overviewLabel(h, entry), overviewArrow(h, entry)])
					: Link(h, {
							href: entry.href,
							sx: styles.overviewLink,
							children: [overviewLabel(h, entry), overviewArrow(h, entry)],
						});
	return h.li
		.class(classes(baseStyles.element, styles.overviewRow, styles.docsListItem))
		.children(
			label,
			h.p
				.class(classes(baseStyles.element, baseStyles.paragraph, styles.overviewText))
				.children(entryText(h, entry)),
		);
}

const rowsList = <M>(h: Html.H<M>, rows: readonly OverviewEntry[]) =>
	h.ul
		.class(classes(baseStyles.list, baseStyles.element, styles.overviewRows))
		.children(rows.map((entry) => OverviewRow(h, entry)));

const section = <M>(h: Html.H<M>, id: string, title: string, children: View.Children<M>) =>
	h.section
		.class(classes(baseStyles.element, styles.docsSection))
		.id(id)
		.children([
			h.h2
				.class(
					classes(
						baseStyles.element,
						baseStyles.heading,
						baseStyles.headingTwo,
						styles.docsSectionHeading,
					),
				)
				.children(title),
			...children,
		]);

const lead = <M>(h: Html.H<M>, text: string) =>
	h.p
		.class(classes(baseStyles.element, baseStyles.paragraph, styles.docsSectionLead))
		.children(text);

const leadChildren = <M>(h: Html.H<M>, children: View.Children<M>) =>
	h.p
		.class(classes(baseStyles.element, baseStyles.paragraph, styles.docsSectionLead))
		.children(children);

export const ResourcesPage = Html.component({
	name: "ResourcesPage",
	model: Schema.Struct({}),
	message: Schema.Never,
}).make({
	init: () => ({}),
	update: ($) => $.model,
	head: () => pageHead(routes[overviewPath].title, overviewPath),
	view: (h) =>
		PageShell(h, {
			children: [
				PageIntro(h, {
					layout: "left",
					id: "resources-title",
					title: routes[overviewPath].heading,
					description:
						"Documentation, setup paths, downloads, and the surrounding ecosystem in one place.",
					actions: CtaPair(h, { secondary: { href: docsPath, label: "Read the docs" } }),
				}),
				DocsLayout(h, {
					toc,
					path: overviewPath,
					label: "Overview sections",
					children: [
						h.p
							.class(classes(baseStyles.element, baseStyles.paragraph))
							.children(
								"One page, everything on the map: the site, the desktop app, the phone client, the shim, the machine surface, and where the source lives. If it exists around ",
								h.span
									.class(classes(baseStyles.element))
									.attr("translate", "no")
									.children("Local Studio"),
								", it is linked from here.",
							),
						section(h, "start-here", "Start Here", [
							lead(h, "Three ways in, depending on what you are holding."),
							rowsList(h, starts),
						]),
						section(h, "this-site", "This Site", [
							lead(h, "Every route and what it holds."),
							rowsList(h, siteRoutes),
						]),
						section(h, "local-studio", "Local Studio", [
							lead(
								h,
								"A native Mac and Linux app for running many coding-agent threads at once on local and cloud models. One Rust core serves both platforms, and providers, the daemon, and the Local fleet stay in one app. Nothing important disappears behind a provider abstraction.",
							),
							rowsList(h, studioFacts),
							h.p
								.class(classes(baseStyles.element, baseStyles.paragraph, styles.marginTop32))
								.children("Day-to-day operation runs through three surfaces."),
							rowsList(h, studioSurfaces),
						]),
						section(h, "local-fleet", "Local Fleet", [
							lead(
								h,
								"Settings, Local manages machines, loaded models, and the Local AI Registry through the controller. The Local page is a per-machine dashboard with Switch model and Stop model.",
							),
							rowsList(h, runtimes),
						]),
						section(h, "kittylitter", "KittyLitter", [
							lead(
								h,
								"The native iOS and Android client for Codex, Claude, OpenCode, Pi, and Droid, and the mobile companion for Local Studio. Work still runs on your Mac or server; sessions, streaming, reasoning, and tool results follow the phone.",
							),
							rowsList(h, kittyRows),
						]),
						section(h, "codex-shim", "Codex Shim", [
							lead(
								h,
								"A local Python/aiohttp server that exposes an OpenAI Responses-compatible endpoint on loopback, so Codex Desktop can run BYOK models: OpenAI, Anthropic, Z.ai, DeepSeek, Gemini, OpenRouter, and local proxies. Codex keeps its native UX; routing moves local.",
							),
							rowsList(h, shimRows),
						]),
						section(h, "for-machines", "For Machines", [
							leadChildren(h, [
								"Every HTML route above has a markdown twin: append ",
								h.code
									.class(classes(baseStyles.element, baseStyles.monospace, styles.docsInlineCode))
									.children(".md"),
								" ",
								"or send ",
								h.code
									.class(classes(baseStyles.element, baseStyles.monospace, styles.docsInlineCode))
									.children("Accept: text/markdown"),
								". The homepage advertises the catalog, docs, and agent card through RFC 8288 Link headers.",
							]),
							h.pre
								.class(classes(baseStyles.element, baseStyles.monospace, styles.docsCode))
								.children(`curl -H "Accept: text/markdown" ${site.origin}${docsPath}`),
							rowsList(h, machineRows),
						]),
						section(h, "source", "Source and Company", [rowsList(h, sourceRows)]),
					],
				}),
				PageCta(h, { id: "resources-cta-title" }),
			],
		}),
});
