import { baseStyles, type PublicStyle } from "../styles/base-styles";
import * as stylex from "@stylexjs/stylex";
import type { Html } from "@effect/ui/html";
import type { View } from "@effect/ui";
import { colors, lengths, times } from "../styles/public-tokens.stylex";
import { classes } from "../ui/sx";
import { Link } from "./Links";

type TocEntry = readonly [label: string, id: string];

const pageWidth = `min(${lengths.pageWidth}, calc(100% - ${lengths.pageGutter}))`;

const styles = stylex.create({
	root: {
		display: "grid",
		gridTemplateColumns: {
			default: "240px minmax(0, 1fr)",
			"@media (max-width: 900px)": "minmax(0, 1fr)",
		},
		width: pageWidth,
		gap: "48px",
		marginInline: "auto",
		paddingBottom: "120px",
	},
	toc: {
		position: {
			default: "sticky",
			"@media (max-width: 900px)": "static",
		},
		top: "96px",
		alignSelf: "start",
	},
	label: {
		color: colors.dim,
		fontSize: "15px",
		lineHeight: "24px",
	},
	list: {
		display: "grid",
		gap: { default: "8px", "@media (max-width: 900px)": 0 },
		marginTop: "16px",
		paddingTop: "0",
		paddingRight: "0",
		paddingBottom: "0",
		paddingLeft: "16px",
		borderLeftWidth: "1px",
		borderLeftStyle: "solid",
		borderLeftColor: colors.borderSoft,
		fontSize: "15px",
		lineHeight: "24px",
	},
	link: {
		display: "flex",
		minHeight: { default: "24px", "@media (max-width: 900px)": "44px" },
		alignItems: "center",
		color: {
			default: colors.dim,
			"@media (hover: hover)": {
				default: colors.dim,
				":hover": colors.foreground,
			},
		},
		transitionProperty: "color",
		transitionDuration: times.fast,
		transitionTimingFunction: "ease-out",
	},
	prose: {
		minWidth: 0,
		color: colors.fine,
		fontSize: "15px",
		lineHeight: "24px",
	},
});

interface DocsLayoutOptions<M> {
	readonly toc: readonly TocEntry[];
	readonly path: string;
	readonly label: string;
	readonly children: View.Content<M, any> | View.Content<M, any> | View.Children<M, any> | string;
	readonly sx?: PublicStyle;
}

export function DocsLayout<M>(h: Html.H<M>, options: DocsLayoutOptions<M>) {
	return h.div.class(classes(baseStyles.element, styles.root, options.sx)).children(
		h.aside
			.key("toc")
			.class(classes(baseStyles.element, styles.toc))
			.children(
				h.p
					.class(classes(baseStyles.element, baseStyles.paragraph, styles.label))
					.children("On this page"),
				h.nav
					.class(classes(baseStyles.element))
					.attr("aria-label", options.label)
					.children(
						h.ul.class(classes(baseStyles.list, baseStyles.element, styles.list)).children(
							options.toc.map(([title, id]) =>
								h.li
									.key(id)
									.class(classes(baseStyles.element))
									.children(
										Link(h, { href: `${options.path}#${id}`, sx: styles.link, children: title }),
									),
							),
						),
					),
			),
		h.article
			.key("prose")
			.class(classes(baseStyles.element, styles.prose))
			.children(options.children),
	);
}
