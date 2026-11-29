import { baseStyles, type PublicStyle } from "../styles/base-styles.ts";
import * as stylex from "@stylexjs/stylex";
import type { Html } from "@effect/ui/html";
import { colors, constants, lengths } from "../styles/public-tokens.stylex.ts";
import { footerRoutes } from "../domain/route.ts";
import { site } from "../domain/site.ts";
import { classes } from "../ui/sx.ts";
import { Link } from "./Links.ts";

const pageWidth = `min(${lengths.pageWidth}, calc(100% - ${lengths.pageGutter}))`;

const styles = stylex.create({
	root: {
		position: "relative",
		isolation: "isolate",
		display: "grid",
		gridTemplateColumns: {
			default: "1fr auto",
			"@media (max-width: 620px)": "minmax(0, 1fr)",
		},
		width: pageWidth,
		alignItems: "end",
		gap: "32px",
		marginTop: "auto",
		marginInline: "auto",
		paddingTop: "48px",
		paddingRight: "0",
		paddingBottom: "calc(48px + env(safe-area-inset-bottom,0px))",
		paddingLeft: "0",
		color: colors.chrome,
		fontFamily: constants.fontSans,
		fontSize: "16px",
		fontWeight: 400,
		lineHeight: "24px",
	},
	copyright: {
		order: {
			default: 1,
			"@media (max-width: 620px)": 2,
		},
	},
	links: {
		order: {
			default: 2,
			"@media (max-width: 620px)": 1,
		},
		display: {
			default: "flex",
			"@media (max-width: 620px)": "grid",
		},
		gridTemplateColumns: {
			default: "none",
			"@media (max-width: 620px)": "repeat(2, minmax(0, 1fr))",
		},
		flexWrap: "wrap",
		justifyContent: {
			default: "flex-end",
			"@media (max-width: 620px)": "stretch",
		},
		columnGap: {
			default: 0,
			"@media (max-width: 620px)": "24px",
		},
		rowGap: 0,
	},
	link: {
		display: "flex",
		minHeight: {
			default: "32px",
			"@media (max-width: 620px)": "44px",
		},
		alignItems: "center",
		padding: {
			default: "4px 12px",
			"@media (max-width: 620px)": "6px 0",
		},
		color: {
			default: colors.chrome,
			"@media (hover: hover)": {
				default: colors.chrome,
				":hover": colors.foreground,
			},
		},
		textDecoration: "none",
	},
});

export function Footer<M>(h: Html.H<M>, options: { readonly sx?: PublicStyle } = {}) {
	return h.footer.class(classes(baseStyles.element, styles.root, options.sx)).children(
		h.nav
			.class(classes(baseStyles.element, styles.links))
			.attr("aria-label", "Footer navigation")
			.children(
				footerRoutes().map(({ label, path }) =>
					Link(h, { href: path, sx: styles.link, children: label }),
				),
				Link(h, { href: "/developers", sx: styles.link, children: "Developers" }),
				Link(h, { href: "/openapi.json", sx: styles.link, children: "API" }),
			),
		h.span
			.class(classes(baseStyles.element, styles.copyright))
			.children(
				`© ${site.copyrightYear} `,
				h.span
					.class(classes(baseStyles.element))
					.attr("translate", "no")
					.children(site.products.localStudio.name),
			),
	);
}
