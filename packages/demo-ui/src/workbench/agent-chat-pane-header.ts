import { Component, Mount, UiSchema } from "@effect/ui";
import { Html } from "@effect/ui/html";
import { Effect, Schema } from "effect";
import { demoStyles } from "../styles/demo-root.styles.ts";
import { Menu, PanelRightFilled, PanelRightHollow } from "../ui/icon-registry.ts";
import { classes } from "../ui/sx.ts";
import { styles } from "./agent-chat-pane-header.styles.ts";

export const AgentChatPaneHeaderMessage = UiSchema.TaggedEnum({
	ClickedTitle: {},
	ClickedPanelToggle: {},
	UpdatedDraft: { value: Schema.String },
	CompletedRename: {},
	CancelledRename: {},
});

export const AgentChatPaneHeaderEvents = UiSchema.TaggedEnum({
	RequestedRename: { title: Schema.String },
	RequestedTogglePanel: {},
});

// The rename input mounts only while renaming; select its text like the old
// onFocus handler did.
const SelectSessionTitle = Mount.make("SelectSessionTitle", {}, (node: HTMLInputElement) =>
	Effect.sync(() => node.select()).pipe(Effect.as(Component.noop)),
);

export const AgentChatPaneHeader = Html.component({
	name: "AgentChatPaneHeader",
	props: Schema.Struct({
		title: Schema.String,
		rightPanelOpen: Schema.Boolean,
	}),
	model: Schema.Struct({
		renaming: Schema.Boolean,
		draftTitle: Schema.String,
	}),
	message: AgentChatPaneHeaderMessage,
	events: AgentChatPaneHeaderEvents,
}).make({
	init: () => ({ renaming: false, draftTitle: "" }),
	update: {
		ClickedPanelToggle: ($) => $.emit(AgentChatPaneHeaderEvents.RequestedTogglePanel()),
		ClickedTitle: ($) => $.evolve({ renaming: true, draftTitle: $.props.title }),
		UpdatedDraft: ($, { value }) => $.evolve({ draftTitle: value }),
		CompletedRename: ($) => {
			const trimmed = $.model.draftTitle.trim();
			return trimmed === ""
				? $.evolve({ renaming: false })
				: $.evolve({ renaming: false }).emit(
						AgentChatPaneHeaderEvents.RequestedRename({ title: trimmed }),
					);
		},
		CancelledRename: ($) => $.evolve({ renaming: false, draftTitle: $.props.title }),
	},
	view: (h, model) => {
		const RightPanelIcon = h.props.rightPanelOpen ? PanelRightFilled : PanelRightHollow;
		return h.div.class(classes(demoStyles.reset, styles.div24)).children(
			h.div.class(classes(demoStyles.reset, styles.div25)).children(
				h.button
					.class(classes(demoStyles.reset, demoStyles.controlReset, styles.button28))
					.attrs({
						type: "button",
						"aria-label": "Open navigation menu",
					})
					.children(
						Menu(h, {
							className: classes(demoStyles.reset, styles.menu31, styles.iconScale),
						}),
					),
				model.renaming
					? h.input
							.class(classes(demoStyles.reset, demoStyles.controlReset, styles.element47))
							.onMount(SelectSessionTitle())
							.attrs({
								autofocus: "",
								name: "session-title",
								autocomplete: "off",
								"aria-label": "Rename session",
							})
							.value(model.draftTitle)
							.on("input", ({ value }) => AgentChatPaneHeaderMessage.UpdatedDraft({ value }))
							.on("blur", AgentChatPaneHeaderMessage.CompletedRename())
							.on("keydown", ({ key }) =>
								key === "Enter"
									? AgentChatPaneHeaderMessage.CompletedRename()
									: key === "Escape"
										? AgentChatPaneHeaderMessage.CancelledRename()
										: undefined,
							)
					: h.button
							.class(classes(demoStyles.reset, demoStyles.controlReset, styles.element57))
							.attrs({
								type: "button",
								title: h.props.title,
								"aria-label": `Rename session: ${h.props.title}`,
							})
							.on("click", AgentChatPaneHeaderMessage.ClickedTitle())
							.children(h.props.title),
			),
			h.button
				.class(
					classes(
						demoStyles.reset,
						demoStyles.controlReset,
						styles.panelToggle,
						h.props.rightPanelOpen ? styles.panelToggleOpen : styles.panelToggleClosed,
					),
				)
				.attrs({
					type: "button",
					"aria-pressed": String(h.props.rightPanelOpen),
					title: h.props.rightPanelOpen ? "Hide right sidebar" : "Show right sidebar",
					"aria-label": h.props.rightPanelOpen ? "Hide right sidebar" : "Show right sidebar",
				})
				.on("click", AgentChatPaneHeaderMessage.ClickedPanelToggle())
				.children(
					RightPanelIcon(h, {
						className: classes(demoStyles.reset, styles.rightpanelicon79, styles.iconScale),
					}),
				),
		);
	},
});
