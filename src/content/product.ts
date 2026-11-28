import { assets } from "../domain/asset.ts";
type Inline =
	| { readonly kind: "text"; readonly text: string }
	| { readonly kind: "term"; readonly term: string };
export type Prose = readonly Inline[];

const text = (value: string): Inline => ({ kind: "text", text: value });
const term = (value: string): Inline => ({ kind: "term", term: value });

export const productFeatures = [
	{
		slug: "inbox",
		demoScene: "inbox",
		storyTitle: "Inbox",
		storyDescription: [
			text(
				"Every thread across every project in one sidebar, with live status: working, needs approval, done.",
			),
		],
		productTitle: "Many Threads, One Inbox",
		productText: [
			text(
				"Start a thread in any project and watch it from one sidebar. Threads keep running in the Eukhe daemon when the window closes; the Eukhe TUI sees the same sessions.",
			),
		],
		image: assets.usageProxy,
		alt: "Local Studio inbox with project threads, live status badges, conversation timeline, and composer.",
	},
	{
		slug: "providers",
		demoScene: "providers",
		storyTitle: "Providers",
		storyDescription: [
			text("Built-in API keys plus any "),
			term("OpenAI-compatible"),
			text(", "),
			term("OpenAI Responses"),
			text(", or "),
			term("Anthropic"),
			text(" endpoint."),
		],
		productTitle: "Bring Every Provider",
		productText: [
			text(
				"Settings → Providers: paste API keys for built-in providers, add any endpoint (Test Connection lists its models), and use engines running on the Local fleet with one click. Keys go to Eukhe's auth.json (mode 0600).",
			),
		],
		image: assets.configureModels,
		alt: "Local Studio provider settings with built-in and custom OpenAI-compatible endpoints.",
	},
	{
		slug: "local",
		demoScene: "local",
		storyTitle: "Local",
		storyDescription: [
			text(
				"Per-machine dashboards: decode speed, first-token time, KV cache, GPUs, memory, and power.",
			),
		],
		productTitle: "The Local Fleet",
		productText: [
			text(
				"Settings → Local manages machines, loaded models, and the Local AI Registry through the controller, with a 24-hour decode chart, a year of daily tokens, and Switch model… / Stop model….",
			),
		],
		image: assets.workbenchTerminal,
		alt: "Local Studio Local page showing a machine dashboard with decode metrics and a 24-hour chart.",
	},
	{
		slug: "palette",
		demoScene: "palette",
		storyTitle: "Keyboard",
		storyDescription: [
			text(
				"⌘K palette, ⌘N threads, ⌘J terminal, ⌥⌘B right panel — everything works from the keyboard.",
			),
		],
		productTitle: "Built for the Keyboard",
		productText: [
			text(
				"F6 or ⌘⌥←/→ move between sidebar, timeline, composer, right panel, and terminal. Settings → General → Keyboard turns on vim keys (j/k, gg/G, h/l, / and a modal composer).",
			),
		],
		image: assets.workbenchTerminal,
		alt: "Local Studio command palette with new-thread actions and shortcut badges.",
	},
] as const;

export function renderInlineMarkdown(prose: Prose): string {
	return prose.map((part) => (part.kind === "text" ? part.text : part.term)).join("");
}
