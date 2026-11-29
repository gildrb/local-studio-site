import { Component, Mount } from "@effect/ui";
import { Effect, Schema } from "effect";
import { Html } from "@effect/ui/html";
import { baseStyles } from "../styles/base-styles.ts";
import { prepareInlineSvg, sponsors } from "./sponsor-logos.ts";
import { site } from "../domain/site.ts";
import { styles } from "../styles/sections-styles.ts";
import { classes } from "../ui/sx.ts";

const WriteSponsorSvg = Mount.make(
	"WriteSponsorSvg",
	{ args: Schema.Struct({ markup: Schema.String }) },
	(node: HTMLElement, { markup }) =>
		Effect.sync(() => {
			node.innerHTML = markup;
			return Component.noop;
		}),
);

export const Sponsors = Html.component({
	name: "Sponsors",
	model: Schema.Struct({}),
	message: Schema.Never,
}).make({
	init: () => ({}),
	update: ($) => $.model,
	view: (h) =>
		h.section
			.class(classes(baseStyles.element, styles.sectionWidth, styles.sponsors))
			.attr("aria-labelledby", "sponsors-title")
			.children(
				h.p
					.class(classes(baseStyles.element, baseStyles.paragraph, styles.sponsorsTitle))
					.id("sponsors-title")
					.children(`Supporters of ${site.company.name}`),
				h.div.class(classes(baseStyles.element, styles.sponsorsViewport)).children(
					h.ul.class(classes(baseStyles.list, baseStyles.element, styles.sponsorsList)).children(
						sponsors.map(({ name, svg, width, height }, index) =>
							h.li
								.key(name)
								.class(classes(baseStyles.element))
								.children(
									h.span
										.class(classes(styles.sponsorLogo))
										.style({ width: `${width}px`, height: `${height}px` })
										.attrs({ role: "img", "aria-label": name })
										.onMount(
											WriteSponsorSvg({ markup: prepareInlineSvg(svg, `sponsor-${index}`) }),
										),
								),
						),
					),
				),
			),
});
