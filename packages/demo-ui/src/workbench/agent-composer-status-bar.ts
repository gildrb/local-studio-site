import { UiSchema } from "@effect/ui";
import { Schema } from "effect";
import { Html } from "@effect/ui/html";
import { demoStyles } from "../styles/demo-root.styles.ts";
import { GitBranchIcon } from "../ui/icons.ts";
import { classes } from "../ui/sx.ts";
import { styles } from "./agent-composer-status-bar.styles.ts";

export const AgentComposerStatusBarEvents = UiSchema.TaggedEnum({
	RequestedOpenStatus: {},
	RequestedOpenDiff: {},
});

export const AgentComposerStatusBarMessage = UiSchema.TaggedEnum({
	ClickedOpenStatus: {},
	ClickedOpenDiff: {},
});

const numberFormatter = new Intl.NumberFormat("en-US");

const GitSummary = Schema.Struct({
	isRepo: Schema.Boolean,
	additions: Schema.Number,
	deletions: Schema.Number,
	statusCount: Schema.Number,
});

export const AgentComposerStatusBar = Html.component({
	name: "AgentComposerStatusBar",
	props: Schema.Struct({
		cwd: Schema.String,
		gitBranch: Schema.optional(Schema.String),
		gitSummary: Schema.optional(GitSummary),
		currentContextTokens: Schema.Number,
		contextWindow: Schema.Number,
	}),
	model: Schema.Null,
	message: AgentComposerStatusBarMessage,
	events: AgentComposerStatusBarEvents,
}).make({
	init: () => null,
	update: {
		ClickedOpenStatus: ($) => $.emit(AgentComposerStatusBarEvents.RequestedOpenStatus()),
		ClickedOpenDiff: ($) => $.emit(AgentComposerStatusBarEvents.RequestedOpenDiff()),
	},
	view: (h) => {
		const home = h.props.cwd.match(/^\/Users\/[^/]+(\/.*)?$/);
		const displayCwd = home ? `~${home[1] ?? ""}` : h.props.cwd;
		return h.div.class(classes(demoStyles.reset, styles.div28)).children(
			h.div.class(classes(demoStyles.reset, styles.div29)).children(
				h.span
					.class(classes(demoStyles.reset, styles.span30))
					.attrs({ title: h.props.cwd })
					.children(displayCwd),
				h.props.gitBranch === undefined
					? []
					: h.span.class(classes(demoStyles.reset, styles.span34)).children(
							GitBranchIcon(h, {
								className: classes(demoStyles.reset, styles.gitbranchicon35, styles.iconScale),
							}),
							h.span.class(classes(demoStyles.reset, styles.span36)).children(h.props.gitBranch),
						),
				h.props.gitSummary?.isRepo
					? h.button
							.class(classes(demoStyles.reset, demoStyles.controlReset, styles.button43))
							.attrs({ type: "button", title: "View changes" })
							.on("click", AgentComposerStatusBarMessage.ClickedOpenDiff())
							.children(
								h.span
									.class(classes(demoStyles.reset, styles.span46))
									.children(`+${numberFormatter.format(h.props.gitSummary.additions)}`),
								h.span
									.class(classes(demoStyles.reset, styles.span47))
									.children(`-${numberFormatter.format(h.props.gitSummary.deletions)}`),
							)
					: [],
			),
			h.button
				.class(classes(demoStyles.reset, demoStyles.controlReset, styles.button54))
				.attrs({ type: "button", title: "Open status" })
				.on("click", AgentComposerStatusBarMessage.ClickedOpenStatus())
				.children(
					h.span
						.class(classes(demoStyles.reset, styles.span57))
						.children(
							`${numberFormatter.format(h.props.currentContextTokens)}/${numberFormatter.format(h.props.contextWindow)}`,
						),
				),
		);
	},
});
