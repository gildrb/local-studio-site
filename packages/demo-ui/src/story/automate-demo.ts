import { UiSchema } from "@effect/ui";
import { Html } from "@effect/ui/html";
import { Schema } from "effect";
import { demoStyles } from "../styles/demo-root.styles.ts";
import { classes } from "../ui/sx.ts";
import { styles } from "./automate-demo.styles.ts";
import { Check, Clock, Pause, Play, Plus, Search } from "../ui/icon-registry.ts";
import { STORY_CROP } from "./demo-frame.ts";
import { DemoShell } from "./demo-shell.ts";

type AutomationFilter = "all" | "active" | "paused";
type DemoAutomation = {
	id: string;
	name: string;
	prompt: string;
	schedule: string;
	nextRun: string;
	status: Exclude<AutomationFilter, "all">;
};

const AUTOMATION_FILTERS: Array<{ id: AutomationFilter; label: string }> = [
	{ id: "all", label: "All" },
	{ id: "active", label: "Active" },
	{ id: "paused", label: "Paused" },
];

const AUTOMATIONS = [
	{
		id: "daily-brief",
		name: "Daily brief",
		prompt: "Review my recent work and summarize priorities, blockers, and next actions.",
		schedule: "Weekdays at 08:00",
		nextRun: "Tomorrow at 08:00",
		status: "active",
	},
	{
		id: "weekly-review",
		name: "Weekly review",
		prompt: "Review what I worked on this week and draft a concise status update.",
		schedule: "Fridays at 16:00",
		nextRun: "Friday at 16:00",
		status: "active",
	},
	{
		id: "follow-up-monitor",
		name: "Follow-up monitor",
		prompt: "Review recent activity and flag anything that needs my attention.",
		schedule: "Every hour",
		nextRun: "Paused",
		status: "paused",
	},
] satisfies readonly [DemoAutomation, ...DemoAutomation[]];

const DEFAULT_AUTOMATION = AUTOMATIONS[0];

const AutomationFilterSchema = Schema.Literals(["all", "active", "paused"]);

export const AutomateDemoMessage = UiSchema.TaggedEnum({
	UpdatedQuery: { query: Schema.String },
	ChangedFilter: { filter: AutomationFilterSchema },
	PickedAutomation: { id: Schema.String },
});

export const AutomateDemo = Html.component({
	name: "AutomateDemo",
	model: Schema.Struct({
		query: Schema.String,
		filter: AutomationFilterSchema,
		selectedId: Schema.String,
	}),
	props: Schema.Struct({}),
	message: AutomateDemoMessage,
}).make({
	init: () => ({ query: "", filter: "all", selectedId: DEFAULT_AUTOMATION.id }),
	update: {
		UpdatedQuery: ($, { query }) => $.evolve({ query }),
		ChangedFilter: ($, { filter }) => $.evolve({ filter }),
		PickedAutomation: ($, { id }) => $.evolve({ selectedId: id }),
	},
	view: (h, model) => {
		const selected =
			AUTOMATIONS.find((automation) => automation.id === model.selectedId) ?? DEFAULT_AUTOMATION;
		const needle = model.query.trim().toLowerCase();
		const visible = AUTOMATIONS.filter(
			(automation) =>
				(model.filter === "all" || automation.status === model.filter) &&
				(!needle || automation.name.toLowerCase().includes(needle)),
		);
		return DemoShell(h, {
			props: { label: "Automations", scene: "automate", crop: STORY_CROP },
			slots: {
				content: [
					h.div.class(classes(demoStyles.reset, styles.div71)).children(
						h.section.class(classes(demoStyles.reset, styles.section72)).children(
							h.header.class(classes(demoStyles.reset, styles.header73)).children(
								h.div
									.class(classes(demoStyles.reset, styles.div74))
									.children(
										h.h2.class(classes(demoStyles.reset, styles.h175)).children("Automations"),
										h.p.class(classes(demoStyles.reset, styles.p78)).children("3 scheduled tasks"),
									),
								h.button
									.class(classes(demoStyles.reset, demoStyles.controlReset, styles.button84))
									.attrs({ type: "button" })
									.children(
										Plus(h).class(classes(demoStyles.reset, styles.plus86, styles.iconScale)),
										" ",
										"New",
									),
							),
							h.div.class(classes(demoStyles.reset, styles.div90)).children(
								h.label.class(classes(demoStyles.reset, styles.label91)).children(
									h.span
										.class(classes(demoStyles.reset, styles.span92))
										.children("Search automations"),
									Search(h).class(classes(demoStyles.reset, styles.search93, styles.iconScale)),
									h.input
										.attrs({
											type: "search",
											name: "automation-search",
											autocomplete: "off",
											placeholder: "Search automations, e.g. health checks…",
										})
										.value(model.query)
										.class(classes(demoStyles.reset, demoStyles.controlReset, styles.element98))
										.on("input", ({ value }) => AutomateDemoMessage.UpdatedQuery({ query: value })),
								),
								h.div.class(classes(demoStyles.reset, styles.div101)).children(
									AUTOMATION_FILTERS.map((item) =>
										h.button
											.key(item.id)
											.attrs({
												type: "button",
												"aria-pressed": String(model.filter === item.id),
											})
											.class(
												classes(
													demoStyles.reset,
													demoStyles.controlReset,
													styles.filter,
													model.filter === item.id ? styles.filterActive : styles.filterIdle,
												),
											)
											.on("click", AutomateDemoMessage.ChangedFilter({ filter: item.id }))
											.children(item.label),
									),
								),
							),
							h.ul.class(classes(demoStyles.reset, styles.ul116)).children(
								visible.map((automation, index) => {
									const active = automation.id === selected.id;
									return h.li
										.key(automation.id)
										.class(
											classes(
												demoStyles.reset,
												index < visible.length - 1 && styles.automationDivider,
											),
										)
										.children(
											h.button
												.attrs({ type: "button" })
												.class(
													classes(
														demoStyles.reset,
														demoStyles.controlReset,
														styles.automationRow,
														active ? styles.automationActive : styles.automationIdle,
													),
												)
												.on("click", AutomateDemoMessage.PickedAutomation({ id: automation.id }))
												.children(
													h.span
														.class(classes(demoStyles.reset, styles.span126))
														.children(
															h.span.class(
																classes(
																	demoStyles.reset,
																	styles.statusDot,
																	automation.status === "active"
																		? styles.statusDotActive
																		: styles.statusDotIdle,
																),
															),
															h.span
																.class(classes(demoStyles.reset, styles.span130))
																.children(
																	h.span
																		.class(classes(demoStyles.reset, styles.span131))
																		.children(automation.name),
																	h.span
																		.class(classes(demoStyles.reset, styles.span134))
																		.children(
																			Clock(h).class(
																				classes(
																					demoStyles.reset,
																					styles.clock135,
																					styles.iconScale,
																				),
																			),
																			automation.schedule,
																		),
																	h.span
																		.class(classes(demoStyles.reset, styles.span138))
																		.children(
																			automation.status === "paused"
																				? "Paused"
																				: `Next run ${automation.nextRun}`,
																		),
																),
														),
												),
										);
								}),
							),
						),
						h.section.class(classes(demoStyles.reset, styles.section152)).children(
							h.header.class(classes(demoStyles.reset, styles.header153)).children(
								h.div
									.class(classes(demoStyles.reset, styles.div74))
									.children(
										h.h3.class(classes(demoStyles.reset, styles.h2155)).children(selected.name),
										h.p
											.class(classes(demoStyles.reset, styles.p78))
											.children(selected.status === "active" ? selected.schedule : "Paused"),
									),
								h.div.class(classes(demoStyles.reset, styles.div162)).children(
									h.button
										.class(classes(demoStyles.reset, demoStyles.controlReset, styles.button165))
										.attrs({ type: "button" })
										.children(
											Pause(h).class(classes(demoStyles.reset, styles.plus86, styles.iconScale)),
											" ",
											"Pause",
										),
									h.button
										.class(classes(demoStyles.reset, demoStyles.controlReset, styles.button171))
										.attrs({ type: "button" })
										.children(
											Play(h).class(classes(demoStyles.reset, styles.plus86, styles.iconScale)),
											" ",
											"Run Now",
										),
								),
							),
							h.div.class(classes(demoStyles.reset, styles.div178)).children(
								h.div.class(classes(demoStyles.reset, styles.div179)).children(
									h.label.class(classes(demoStyles.reset, styles.label180)).children(
										"Name",
										h.input
											.attrs({ readonly: "" })
											.value(selected.name)
											.class(classes(demoStyles.reset, demoStyles.controlReset, styles.input185)),
									),
									h.label.class(classes(demoStyles.reset, styles.label180)).children(
										"Task",
										h.textarea
											.attrs({ readonly: "", rows: "3" })
											.value(selected.prompt)
											.class(
												classes(demoStyles.reset, demoStyles.controlReset, styles.textarea194),
											),
										h.span
											.class(classes(demoStyles.reset, styles.span196))
											.children(
												"Local Studio sends this instruction to the selected model on every run.",
											),
									),
									h.section
										.class(classes(demoStyles.reset, styles.section201))
										.children(
											h.div
												.class(classes(demoStyles.reset, styles.div202))
												.children(
													Clock(h).class(
														classes(demoStyles.reset, styles.clock203, styles.iconScale),
													),
													h.div
														.class(classes(demoStyles.reset))
														.children(
															h.h4
																.class(classes(demoStyles.reset, styles.h3205))
																.children("Schedule"),
															h.p
																.class(classes(demoStyles.reset, styles.p78))
																.children(selected.schedule),
														),
												),
											h.div
												.class(classes(demoStyles.reset, styles.div213))
												.children(
													h.span.class(classes(demoStyles.reset, styles.span214)).children("Daily"),
													h.span.class(classes(demoStyles.reset, styles.span217)).children("08:00"),
													h.span
														.class(classes(demoStyles.reset, styles.span217))
														.children("Weekdays only"),
												),
										),
									h.div
										.class(classes(demoStyles.reset, styles.div225))
										.children(
											h.div
												.class(classes(demoStyles.reset))
												.children(
													h.p.class(classes(demoStyles.reset, styles.p227)).children("Model"),
													h.p.class(classes(demoStyles.reset, styles.p228)).children("Qwen3.8-27B"),
												),
											h.div
												.class(classes(demoStyles.reset))
												.children(
													h.p
														.class(classes(demoStyles.reset, styles.p227))
														.children("Working directory"),
													h.p
														.class(classes(demoStyles.reset, styles.p234))
														.children("~/Projects/local-studio"),
												),
										),
									h.section
										.class(classes(demoStyles.reset, styles.section239))
										.children(
											h.h4.class(classes(demoStyles.reset, styles.h3205)).children("Recent Runs"),
											h.div
												.class(classes(demoStyles.reset, styles.div243))
												.children(
													h.span
														.class(classes(demoStyles.reset, styles.div202))
														.children(
															Check(h).class(
																classes(demoStyles.reset, styles.check245, styles.iconScale),
															),
															h.span
																.class(classes(demoStyles.reset))
																.children(
																	h.strong
																		.class(classes(demoStyles.reset, styles.strong247))
																		.children("Completed"),
																	h.span
																		.class(classes(demoStyles.reset, styles.span248))
																		.children("Today at 08:00 · 42 seconds"),
																),
														),
													h.span
														.class(classes(demoStyles.reset, styles.span253))
														.children("8.4K tokens"),
												),
										),
								),
							),
						),
					),
				],
			},
		});
	},
});
