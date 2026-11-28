import { pageHead } from "../ui/head.ts";
import { Html } from "@effect/ui/html";
import { Schema } from "effect";
import { baseStyles } from "../styles/base-styles.ts";
import { homePath, notFoundSuggestions, notFoundTitle } from "../domain/route.ts";
import { site } from "../domain/site.ts";
import { Link } from "../components/Links.ts";
import { PageIntro } from "../components/PageIntro.ts";
import { PageShell } from "../components/PageShell.ts";
import { styles } from "../styles/pages-styles.ts";
import { classes } from "../ui/sx.ts";

export const NotFoundPage = Html.component({
	name: "NotFoundPage",
	model: Schema.Struct({}),
	message: Schema.Never,
}).make({
	init: () => ({}),
	update: ($) => $.model,
	head: () => pageHead(notFoundTitle(), "/"),
	view: (h) =>
		PageShell(h, {
			children: [
				PageIntro(h, {
					id: "not-found-title",
					title: "This page is not local",
					description: [
						"The route does not exist in this ",
						h.span
							.class(classes(baseStyles.element))
							.attr("translate", "no")
							.children(site.products.localStudio.name),
						" ",
						"website. Try one of the routes below instead.",
					],
					actions: Link(h, {
						sx: styles.button,
						href: homePath,
						children: [
							"Back to ",
							h.span
								.class(classes(baseStyles.element))
								.attr("translate", "no")
								.children(site.products.localStudio.name),
						],
					}),
					children: h.nav
						.class(classes(baseStyles.element, styles.notFoundRoutes))
						.attr("aria-label", "Suggested routes")
						.children(
							notFoundSuggestions().map(({ label, href }) =>
								Link(h, { sx: styles.notFoundRoute, href, children: label }).key(href),
							),
						),
				}),
			],
		}),
});
