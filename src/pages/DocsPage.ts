import { pageHead } from "../ui/head.ts";
import { Html } from "@effect/ui/html";
import { Schema } from "effect";
import { baseStyles } from "../styles/base-styles.ts";
import { docsPath, routes, setupPath } from "../domain/route.ts";
import { CtaPair } from "../components/Links.ts";
import { DocsLayout } from "../components/DocsLayout.ts";
import { PageIntro } from "../components/PageIntro.ts";
import { PageShell } from "../components/PageShell.ts";
import { site } from "../domain/site.ts";
import { styles } from "../styles/pages-styles.ts";
import { classes } from "../ui/sx.ts";

const toc = [
	["Prerequisites", "prerequisites"],
	["Quick Start", "quick-start"],
	["Setup Wizard", "setup-wizard"],
	["Runtime Backends", "runtime-backends"],
	["Agent Runtime", "agent-runtime"],
	["Remote / LAN", "remote-lan"],
	["Validation", "validation"],
] as const;

const sectionHeading = <M>(h: Html.H<M>, text: string) =>
	h.h2
		.class(
			classes(
				baseStyles.element,
				baseStyles.heading,
				baseStyles.headingTwo,
				styles.docsSectionHeading,
			),
		)
		.children(text);

const docsCode = <M>(h: Html.H<M>, lines: string) =>
	h.pre.class(classes(baseStyles.element, baseStyles.monospace, styles.docsCode)).children(lines);

const inlineCode = <M>(h: Html.H<M>, text: string) =>
	h.code
		.class(classes(baseStyles.element, baseStyles.monospace, styles.docsInlineCode))
		.children(text);

const noBrand = <M>(h: Html.H<M>, name: string) =>
	h.span.class(classes(baseStyles.element)).attr("translate", "no").children(name);

export const DocsPage = Html.component({
	name: "DocsPage",
	model: Schema.Struct({}),
	message: Schema.Never,
}).make({
	init: () => ({}),
	update: ($) => $.model,
	head: () => pageHead(routes[docsPath].title, docsPath),
	view: (h) =>
		PageShell(h, {
			children: [
				PageIntro(h, {
					layout: "left",
					id: "docs-title",
					title: routes[docsPath].heading,
					description:
						"Install the controller and desktop workspace, choose a runtime, launch a model, and verify local inference.",
					actions: CtaPair(h, { secondary: { href: setupPath, label: "Setup Prompt" } }),
				}),
				DocsLayout(h, {
					toc,
					path: docsPath,
					label: "Documentation sections",
					children: [
						h.p
							.class(classes(baseStyles.element, baseStyles.paragraph))
							.children(
								noBrand(h, site.products.localStudio.name),
								" ",
								"is a native Mac and Linux app for running many coding-agent threads at once on local and cloud models, built on Eukhe. One Rust core serves ",
								noBrand(h, "Bun"),
								"/Hono backend and a Next.js + React frontend with an Electron desktop shell.",
							),
						h.section
							.class(classes(baseStyles.element, styles.docsSection))
							.id("prerequisites")
							.children(
								sectionHeading(h, "Prerequisites"),
								h.ul
									.class(
										classes(
											baseStyles.list,
											baseStyles.element,
											styles.docsSectionLead,
											styles.docsList,
										),
									)
									.children([
										h.li
											.class(classes(baseStyles.element, styles.docsListItem))
											.children(
												h.strong
													.class(classes(baseStyles.element, styles.docsStrong))
													.children(noBrand(h, "Bun"), " ", "1.x"),
												" ",
												"for the controller.",
											),
										h.li
											.class(classes(baseStyles.element, styles.docsListItem))
											.children(
												h.strong
													.class(classes(baseStyles.element, styles.docsStrong))
													.children("Node.js 20+ and npm"),
												" ",
												"for the frontend.",
											),
										h.li
											.class(classes(baseStyles.element, styles.docsListItem))
											.children(
												h.strong
													.class(classes(baseStyles.element, styles.docsStrong))
													.children("Python 3.10+ on PATH."),
												" ",
												"Engine installs use ",
												inlineCode(h, "uv"),
												" ",
												"when present, pip otherwise.",
											),
										h.li
											.class(classes(baseStyles.element, styles.docsListItem))
											.children(
												h.strong
													.class(classes(baseStyles.element, styles.docsStrong))
													.children("Git."),
											),
										h.li
											.class(classes(baseStyles.element, styles.docsListItem))
											.children(
												h.strong
													.class(classes(baseStyles.element, styles.docsStrong))
													.children("NVIDIA driver + ", noBrand(h, "CUDA")),
												" ",
												"for vLLM/SGLang on Linux. Apple Silicon uses the ",
												noBrand(h, "MLX"),
												" ",
												"backend.",
											),
									]),
							),
						h.section
							.class(classes(baseStyles.element, styles.docsSection))
							.id("quick-start")
							.children(
								sectionHeading(h, "Quick Start"),
								h.p
									.class(classes(baseStyles.element, baseStyles.paragraph, styles.docsSectionLead))
									.children(
										"Run the preflight check first. It verifies toolchain, ports, directories, and network:",
									),
								docsCode(h, "npm run doctor"),
								h.p
									.class(classes(baseStyles.element, baseStyles.paragraph))
									.children(
										"Start the controller (listens on ",
										inlineCode(h, "127.0.0.1:8080"),
										"; data dir and SQLite are created automatically, model weights live in ",
										inlineCode(h, "LOCAL_STUDIO_MODELS_DIR"),
										", default ",
										inlineCode(h, "/models"),
										"):",
									),
								docsCode(h, "cd controller && bun install && bun src/main.ts"),
								h.p
									.class(classes(baseStyles.element, baseStyles.paragraph))
									.children(
										"Start the frontend in a second terminal, then open ",
										inlineCode(h, "http://localhost:3000/setup"),
										":",
									),
								docsCode(h, "cd frontend && npm ci && npm run dev"),
								h.p
									.class(classes(baseStyles.element, baseStyles.paragraph, styles.docsNotice))
									.children(
										inlineCode(h, "npm ci"),
										" ",
										"runs a postinstall patch against ",
										inlineCode(h, "@earendil-works/pi-ai"),
										". If that step prints a warning, agent streaming may misrender. Re-run ",
										inlineCode(h, "npm ci"),
										" ",
										"to fix it.",
									),
							),
						h.section
							.class(classes(baseStyles.element, styles.docsSection))
							.id("setup-wizard")
							.children(
								sectionHeading(h, "Setup Wizard"),
								h.p
									.class(classes(baseStyles.element, baseStyles.paragraph, styles.docsSectionLead))
									.children(
										"The first-run ",
										inlineCode(h, "/setup"),
										" ",
										"wizard walks through choosing a models directory, installing an engine, downloading a model, launching it, and benchmarking. Engine installs (vLLM/SGLang/MLX) land in ",
										inlineCode(h, "<data dir>/runtime/venvs/<backend>-latest"),
										".",
									),
							),
						h.section
							.class(classes(baseStyles.element, styles.docsSection))
							.id("runtime-backends")
							.children(
								sectionHeading(h, "Runtime Backends"),
								h.p
									.class(classes(baseStyles.element, baseStyles.paragraph, styles.docsSectionLead))
									.children(
										"Recipes launch through the controller runtime layer. Wired backend families:",
									),
								h.ul
									.class(
										classes(
											baseStyles.list,
											baseStyles.element,
											styles.marginTop16,
											styles.docsList,
										),
									)
									.children([
										h.li
											.class(classes(baseStyles.element, styles.docsListItem))
											.children(
												h.strong
													.class(classes(baseStyles.element, styles.docsStrong))
													.children(noBrand(h, "vLLM")),
												" ",
												"- CUDA throughput serving through configured, discovered, system, Docker, or bundled targets.",
											),
										h.li
											.class(classes(baseStyles.element, styles.docsListItem))
											.children(
												h.strong
													.class(classes(baseStyles.element, styles.docsStrong))
													.children(noBrand(h, "SGLang")),
												" ",
												"- Structured and multi-turn serving through discovered or configured Python targets.",
											),
										h.li
											.class(classes(baseStyles.element, styles.docsListItem))
											.children(
												h.strong
													.class(classes(baseStyles.element, styles.docsStrong))
													.children(noBrand(h, "llama.cpp")),
												" ",
												"- GGUF models through the llama-server binary. Great for CPU and modest hardware.",
											),
										h.li
											.class(classes(baseStyles.element, styles.docsListItem))
											.children(
												h.strong
													.class(classes(baseStyles.element, styles.docsStrong))
													.children(noBrand(h, "MLX")),
												" ",
												"- Apple Silicon serving through mlx_lm.server. The default path on Mac.",
											),
									]),
								h.p
									.class(classes(baseStyles.element, baseStyles.paragraph))
									.children(
										"Runtime target discovery is surfaced in Settings; selections persist in the controller data directory.",
									),
							),
						h.section
							.class(classes(baseStyles.element, styles.docsSection))
							.id("agent-runtime")
							.children(
								sectionHeading(h, "Agent Runtime"),
								h.p
									.class(classes(baseStyles.element, baseStyles.paragraph, styles.docsSectionLead))
									.children(
										"The agent surface lives at ",
										inlineCode(h, "/agent"),
										" ",
										"in the frontend. It uses ",
										inlineCode(h, "@earendil-works/pi-coding-agent"),
										" ",
										"through the frontend runtime rather than shelling out to a separate agent process. Agent skills and extensions are loaded by the frontend runtime and surfaced in the session UI.",
									),
								h.p
									.class(classes(baseStyles.element, baseStyles.paragraph, styles.marginTop16))
									.children(
										"Agent file operations are local-only, stored under ",
										inlineCode(h, "data/agentfs"),
										".",
									),
							),
						h.section
							.class(classes(baseStyles.element, styles.docsSection))
							.id("remote-lan")
							.children(
								sectionHeading(h, "Remote / LAN Deployment"),
								h.p
									.class(classes(baseStyles.element, baseStyles.paragraph, styles.docsSectionLead))
									.children(
										"The controller binds ",
										inlineCode(h, "127.0.0.1"),
										" ",
										"by default. Binding a non-loopback host (e.g. ",
										inlineCode(h, "LOCAL_STUDIO_HOST=0.0.0.0"),
										") requires ",
										inlineCode(h, "LOCAL_STUDIO_API_KEY"),
										". Startup throws without it. On a trusted LAN you may instead set ",
										inlineCode(h, "LOCAL_STUDIO_ALLOW_UNAUTHENTICATED=true"),
										" ",
										"to opt out of authentication.",
									),
								h.p
									.class(classes(baseStyles.element, baseStyles.paragraph, styles.marginTop16))
									.children(
										"Point the frontend at a remote controller with ",
										inlineCode(h, "BACKEND_URL"),
										" ",
										"or ",
										inlineCode(h, "NEXT_PUBLIC_API_URL"),
										" ",
										"(default ",
										inlineCode(h, "http://localhost:8080"),
										"). Configure ",
										inlineCode(h, ".env.local"),
										" ",
										"first:",
									),
								docsCode(
									h,
									"REMOTE_HOST=192.168.x.x REMOTE_USER=username REMOTE_PATH=/home/user/project\n# Optional: REMOTE_SSH_KEY (defaults to ~/.ssh/id_ed25519)",
								),
								docsCode(
									h,
									"./scripts/deploy-remote.sh controller # sync + build + restart controller\n./scripts/deploy-remote.sh frontend # sync + build + restart frontend\n./scripts/deploy-remote.sh status # inspect remote processes",
								),
								h.p
									.class(classes(baseStyles.element, baseStyles.paragraph))
									.children(
										"Local daemon helper: ",
										inlineCode(h, "./scripts/daemon.sh {start|stop|status}"),
										".",
									),
							),
						h.section
							.class(classes(baseStyles.element, styles.docsSection))
							.id("validation")
							.children(
								sectionHeading(h, "Validation"),
								h.p
									.class(classes(baseStyles.element, baseStyles.paragraph, styles.docsSectionLead))
									.children("After setup, confirm the stack is healthy:"),
								h.ul
									.class(
										classes(
											baseStyles.list,
											baseStyles.element,
											styles.marginTop16,
											styles.docsList,
										),
									)
									.children([
										h.li
											.class(classes(baseStyles.element, styles.docsListItem))
											.children("Settings switches controllers and the runtime state updates."),
										h.li
											.class(classes(baseStyles.element, styles.docsListItem))
											.children("System shows installed engines and the active service topology."),
										h.li
											.class(classes(baseStyles.element, styles.docsListItem))
											.children("A model launches through a recipe and /status reflects it."),
										h.li
											.class(classes(baseStyles.element, styles.docsListItem))
											.children("/v1/chat/completions works locally and through a provider route."),
										h.li
											.class(classes(baseStyles.element, styles.docsListItem))
											.children(
												"/agent completes a turn using the selected model and local tools.",
											),
									]),
								docsCode(
									h,
									"npm run check # contracts + structure + frontend quality + controller typecheck\nnpm run test:integration # controller integration + frontend regression",
								),
							),
					],
				}),
			],
		}),
});
