import { demoStyles } from "../styles/demo-root.styles.ts";
import { classes } from "../ui/sx.ts";
import { styles } from "./configure-demo.styles.ts";
import { Cpu, Monitor, Plus, Server, SquarePen } from "../ui/icon-registry.ts";
import { STORY_CROP } from "./demo-frame.ts";
import { DemoShell } from "./demo-shell.ts";
import type { Html } from "@effect/ui/html";

const MACHINES = [
	{
		name: "Mac Studio",
		description: "Apple silicon · studio.local",
		accelerator: "M3 Ultra · 64 GB unified memory",
		system: "256 GB RAM · 32 cores",
		status: "this machine",
	},
	{
		name: "Inference node",
		description: "Linux · gpu-node.local",
		accelerator: "2× NVIDIA RTX 4090 · 48 GB VRAM",
		system: "128 GB RAM · 24 cores",
		status: "worker",
	},
] as const;

export const ConfigureDemo = <M>(h: Html.H<M>) =>
	DemoShell(h, {
		props: { label: "Configure machines", scene: "configure", crop: STORY_CROP },
		slots: {
			content: [
				h.div.class(classes(demoStyles.reset, styles.div25)).children(
					h.header.class(classes(demoStyles.reset)).children(
						h.h3.class(classes(demoStyles.reset, styles.h327)).children("Configure"),
						h.nav
							.class(classes(demoStyles.reset, styles.nav29))
							.attr("aria-label", "Configure sections")
							.children(
								h.button
									.class(classes(demoStyles.reset, demoStyles.controlReset, styles.button35))
									.attrs({ type: "button", "aria-current": "page" })
									.children(
										Monitor(h).class(classes(demoStyles.reset, styles.monitor37, styles.iconScale)),
										" ",
										"Machines",
									),
								h.button
									.class(classes(demoStyles.reset, demoStyles.controlReset, styles.button41))
									.attrs({ type: "button" })
									.children(
										Server(h).class(classes(demoStyles.reset, styles.monitor37, styles.iconScale)),
										" ",
										"Server",
									),
							),
					),
					h.section.class(classes(demoStyles.reset, styles.section48)).children(
						h.header.class(classes(demoStyles.reset, styles.header49)).children(
							h.div
								.class(classes(demoStyles.reset))
								.children(
									h.h4.class(classes(demoStyles.reset, styles.h451)).children("Your Machines"),
									h.p
										.class(classes(demoStyles.reset, styles.p54))
										.children(
											"Hardware available to this controller for local and distributed serves.",
										),
								),
							h.div.class(classes(demoStyles.reset, styles.div59)).children(
								h.span
									.class(classes(demoStyles.reset, styles.span60))
									.children("2 machines · 112 GB GPU"),
								h.button
									.class(classes(demoStyles.reset, demoStyles.controlReset, styles.button65))
									.attrs({ type: "button" })
									.children(
										Plus(h).class(classes(demoStyles.reset, styles.plus67, styles.iconScale)),
										" ",
										"Add",
									),
							),
						),
						h.div.class(classes(demoStyles.reset, styles.div72)).children(
							MACHINES.map((machine, index) =>
								h.button
									.key(machine.name)
									.class(
										classes(
											demoStyles.reset,
											demoStyles.controlReset,
											styles.button77,
											index < MACHINES.length - 1 && styles.rowDivider,
										),
									)
									.attrs({ type: "button" })
									.children(
										h.span
											.class(classes(demoStyles.reset, styles.span79))
											.children(
												h.span
													.class(classes(demoStyles.reset, styles.span80))
													.children(
														index === 0
															? Monitor(h).class(
																	classes(demoStyles.reset, styles.monitor82, styles.iconScale),
																)
															: Server(h).class(
																	classes(demoStyles.reset, styles.monitor82, styles.iconScale),
																),
													),
												h.span
													.class(classes(demoStyles.reset, styles.span87))
													.children(
														h.strong
															.class(classes(demoStyles.reset, styles.strong88))
															.children(machine.name),
														h.span
															.class(classes(demoStyles.reset, styles.span91))
															.children(machine.description),
													),
											),
										h.span
											.class(classes(demoStyles.reset, styles.span87))
											.children(
												h.strong
													.class(classes(demoStyles.reset, styles.strong97))
													.children(machine.accelerator),
												h.span
													.class(classes(demoStyles.reset, styles.span100))
													.children(machine.system),
											),
										h.span
											.class(classes(demoStyles.reset, styles.div59))
											.children(
												h.span
													.class(
														classes(
															demoStyles.reset,
															styles.statusBadge,
															index === 0 ? styles.statusActive : styles.statusIdle,
														),
													)
													.children(machine.status),
												SquarePen(h).class(
													classes(demoStyles.reset, styles.squarepen110, styles.iconScale),
												),
											),
									),
							),
						),
					),
					h.section
						.class(classes(demoStyles.reset, styles.section117))
						.children(
							h.header
								.class(classes(demoStyles.reset, styles.header118))
								.children(
									h.div
										.class(classes(demoStyles.reset))
										.children(
											h.h4
												.class(classes(demoStyles.reset, styles.h451))
												.children("Distributed Serve Pool"),
											h.p
												.class(classes(demoStyles.reset, styles.p54))
												.children(
													"Both machines can cooperate on models that exceed a single node.",
												),
										),
									h.span.class(classes(demoStyles.reset, styles.span60)).children("Ready"),
								),
							h.div
								.class(classes(demoStyles.reset, styles.div131))
								.children(
									h.div
										.class(classes(demoStyles.reset, styles.div132))
										.children(
											h.span
												.class(classes(demoStyles.reset, styles.span133))
												.children(
													Cpu(h).class(classes(demoStyles.reset, styles.plus67, styles.iconScale)),
													" ",
													"Capacity",
												),
											h.strong
												.class(classes(demoStyles.reset, styles.strong136))
												.children("112 GB"),
										),
									h.div
										.class(classes(demoStyles.reset, styles.div132, styles.columnDivider))
										.children(
											h.span
												.class(classes(demoStyles.reset, styles.span141))
												.children("Controller"),
											h.strong
												.class(classes(demoStyles.reset, styles.strong144))
												.children("studio.local:49300"),
										),
									h.div
										.class(classes(demoStyles.reset, styles.div132, styles.columnDivider))
										.children(
											h.span.class(classes(demoStyles.reset, styles.span141)).children("Placement"),
											h.strong
												.class(classes(demoStyles.reset, styles.strong152))
												.children("Automatic"),
										),
								),
						),
				),
			],
		},
	});
