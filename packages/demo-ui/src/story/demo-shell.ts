import { Component, Mount, UiSchema } from "@effect/ui";
import { Html } from "@effect/ui/html";
import { Schema } from "effect";
import * as stylex from "@stylexjs/stylex";
import { BlockDemoTabs } from "../hooks/block-demo-tabs.ts";
import { TrackLightScheme } from "../hooks/track-media.ts";
import { demoStyles, lightTheme } from "../styles/demo-root.styles.ts";
import { DEMO_HEIGHT, resolveFrame, TrackDemoFrame } from "./demo-frame.ts";
import { classes } from "../ui/sx.ts";
import { styles } from "./demo-shell.styles.ts";

const SceneName = Schema.Literals(["control", "serve", "work", "automate", "configure"]);

const DemoCropSchema = Schema.Struct({
	fit: Schema.Number,
	mobileFit: Schema.optional(Schema.Number),
	shiftX: Schema.optional(Schema.Number),
	mobileShiftX: Schema.optional(Schema.Number),
	shiftY: Schema.optional(Schema.Number),
	mobileShiftY: Schema.optional(Schema.Number),
	cropH: Schema.optional(Schema.Number),
	mobileCropH: Schema.optional(Schema.Number),
});

export const DemoShellMessage = UiSchema.TaggedEnum({
	MeasuredFrame: { mobile: Schema.Boolean, width: Schema.Number },
	ChangedLightScheme: { light: Schema.Boolean },
});

export const DemoShell = Html.component({
	name: "DemoShell",
	model: Schema.Struct({
		mobile: Schema.Boolean,
		scale: Schema.Number,
		shiftX: Schema.Number,
		shiftY: Schema.Number,
		cropH: Schema.Number,
		lightScheme: Schema.Boolean,
	}),
	props: Schema.Struct({
		label: Schema.String,
		scene: SceneName,
		crop: DemoCropSchema,
	}),
	message: DemoShellMessage,
	slots: ["content"],
}).make({
	init: ($) => ({ ...resolveFrame(false, 1, $.props.crop), lightScheme: false }),
	update: {
		MeasuredFrame: ($, { mobile, width }) => $.evolve(resolveFrame(mobile, width, $.props.crop)),
		ChangedLightScheme: ($, { light }) => $.evolve({ lightScheme: light }),
	},
	view: (h, model) => {
		const { mobile, scale, shiftX, shiftY, cropH, lightScheme } = model;
		return h.section
			.onMount(
				TrackDemoFrame().pipe(
					Mount.map((frame) =>
						DemoShellMessage.MeasuredFrame({ mobile: frame.mobile, width: frame.width }),
					),
				),
			)
			.class(shellClasses(lightScheme, mobile))
			.attrs({
				"data-theme": lightScheme ? "zai-light" : "zai-dark",
				"data-scene": h.props.scene,
				"aria-label": h.props.label,
			})
			.children(
				h.div
					.onMount(BlockDemoTabs().pipe(Mount.map(() => Component.noop)))
					.class(
						classes(
							demoStyles.reset,
							styles.demoViewport,
							demoStyles.viewport,
							demoStyles.mobileViewport,
							demoStyles.viewportHeight(mobile ? cropH * scale : DEMO_HEIGHT * Math.min(scale, 1)),
						),
					)
					.children(
						h.div
							.onMount(
								TrackLightScheme().pipe(
									Mount.map((light) => DemoShellMessage.ChangedLightScheme({ light })),
								),
							)
							.class(
								classes(
									demoStyles.reset,
									styles.demoApp,
									demoStyles.app,
									demoStyles.storyAppTransform(scale, shiftX, shiftY),
								),
							)
							.children(
								h.div.class(classes(demoStyles.reset, styles.div42)).children(h.slots.content),
							),
					),
			);
	},
});

// StyleX themes don't fit `classes()`'s Sx type; the theme class joins separately.
function shellClasses(lightScheme: boolean, mobile: boolean): string {
	return [
		classes(demoStyles.reset, demoStyles.root),
		lightScheme ? (stylex.props(lightTheme).className ?? "") : "",
		lightScheme ? classes(demoStyles.lightScheme) : "",
		mobile ? classes(demoStyles.mobile) : "",
	]
		.filter((className) => className !== "")
		.join(" ");
}
