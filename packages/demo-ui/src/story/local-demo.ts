import { Html } from "@effect/ui/html";
import { classes } from "../ui/sx.ts";
import { demoStyles } from "../styles/demo-root.styles.ts";
import { scene } from "./native-scenes.stylex.ts";
import { styles } from "./local-demo.styles.ts";
import { STORY_CROP } from "./demo-frame.ts";
import { DemoShell } from "./demo-shell.ts";

const Metric = <M>(h: Html.H<M>, options: { readonly label: string; readonly value: string }) =>
	h.div
		.class(classes(demoStyles.reset, styles.metric))
		.children(
			h.div.class(classes(demoStyles.reset, styles.metricLabel)).children(options.label),
			h.div.class(classes(demoStyles.reset, styles.metricValue)).children(options.value),
		);

/** 24 hours of decode activity, tallied like the native chart. */
const bars = [
	4, 9, 14, 11, 18, 22, 16, 9, 5, 12, 20, 26, 21, 15, 8, 17, 24, 19, 12, 6, 13, 21, 27, 18,
];

export const LocalDemo = <M>(h: Html.H<M>) =>
	DemoShell(h, {
		props: { label: "Local fleet", scene: "local", crop: STORY_CROP },
		slots: {
			content: [
				h.div.class(classes(demoStyles.reset, scene.page)).children(
					h.h3.class(classes(demoStyles.reset, scene.title)).children("Settings → Local"),
					h.p
						.class(classes(demoStyles.reset, scene.subtitle))
						.children(
							"Per-machine dashboard through the controller: machines, loaded models, and the Local AI Registry.",
						),
					h.div
						.key("machine")
						.class(classes(demoStyles.reset, styles.machineCard))
						.children(
							h.div
								.class(classes(demoStyles.reset, styles.machineHead))
								.children(
									h.span
										.class(classes(demoStyles.reset, styles.machineName))
										.children("studio-m1-ultra"),
									h.span.class(classes(demoStyles.reset, styles.machineState)).children("Online"),
									h.span
										.class(classes(demoStyles.reset, styles.model))
										.children("Loaded: qwen3-32b-mlx · 4-bit"),
								),
							h.div
								.class(classes(demoStyles.reset, styles.metrics))
								.children(
									Metric(h, { label: "Decode", value: "84 tok/s" }),
									Metric(h, { label: "First token", value: "210 ms" }),
									Metric(h, { label: "In flight", value: "2" }),
									Metric(h, { label: "KV cache", value: "38%" }),
									Metric(h, { label: "Memory", value: "41 GB" }),
									Metric(h, { label: "Power", value: "34 W" }),
								),
							h.div.class(classes(demoStyles.reset, styles.chart)).children(
								bars.map((height) =>
									h.div
										.key(String(height))
										.class(classes(demoStyles.reset, styles.chartBar))
										.style({ height: `${(height / 27) * 100}%` }),
								),
							),
							h.div
								.class(classes(demoStyles.reset, styles.chartCaption))
								.children("24-hour decode activity · a year of daily tokens below the fold"),
							h.div
								.class(classes(demoStyles.reset))
								.style({ display: "flex", gap: "8px" })
								.children(
									h.span.class(classes(demoStyles.reset, scene.pill)).children("Switch model…"),
									h.span.class(classes(demoStyles.reset, scene.pill)).children("Stop model…"),
								),
						),
				),
			],
		},
	});
