import { UiSchema } from "@effect/ui";
import { Html } from "@effect/ui/html";
import { Schema } from "effect";
import { baseStyles, type PublicStyle } from "../styles/base-styles.ts";
import * as stylex from "@stylexjs/stylex";
import { colors, constants, lengths, times } from "../styles/public-tokens.stylex.ts";
import { classes } from "../ui/sx.ts";
import { CopyButton } from "./CopyButton.ts";

interface PromptBlockProps {
	label: string;
	sx?: PublicStyle;
	text: string;
}

const styles = stylex.create({
	root: {
		position: "relative",
		minWidth: 0,
		overflow: "visible",
		borderWidth: "1px",
		borderStyle: "solid",
		borderColor: colors.borderStrong,
		borderRadius: lengths.radiusPanel,
		boxShadow: `inset 0 1px 0 ${colors.borderSoft}`,
	},
	collapsedRoot: {
		"::after": {
			content: '""',
			position: "absolute",
			zIndex: 0,
			right: "2px",
			bottom: "2px",
			left: "2px",
			height: "160px",
			borderBottomRightRadius: `calc(${lengths.radiusPanel} - 2px)`,
			borderBottomLeftRadius: `calc(${lengths.radiusPanel} - 2px)`,
			pointerEvents: "none",
			backgroundImage: `linear-gradient(to bottom, transparent, ${colors.background} 88%)`,
		},
	},
	pre: {
		width: "100%",
		maxWidth: "100%",
		minWidth: 0,
		overflow: "hidden",
		margin: 0,
		padding: {
			default: "32px 80px 32px 32px",
			"@media (max-width: 620px)": "20px 48px 20px 20px",
		},
		color: colors.fine,
		fontFamily: constants.fontMono,
		fontSize: "16px",
		lineHeight: "24px",
		whiteSpace: "pre-wrap",
		overflowWrap: "anywhere",
		wordBreak: "break-word",
	},
	collapsed: {
		maxHeight: {
			default: "420px",
			"@media (max-width: 620px)": "320px",
		},
	},
	code: {
		maxWidth: "100%",
		whiteSpace: "pre-wrap",
		overflowWrap: "anywhere",
		wordBreak: "break-word",
	},
	toggle: {
		position: "absolute",
		zIndex: 1,
		bottom: 0,
		left: "50%",
		display: "inline-flex",
		minHeight: { default: "40px", "@media (max-width: 620px)": "44px" },
		alignItems: "center",
		paddingBlock: "0",
		paddingInline: "20px",
		borderWidth: "1px",
		borderStyle: "solid",
		borderColor: {
			default: colors.borderStrong,
			"@media (hover: hover)": {
				default: colors.borderStrong,
				":hover": colors.borderStrongHover,
			},
		},
		borderRadius: lengths.radiusControl,
		color: colors.foreground,
		backgroundColor: colors.background,
		fontFamily: constants.fontSans,
		fontSize: "16px",
		fontWeight: 400,
		lineHeight: "24px",
		transform: "translate(-50%, 50%)",
		boxShadow: `0 8px 24px ${colors.shadowControl}, 0 2px 8px ${colors.shadowControlDirect}`,
		transitionProperty: "color, border-color, box-shadow",
		transitionDuration: times.fast,
		transitionTimingFunction: "ease-out",
		cursor: "pointer",
	},
});

export const PromptBlockMessage = UiSchema.TaggedEnum({
	ToggledExpanded: {},
});

// Stable per text, so the server and the browser agree on the aria ids and
// two blocks never share one unless they show the same text.
const contentId = (text: string): string => {
	let hash = 0;
	for (let index = 0; index < text.length; index += 1) {
		hash = (Math.imul(hash, 31) + text.charCodeAt(index)) | 0;
	}
	return `prompt-${(hash >>> 0).toString(36)}`;
};

export const PromptBlock = Html.component({
	name: "PromptBlock",
	model: Schema.Struct({ expanded: Schema.Boolean }),
	props: Schema.Struct({
		label: Schema.String,
		text: Schema.String,
		className: Schema.optional(Schema.String),
	}),
	message: PromptBlockMessage,
}).make({
	init: () => ({ expanded: false }),
	update: {
		ToggledExpanded: ($) => $.evolve({ expanded: !$.model.expanded }),
	},
	view: (h, model) =>
		h.section
			.class(
				classes(
					baseStyles.element,
					styles.root,
					!model.expanded && styles.collapsedRoot,
					stylex.defaultMarker(),
				),
			)
			.attrs({
				"aria-label": h.props.label,
				"data-expanded": model.expanded ? "true" : "false",
			})
			.children(
				CopyButton(h, { key: "copy", props: { text: h.props.text } }),
				h.pre
					.class(
						classes(
							baseStyles.element,
							baseStyles.monospace,
							styles.pre,
							!model.expanded && styles.collapsed,
						),
					)
					.id(contentId(h.props.text))
					.children(
						h.code
							.class(classes(baseStyles.element, baseStyles.monospace, styles.code))
							.children(h.props.text),
					),
				h.button
					.class(
						classes(
							baseStyles.element,
							baseStyles.interactive,
							baseStyles.focusable,
							baseStyles.button,
							styles.toggle,
						),
					)
					.attrs({
						type: "button",
						"aria-expanded": String(model.expanded),
						"aria-controls": contentId(h.props.text),
					})
					.on("click", PromptBlockMessage.ToggledExpanded())
					.children(model.expanded ? "Show Less" : "Show More"),
			),
});

export type { PromptBlockProps };
