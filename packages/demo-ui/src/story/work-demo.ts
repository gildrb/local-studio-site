import { demoStyles } from "../styles/demo-root.styles.ts";
import { classes } from "../ui/sx.ts";
import { STORY_CROP } from "./demo-frame.ts";
import { DemoShell } from "./demo-shell.ts";
import { styles } from "./work-demo.styles.ts";
import { ChevronDown } from "../ui/icon-registry.ts";
import type { Html } from "@effect/ui/html";

const PRIMARY_METRICS = [
	["Decode", "41.8", "tok/s", "session max 46.2"],
	["TTFT", "94", "ms", "p95 128"],
	["Prefill", "286", "t/s", "session max 312"],
	["Requests", "2", "live", "peak 7"],
	["VRAM", "18.6", "GB", "of 64 GB"],
	["Power", "124", "W", "peak 136"],
] as const;
const SECONDARY_METRICS = [
	["KV cache", "8.4", "GB", "peak 10.1"],
	["Queue", "0", "waiting", "nothing waiting"],
	["Uptime", "6h 42m", "", "current serve"],
	["Tokens", "1.28M", "", "lifetime"],
	["Served", "2.3K", "", "since first launch"],
	["Energy", "0.84", "kWh", "current serve"],
] as const;

export const WorkDemo = <M>(h: Html.H<M>) =>
	DemoShell(h, {
		props: { label: "Local Studio status", scene: "work", crop: STORY_CROP },
		slots: {
			content: [
				h.div.class(classes(demoStyles.reset, styles.div24)).children(
					h.header.class(classes(demoStyles.reset, styles.header25)).children(
						h.div
							.class(classes(demoStyles.reset, styles.div26))
							.children(
								h.div
									.class(classes(demoStyles.reset, styles.div27))
									.children(
										h.span.class(classes(demoStyles.reset, styles.span28)),
										h.span.class(classes(demoStyles.reset, styles.span29)).children("Ready"),
									),
								h.h3.class(classes(demoStyles.reset, styles.h331)).children("Qwen3.8-27B · MLX"),
							),
						h.div.class(classes(demoStyles.reset, styles.div35)).children(
							h.button
								.class(classes(demoStyles.reset, demoStyles.controlReset, styles.button38))
								.attrs({ type: "button" })
								.children(
									"Models",
									ChevronDown(h).class(classes(demoStyles.reset, styles.modelChevron)),
								),
							h.button
								.class(classes(demoStyles.reset, demoStyles.controlReset, styles.button38))
								.attrs({ type: "button" })
								.children("Logs"),
							h.button
								.class(classes(demoStyles.reset, demoStyles.controlReset, styles.button38))
								.attrs({ type: "button" })
								.children("Bench"),
						),
					),
					h.div
						.class(classes(demoStyles.reset, styles.div53))
						.children(
							h.dl
								.class(classes(demoStyles.reset, styles.dl54))
								.children(
									PRIMARY_METRICS.map(([label, value, unit, detail]) =>
										StatusMetric(h, { label, value, unit, detail }).key(label),
									),
								),
							h.dl
								.class(classes(demoStyles.reset, styles.dl65))
								.children(
									SECONDARY_METRICS.map(([label, value, unit, detail]) =>
										StatusMetric(h, { label, value, unit, detail, quiet: true }).key(label),
									),
								),
						),
					h.div.class(classes(demoStyles.reset, styles.div78)).children(
						TrendPanel(h, {
							label: "Throughput",
							unit: "tok/s",
							values: "prefill 286   decode 41.8",
							points: "2,29 13,25 24,27 35,17 46,20 57,11 68,14 79,6 90,10 100,4",
						}),
						TrendPanel(h, {
							label: "TTFT",
							unit: "ms",
							values: "p50 94",
							points: "2,8 13,14 24,11 35,19 46,13 57,21 68,17 79,24 90,18 100,20",
						}),
						TrendPanel(h, {
							label: "Requests",
							unit: "live",
							values: "running 2",
							points: "2,28 13,28 24,19 35,19 46,9 57,19 68,19 79,10 90,19 100,19",
						}),
					),
					h.section
						.class(classes(demoStyles.reset, styles.section83))
						.children(
							h.div
								.class(classes(demoStyles.reset, styles.div84))
								.children(
									h.span
										.class(classes(demoStyles.reset, styles.span85))
										.children(
											"GPUs ",
											h.span.class(classes(demoStyles.reset, styles.span852)).children("2"),
										),
									h.span
										.class(classes(demoStyles.reset, styles.span86))
										.children(h.span.class(classes(demoStyles.reset, styles.span862))),
									h.span.class(classes(demoStyles.reset, styles.span87)).children("48 / 64 GB"),
									h.span
										.class(classes(demoStyles.reset, styles.span88))
										.children("util 72% · temp 61° · pwr 124 W"),
								),
						),
					h.section
						.class(classes(demoStyles.reset, styles.section91))
						.children(
							h.div
								.class(classes(demoStyles.reset, styles.div92))
								.children(
									h.h4.class(classes(demoStyles.reset, styles.h493)).children("Controller Logs"),
									h.div
										.class(classes(demoStyles.reset, styles.div96))
										.children(
											h.span.class(classes(demoStyles.reset, styles.span97)).children("Filter"),
											h.span.class(classes(demoStyles.reset)).children("24 lines"),
											h.span.class(classes(demoStyles.reset, styles.span99)).children("Open"),
										),
								),
							h.div
								.class(classes(demoStyles.reset, styles.div102))
								.children(
									logLine(h, "08:42:16", " model ready on 2 GPUs"),
									logLine(h, "08:42:21", " POST /v1/chat/completions 200 · 94 ms TTFT"),
									logLine(h, "08:42:24", " 1,486 tokens · 41.8 tok/s"),
								),
						),
				),
			],
		},
	});

const logLine = <M>(h: Html.H<M>, time: string, rest: string) =>
	h.p
		.class(classes(demoStyles.reset))
		.children(h.span.class(classes(demoStyles.reset, styles.span103)).children(time), rest);

const StatusMetric = <M>(
	h: Html.H<M>,
	props: {
		readonly label: string;
		readonly value: string;
		readonly unit: string;
		readonly detail: string;
		readonly quiet?: boolean;
	},
) =>
	h.div
		.class(classes(demoStyles.reset, styles.div127))
		.children(
			h.dt.class(classes(demoStyles.reset, styles.dt128)).children(props.label),
			h.dd
				.class(
					classes(
						demoStyles.reset,
						styles.metric,
						props.quiet === true ? styles.metricQuiet : styles.metricLoud,
					),
				)
				.children(
					h.span.class(classes(demoStyles.reset)).children(props.value),
					props.unit === ""
						? []
						: h.span.class(classes(demoStyles.reset, styles.span136)).children(props.unit),
				),
			props.detail === ""
				? []
				: h.dd.class(classes(demoStyles.reset, styles.dd142)).children(props.detail),
		);

const TrendPanel = <M>(
	h: Html.H<M>,
	props: {
		readonly label: string;
		readonly unit: string;
		readonly values: string;
		readonly points: string;
	},
) =>
	h.section.class(classes(demoStyles.reset, styles.section152)).children(
		h.div
			.class(classes(demoStyles.reset, styles.div153))
			.children(
				h.span
					.class(classes(demoStyles.reset, styles.h493))
					.children(
						`${props.label} `,
						h.span.class(classes(demoStyles.reset, styles.span154)).children(props.unit),
					),
				h.span.class(classes(demoStyles.reset, styles.span155)).children(props.values),
			),
		h.div.class(classes(demoStyles.reset, styles.div157)).children(
			h.span.class(classes(demoStyles.reset, styles.span158)),
			h.span.class(classes(demoStyles.reset, styles.span158)),
			h.span.class(classes(demoStyles.reset, styles.span158)),
			h.svg
				.attr("aria-hidden", "true")
				.attrs({ viewBox: "0 0 100 36", preserveAspectRatio: "none" })
				.class(classes(demoStyles.reset, styles.svg159))
				.children(
					h.polyline.attrs({
						points: props.points,
						fill: "none",
						stroke: "currentColor",
						"stroke-width": "1.5",
						"vector-effect": "non-scaling-stroke",
					}),
				),
		),
		h.p.class(classes(demoStyles.reset, styles.p161)).children("last 5 minutes"),
	);
