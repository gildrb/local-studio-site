import { demoStyles } from "../styles/demo-root.styles.ts";
import { classes } from "../ui/sx.ts";
import { styles } from "./serve-demo.styles.ts";
import {
	Brain,
	ChevronRight,
	Download,
	Eye,
	Search,
	Server,
	Sparkles,
	Zap,
} from "../ui/icon-registry.ts";
import { STORY_CROP } from "./demo-frame.ts";
import { DemoShell } from "./demo-shell.ts";
import type { Html } from "@effect/ui/html";

const MODEL_TABS = [
	{ label: "Recommended", icon: Sparkles },
	{ label: "Search Hugging Face", icon: Search },
	{ label: "Your servers", icon: Server },
	{ label: "Downloads", icon: Download },
] as const;

type FeaturedModel = {
	id: string;
	name: string;
	owner: string;
	role: string | null;
	description: string;
	params: string;
	contextTokens: number;
	multimodal: boolean;
	formats: number;
};
const FEATURED_MODELS: FeaturedModel[] = [
	{
		id: "qwen3.5-9b",
		name: "Qwen3.5-9B",
		owner: "Qwen",
		role: null,
		description: "Dense 9B with vision encoder, hybrid Gated DeltaNet/attention, 262K context",
		params: "9B dense",
		contextTokens: 262144,
		multimodal: true,
		formats: 4,
	},
	{
		id: "gemma-4-e2b",
		name: "Gemma 4 E2B",
		owner: "Google",
		role: null,
		description: "2.3B effective multimodal (text+image+audio in) with 128K context",
		params: "5.1B total / 2.3B effective",
		contextTokens: 131072,
		multimodal: true,
		formats: 4,
	},
	{
		id: "gemma-4-26b-a4b",
		name: "Gemma 4 26B A4B",
		owner: "Google",
		role: "fast",
		description:
			"Multimodal MoE with only 3.8B active params — 3–5× faster decode than dense picks",
		params: "25.2B total MoE",
		contextTokens: 262144,
		multimodal: true,
		formats: 4,
	},
];

const roleIcon = (role: string) => (role === "fast" ? Zap : Brain);

export const ServeDemo = <M>(h: Html.H<M>) =>
	DemoShell(h, {
		props: { label: "Models", scene: "serve", crop: STORY_CROP },
		slots: {
			content: [
				h.div.class(classes(demoStyles.reset, styles.div74)).children(
					h.header
						.class(classes(demoStyles.reset))
						.children(
							h.h3.class(classes(demoStyles.reset, styles.h376)).children("Models"),
							h.p
								.class(classes(demoStyles.reset, styles.p77))
								.children(
									"Hand-picked models grouped by the hardware they need, each checked against this machine's memory.",
								),
						),
					h.nav
						.class(classes(demoStyles.reset, styles.nav84))
						.attr("aria-label", "Model sections")
						.children(
							MODEL_TABS.map(({ label, icon }, index) =>
								h.button
									.key(label)
									.class(
										classes(
											demoStyles.reset,
											demoStyles.controlReset,
											styles.tab,
											index === 0 ? styles.tabActive : styles.tabIdle,
										),
									)
									.attrs({
										type: "button",
										...(index === 0 ? { "aria-current": "page" } : {}),
									})
									.children(
										icon(h).class(classes(demoStyles.reset, styles.icon94, styles.iconScale)),
										h.span.class(classes(demoStyles.reset)).children(label),
									),
							),
						),
					h.div
						.class(classes(demoStyles.reset, styles.div100))
						.children(
							h.div
								.class(classes(demoStyles.reset))
								.children(
									h.span
										.class(classes(demoStyles.reset, styles.span102))
										.children("64 GB unified memory"),
									h.span
										.class(classes(demoStyles.reset, styles.span105))
										.children("Recommended for this Mac Studio"),
								),
							h.span.class(classes(demoStyles.reset, styles.span109)).children("Hardware matched"),
						),
					h.section.class(classes(demoStyles.reset, styles.section114)).children(
						h.div.class(classes(demoStyles.reset, styles.div115)).children(
							h.div
								.class(classes(demoStyles.reset))
								.children(
									h.h4.class(classes(demoStyles.reset, styles.h4117)).children("Fits This Machine"),
									h.p
										.class(classes(demoStyles.reset, styles.p120))
										.children("Ready-to-run weights selected from the bundled model index."),
								),
							h.button
								.class(classes(demoStyles.reset, demoStyles.controlReset, styles.button126))
								.attrs({ type: "button" })
								.children(
									Search(h).class(classes(demoStyles.reset, styles.search128, styles.iconScale)),
									" ",
									"Browse All",
								),
						),
						h.div.class(classes(demoStyles.reset, styles.div132)).children(
							FEATURED_MODELS.map((model) => {
								const owner = model.owner;
								const formats = model.formats;
								return h.button
									.key(model.id)
									.class(classes(demoStyles.reset, demoStyles.controlReset, styles.element141))
									.attrs({
										type: "button",
										"aria-label": `Open ${model.name} details`,
									})
									.children(
										h.span.class(classes(demoStyles.reset, styles.span143)),
										h.span
											.class(classes(demoStyles.reset, styles.span144))
											.children(
												h.span
													.class(classes(demoStyles.reset, styles.span145))
													.children(
														h.span
															.class(classes(demoStyles.reset, styles.span146))
															.children(owner.slice(0, 1).toUpperCase()),
														h.span
															.class(classes(demoStyles.reset, styles.span149))
															.children(
																h.span
																	.class(classes(demoStyles.reset, styles.span150))
																	.children(owner),
																h.strong
																	.class(classes(demoStyles.reset, styles.strong153))
																	.children(model.name),
															),
													),
												ChevronRight(h).class(
													classes(demoStyles.reset, styles.chevronright158, styles.iconScale),
												),
											),
										h.span
											.class(classes(demoStyles.reset, styles.span160))
											.children(model.description),
										h.span
											.class(classes(demoStyles.reset, styles.span163))
											.children(
												h.span.class(classes(demoStyles.reset)).children(model.params),
												h.span
													.class(classes(demoStyles.reset))
													.children(`${Math.round(model.contextTokens / 1024)}K ctx`),
												h.span.class(classes(demoStyles.reset)).children(`${formats} formats`),
												model.role !== null
													? h.span
															.class(classes(demoStyles.reset, styles.span168))
															.children(
																roleIcon(model.role)(h).class(
																	classes(demoStyles.reset, styles.search128, styles.iconScale),
																),
																model.role,
															)
													: model.multimodal
														? h.span
																.class(classes(demoStyles.reset, styles.span168))
																.children(
																	Eye(h).class(
																		classes(demoStyles.reset, styles.search128, styles.iconScale),
																	),
																	" ",
																	"vision",
																)
														: [],
											),
										h.span
											.class(classes(demoStyles.reset, styles.span182))
											.children(
												Download(h).class(
													classes(demoStyles.reset, styles.search128, styles.iconScale),
												),
												" ",
												"Choose weights",
											),
									);
							}),
						),
					),
				),
			],
		},
	});
