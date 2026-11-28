import { baseStyles, type PublicStyle } from "../styles/base-styles.ts";
import * as stylex from "@stylexjs/stylex";
import type { Html } from "@effect/ui/html";
import type { View } from "@effect/ui";
import type { AnyContent } from "../ui/view.ts";
import { colors, constants, lengths, times } from "../styles/public-tokens.stylex.ts";
import { downloadLabel, downloadPath } from "../domain/route.ts";
import { classes } from "../ui/sx.ts";

interface Cta {
	readonly href: string;
	readonly label: string;
}

interface CtaPairOptions {
	readonly primary?: Cta;
	readonly secondary: Cta;
	readonly sx?: PublicStyle;
}

const downloadCta = {
	href: downloadPath,
	label: downloadLabel(),
} satisfies Cta;

const styles = stylex.create({
	textLink: {
		display: "inline-flex",
		minHeight: {
			default: 0,
			"@media (max-width: 620px)": "44px",
		},
		alignItems: "center",
		gap: "4px",
		color: {
			default: colors.dim,
			"@media (hover: hover)": {
				default: colors.dim,
				":hover": colors.foreground,
			},
		},
		fontFamily: constants.fontSans,
		fontSize: "15px",
		fontWeight: 400,
		lineHeight: "24px",
		textDecoration: "none",
		transitionProperty: "color",
		transitionDuration: times.fast,
		transitionTimingFunction: "ease-out",
	},
	button: {
		display: "inline-flex",
		width: "auto",
		minHeight: "40px",
		alignItems: "center",
		justifyContent: "center",
		gap: "8px",
		paddingBlock: "0",
		paddingInline: "16px",
		borderWidth: "1px",
		borderStyle: "solid",
		borderRadius: lengths.radiusControl,
		color: colors.primaryButtonInk,
		backgroundColor: colors.primaryButtonSurface,
		borderColor: colors.primaryButtonSurface,
		boxShadow: {
			default: `0 6px 20px ${colors.shadowControl}, 0 1px 6px ${colors.shadowControlDirect}`,
			"@media (hover: hover)": {
				":hover": `0 8px 24px ${colors.shadowControl}, 0 2px 8px ${colors.focusHalo}`,
			},
		},
		fontWeight: 500,
		textDecoration: "none",
		transitionProperty: "color, background, border-color, box-shadow",
		transitionDuration: times.fast,
		transitionTimingFunction: "ease-out",
	},
	group: {
		display: "inline-flex",
		width: {
			default: "auto",
			"@media (max-width: 620px)": "100%",
		},
		maxWidth: "100%",
		minWidth: 0,
		flexDirection: "row",
		flexWrap: "nowrap",
		alignItems: "stretch",
		gap: "8px",
	},
	groupItem: {
		flexGrow: { default: 0, "@media (max-width: 620px)": 1 },
		flexShrink: 1,
		flexBasis: "auto",
		width: "auto",
		minWidth: 0,
		height: "auto",
		minHeight: {
			default: "40px",
			"@media (max-width: 620px)": "44px",
		},
		paddingInline: {
			default: "16px",
			"@media (max-width: 620px)": "8px",
		},
		paddingBlock: 0,
		fontSize: {
			default: "15px",
			"@media (max-width: 620px)": "15px",
		},
		textAlign: "center",
		lineHeight: "20px",
		whiteSpace: "nowrap",
	},
	secondary: {
		display: "inline-flex",
		alignItems: "center",
		justifyContent: "center",
		paddingBlock: "0",
		paddingInline: "16px",
		borderStyle: "solid",
		borderRadius: lengths.radiusControl,
		color: colors.foreground,
		backgroundColor: {
			default: "transparent",
			"@media (hover: hover)": {
				default: "transparent",
				":hover": colors.hover,
			},
		},
		borderColor: colors.borderStrong,
		boxShadow: `inset 0 1px 0 ${colors.borderSoft}`,
		fontWeight: 400,
		transitionProperty: "color, background, border-color, box-shadow",
		transitionDuration: times.fast,
		transitionTimingFunction: "ease-out",
	},
});

export function TextLink<M>(
	h: Html.H<M>,
	options: {
		readonly href: string;
		readonly label: string;
		readonly sx?: PublicStyle;
	},
) {
	return h.a
		.class(
			classes(
				baseStyles.element,
				baseStyles.interactive,
				baseStyles.focusable,
				styles.textLink,
				options.sx,
			),
		)
		.attr("href", options.href)
		.children(options.label);
}

export function DownloadButton<M>(h: Html.H<M>, options: { readonly sx?: PublicStyle }) {
	return h.a
		.class(
			classes(
				baseStyles.element,
				baseStyles.interactive,
				baseStyles.focusable,
				styles.button,
				options.sx,
			),
		)
		.attr("href", downloadCta.href)
		.children(downloadCta.label);
}

export function CtaPair<M>(h: Html.H<M>, options: CtaPairOptions) {
	const primary = options.primary ?? downloadCta;
	return h.div
		.class(classes(baseStyles.element, styles.group, options.sx))
		.attr("data-cta-pair", "true")
		.children(
			h.a
				.class(
					classes(
						baseStyles.element,
						baseStyles.interactive,
						baseStyles.focusable,
						styles.button,
						styles.groupItem,
					),
				)
				.attr("href", primary.href)
				.children(primary.label),
			h.a
				.class(
					classes(
						baseStyles.element,
						baseStyles.interactive,
						baseStyles.focusable,
						styles.secondary,
						styles.groupItem,
					),
				)
				.attr("href", options.secondary.href)
				.children(options.secondary.label),
		);
}

/** A local anchor with the shared element, interactive and focusable resets. */
export function Link<M>(
	h: Html.H<M>,
	options: {
		readonly href: string;
		readonly children: AnyContent<M> | View.Children<M> | string;
		readonly sx?: PublicStyle;
		readonly ariaLabel?: string;
		readonly target?: string;
		readonly rel?: string;
	},
) {
	return h.a
		.class(classes(baseStyles.element, baseStyles.interactive, baseStyles.focusable, options.sx))
		.attrs({
			href: options.href,
			...(options.ariaLabel !== undefined ? { "aria-label": options.ariaLabel } : {}),
			...(options.target !== undefined ? { target: options.target } : {}),
			...(options.rel !== undefined ? { rel: options.rel } : {}),
		})
		.children(options.children);
}

export { downloadCta };
