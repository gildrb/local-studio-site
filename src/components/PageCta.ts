import { baseStyles, type PublicStyle } from "../styles/base-styles.ts";
import * as stylex from "@stylexjs/stylex";
import type { Html } from "@effect/ui/html";
import type { View } from "@effect/ui";
import type { AnyContent } from "../ui/view.ts";
import { constants, lengths } from "../styles/public-tokens.stylex.ts";
import { setupPath } from "../domain/route.ts";
import { classes } from "../ui/sx.ts";
import { CtaPair } from "./Links.ts";

const pageWidth = `min(${lengths.pageWidth}, calc(100% - ${lengths.pageGutter}))`;

const styles = stylex.create({
	root: {
		position: "relative",
		display: "flex",
		width: pageWidth,
		minWidth: 0,
		flexDirection: "column",
		alignItems: "center",
		justifyContent: "center",
		marginInline: "auto",
		padding: {
			default: "150px 0",
			"@media (max-width: 620px)": "100px 0",
		},
		textAlign: "center",
	},
	home: {
		minHeight: "650px",
		paddingBlock: 0,
	},
	child: {
		width: "100%",
		maxWidth: "100%",
		minWidth: 0,
	},
	title: {
		marginBlock: "0",
		marginRight: "auto",
		marginLeft: "auto",
		fontFamily: constants.fontSans,
		fontSize: {
			default: "42px",
			"@media (max-width: 620px)": "32px",
		},
		fontWeight: 425,
		lineHeight: {
			default: "48px",
			"@media (max-width: 620px)": "40px",
		},
		letterSpacing: constants.headerTracking,
		overflowWrap: "anywhere",
	},
	homeTitle: {
		marginLeft: 0,
		marginRight: 0,
		maxWidth: "900px",
		fontSize: {
			default: "70px",
			"@media (max-width: 620px)": "32px",
		},
		fontWeight: 400,
		lineHeight: {
			default: "78px",
			"@media (max-width: 620px)": "40px",
		},
	},
	actions: {
		display: "flex",
		alignItems: "center",
		justifyContent: "center",
		gap: "12px",
		marginTop: "36px",
	},
});

interface PageCtaOptions<M> {
	readonly id: string;
	readonly title?: string;
	readonly actions?: AnyContent<M> | View.Children<M> | string;
	readonly variant?: "page" | "home";
	readonly sx?: PublicStyle;
}

export function PageCta<M>(h: Html.H<M>, options: PageCtaOptions<M>) {
	const home = (options.variant ?? "page") === "home";
	return h.section
		.class(
			classes(
				baseStyles.element,
				home && baseStyles.sectionAnchor,
				styles.root,
				home && styles.home,
				options.sx,
			),
		)
		.attrs(home ? { id: "downloads" } : {})
		.attr("aria-labelledby", options.id)
		.children(
			h.h2
				.class(
					classes(
						baseStyles.element,
						baseStyles.heading,
						baseStyles.headingTwo,
						styles.child,
						styles.title,
						home && styles.homeTitle,
					),
				)
				.id(options.id)
				.children(options.title ?? "AI that stays yours"),
			h.div
				.class(classes(baseStyles.element, styles.child, styles.actions))
				.children(
					options.actions ?? CtaPair(h, { secondary: { href: setupPath, label: "Setup Prompt" } }),
				),
		);
}
