import { pageHead } from "../ui/head.ts";
import { Html } from "@effect/ui/html";
import { Schema } from "effect";
import { baseStyles } from "../styles/base-styles.ts";
import { machineSections } from "../agent/machine.ts";
import { machinePath, routePaths, routes } from "../domain/route.ts";
import { Link } from "../components/Links.ts";
import { PageShell } from "../components/PageShell.ts";
import { site } from "../domain/site.ts";
import { styles } from "../styles/pages-styles.ts";
import { classes } from "../ui/sx.ts";
import localStudioAscii from "../content/local-studio-ascii.txt?raw";

const sections = machineSections();

export const MachinePage = Html.component({
	name: "MachinePage",
	model: Schema.Struct({}),
	message: Schema.Never,
}).make({
	init: () => ({}),
	update: ($) => $.model,
	head: () => pageHead(routes[machinePath].title, machinePath),
	view: (h) =>
		PageShell(h, {
			children: [
				h.div
					.class(classes(baseStyles.element, styles.machine))
					.attr("data-page-focus", "")
					.children(
						h.div.class(classes(baseStyles.element, styles.machineInner)).children([
							Link(h, {
								sx: styles.machineBanner,
								href: "/",
								ariaLabel: `Back to ${site.products.localStudio.name}`,
								children: h.pre
									.class(classes(baseStyles.element, baseStyles.monospace, styles.machineBannerPre))
									.children(localStudioAscii),
							}),
							h.h1
								.class(
									classes(
										baseStyles.element,
										baseStyles.heading,
										baseStyles.headingOne,
										styles.machineTitle,
									),
								)
								.attr("aria-label", routes[machinePath].heading)
								.children(
									h.span
										.class(classes(baseStyles.element))
										.attr("translate", "no")
										.children("sybil solutions"),
									" ",
									"/",
									" ",
									h.span
										.class(classes(baseStyles.element))
										.attr("translate", "no")
										.children("local studio"),
									" ",
									":: machine-readable index",
								),
							h.p
								.class(classes(baseStyles.element, baseStyles.paragraph, styles.machineNote))
								.children(
									"dense plain-text index of the company, products, APIs, and discovery files. agents: prefer /llms.txt or Accept: text/markdown.",
								),
							h.nav
								.class(classes(baseStyles.element, styles.machineRoutes))
								.attr("aria-label", "Site routes")
								.children(
									routePaths.map((route) =>
										Link(h, { sx: styles.machineRoute, href: route, children: route }).key(route),
									),
								),
							...sections.map(([name, lines]) =>
								h.section
									.key(name)
									.class(classes(baseStyles.element))
									.children(
										h.h2
											.class(
												classes(
													baseStyles.element,
													baseStyles.heading,
													baseStyles.headingTwo,
													styles.machineSectionHeading,
												),
											)
											.children(`── ${name}`),
										h.pre
											.class(
												classes(baseStyles.element, baseStyles.monospace, styles.machineSectionPre),
											)
											.children(lines.join("\n")),
									),
							),
							h.p
								.class(classes(baseStyles.element, baseStyles.paragraph, styles.machineEnd))
								.children(":: end of index ::"),
						]),
					),
			],
		}),
});
