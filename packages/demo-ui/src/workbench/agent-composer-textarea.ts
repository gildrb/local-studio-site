import { UiSchema } from "@effect/ui";
import { Html } from "@effect/ui/html";
import { Schema } from "effect";
import { demoStyles } from "../styles/demo-root.styles.ts";
import { classes } from "../ui/sx.ts";
import { styles } from "./agent-composer-textarea.styles.ts";

export const AgentComposerTextAreaEvents = UiSchema.TaggedEnum({
	UpdatedComposer: { value: Schema.String },
	PressedEnter: {},
});

export const AgentComposerTextAreaMessage = UiSchema.TaggedEnum({
	UpdatedComposer: { value: Schema.String },
	PressedEnter: {},
});

/** Names the composer textarea once rendered; focus it with HtmlCommand.focus. */
export const ComposerInput = Html.ref("hero-demo-composer", "textarea");

export const AgentComposerTextArea = Html.component({
	name: "AgentComposerTextArea",
	props: Schema.Struct({
		value: Schema.String,
		placeholder: Schema.optional(Schema.String),
	}),
	model: Schema.Null,
	message: AgentComposerTextAreaMessage,
	events: AgentComposerTextAreaEvents,
}).make({
	init: () => null,
	update: {
		UpdatedComposer: ($, { value }) =>
			$.emit(AgentComposerTextAreaMessage.UpdatedComposer({ value })),
		PressedEnter: ($) => $.emit(AgentComposerTextAreaMessage.PressedEnter()),
	},
	view: (h) =>
		h.textarea
			.ref(ComposerInput)
			.class(classes(demoStyles.reset, demoStyles.controlReset, styles.element37))
			.attrs({
				id: "hero-demo-composer",
				name: "message",
				rows: "1",
				autocomplete: "off",
				placeholder: h.props.placeholder ?? "Ask for follow-up changes",
			})
			.value(h.props.value)
			.on("input", ({ value }) => AgentComposerTextAreaMessage.UpdatedComposer({ value }))
			.on(
				"keydown",
				({ key, shift }) =>
					key === "Enter" && !shift ? AgentComposerTextAreaMessage.PressedEnter() : undefined,
				{ preventDefault: true },
			),
});
