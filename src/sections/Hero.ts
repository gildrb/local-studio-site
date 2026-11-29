import { Html } from "@effect/ui/html";
import { Schema } from "effect";
import { assets } from "../domain/asset.ts";
import { machinePath, setupPath } from "../domain/route.ts";
import { CtaPair, Link } from "../components/Links.ts";
import { LocalAiLogo } from "../logo/LocalAiLogo.ts";
import { baseStyles } from "../styles/base-styles.ts";
import { styles } from "../styles/sections-styles.ts";
import { classes } from "../ui/sx.ts";
import * as stylex from "@stylexjs/stylex";

export const Hero = Html.component({
	name: "Hero",
	model: Schema.Struct({}),
	message: Schema.Never,
}).make({
	init: () => ({}),
	update: ($) => $.model,
	view: (h) => {
		return h.section
			.class(classes(baseStyles.element, stylex.defaultMarker(), styles.hero))
			.id("top")
			.attr("aria-labelledby", "landing-title")
			.children(
				h.div
					.key("backdrop")
					.class(classes(styles.heroBackdrop))
					.attr("aria-hidden", "true")
					.children(LocalAiLogo(h, { key: "logo" })),
				h.div
					.key("inner")
					.class(classes(baseStyles.element, styles.heroInner))
					.children(
						h.div
							.key("copy")
							.attr("data-hero-copy", "")
							.class(classes(baseStyles.element, styles.heroCopy))
							.children(
								h.div.key("title").children(
									h.h1
										.class(
											classes(
												baseStyles.element,
												baseStyles.heading,
												baseStyles.focusable,
												styles.heroHeading,
											),
										)
										.id("landing-title")
										.attr("tabindex", "-1")
										.children(
											"Intelligence Should Be ",
											h.span.class(classes(baseStyles.element, styles.heroTitleEnd)).children(
												"Owned",
												Link(h, {
													sx: styles.heroMarkButton,
													href: machinePath,
													ariaLabel: "Machine-readable page",
													children: h.img
														.class(classes(baseStyles.element, baseStyles.image, styles.heroMark))
														.attrs({
															src: assets.mark,
															alt: "",
															width: "525",
															height: "525",
															draggable: "false",
														})
														.attr("aria-hidden", "true"),
												}),
											),
										),
								),
								h.div
									.key("thesis")
									.children(
										h.p
											.class(classes(baseStyles.element, baseStyles.paragraph, styles.heroThesis))
											.children("Private AI that works for you, not the cloud."),
									),
								h.div
									.key("actions")
									.class(classes(baseStyles.element, styles.heroActions))
									.children(CtaPair(h, { secondary: { href: setupPath, label: "Setup Prompt" } })),
							),
					),
			);
	},
});
