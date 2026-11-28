import { Html } from "@effect/ui/html";
import { Schema } from "effect";
import { assets } from "../domain/asset.ts";
import { HeroDemo } from "@local-studio/demo-ui/hero";
import { machinePath, setupPath } from "../domain/route.ts";
import { CtaPair, Link } from "../components/Links.ts";
import { LocalAiLogo } from "../logo/LocalAiLogo.ts";
import { site } from "../domain/site.ts";
import { baseStyles } from "../styles/base-styles.ts";
import { styles } from "../styles/sections-styles.ts";
import { classes } from "../ui/sx.ts";
import * as stylex from "@stylexjs/stylex";

const fastClock = {
	now: () => Date.now(),
	timeout: (callback: () => void, delay: number) => {
		void delay;
		return window.setTimeout(callback, 0);
	},
	clear: (id: ReturnType<typeof setTimeout>) => {
		window.clearTimeout(id);
	},
};

function useHeroClock() {
	const location = globalThis.window?.location;
	if (!location) return undefined;
	return new URLSearchParams(location.search).has("demoClock") ? fastClock : undefined;
}

export const Hero = Html.component({
	name: "Hero",
	model: Schema.Struct({}),
	message: Schema.Never,
}).make({
	init: () => ({}),
	update: ($) => $.model,
	view: (h) => {
		const clock = useHeroClock();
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
				h.div
					.key("stage")
					.class(
						classes(
							baseStyles.element,
							baseStyles.sectionAnchor,
							styles.sectionWidth,
							styles.heroStage,
						),
					)
					.id("product")
					.children(
						clock === undefined
							? HeroDemo(h, {
									key: "demo",
									props: { repositoryUrl: site.products.localStudio.repository },
								})
							: HeroDemo(h, {
									key: "demo",
									props: { clock, repositoryUrl: site.products.localStudio.repository },
								}),
					),
			);
	},
});
