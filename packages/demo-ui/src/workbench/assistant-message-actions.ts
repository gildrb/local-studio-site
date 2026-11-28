import { Command, UiSchema } from "@effect/ui";
import { Html } from "@effect/ui/html";
import { Effect, Schema } from "effect";
import { demoStyles } from "../styles/demo-root.styles.ts";
import { Copy } from "../ui/icon-registry.ts";
import { classes } from "../ui/sx.ts";
import { styles } from "./assistant-message-actions.styles.ts";

export const AssistantMessageActionsMessage = UiSchema.TaggedEnum({
	ClickedCopy: {},
	SucceededCopy: {},
	CompletedReset: {},
});

const CopyText = Command.make("CopyText", { args: { text: Schema.String } }, ({ text }) =>
	Effect.tryPromise({
		try: () => navigator.clipboard.writeText(text),
		catch: () => undefined,
	}).pipe(
		// Clipboard API denied: fall back to a temporary textarea.
		Effect.catchCause(() =>
			Effect.sync(() => {
				const textarea = document.createElement("textarea");
				textarea.value = text;
				document.body.append(textarea);
				textarea.select();
				document.execCommand("copy");
				textarea.remove();
			}),
		),
		Effect.as(AssistantMessageActionsMessage.SucceededCopy()),
	),
);

const WaitBeforeReset = Command.make("WaitBeforeReset", {}, () =>
	Effect.sleep("1500 millis").pipe(Effect.as(AssistantMessageActionsMessage.CompletedReset())),
);

export const AssistantMessageActions = Html.component({
	name: "AssistantMessageActions",
	props: Schema.Struct({ copyText: Schema.String }),
	model: Schema.Struct({ copied: Schema.Boolean }),
	message: AssistantMessageActionsMessage,
}).make({
	init: () => ({ copied: false }),
	update: {
		ClickedCopy: ($) =>
			$.model.copied || $.props.copyText.trim() === ""
				? $.model
				: $.run(CopyText.make({ text: $.props.copyText })),
		SucceededCopy: ($) => $.evolve({ copied: true }).run(WaitBeforeReset.make()),
		CompletedReset: ($) => $.evolve({ copied: false }),
	},
	view: (h, model) =>
		h.div.class(classes(demoStyles.reset, styles.div22)).children(
			h.button
				.class(classes(demoStyles.reset, demoStyles.controlReset, styles.element27))
				.attrs({
					type: "button",
					disabled: h.props.copyText.trim() === "" ? "" : undefined,
					"aria-label": model.copied ? "Copied" : "Copy response",
				})
				.on("click", AssistantMessageActionsMessage.ClickedCopy())
				.children(
					Copy(h, {
						strokeWidth: 1.5,
						className: classes(demoStyles.reset, styles.copy30, styles.iconScale),
					}),
				),
		),
});
