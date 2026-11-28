import { pageHead } from "../ui/head.ts";
import { Html } from "@effect/ui/html";
import { Schema } from "effect";
import { PageCta } from "../components/PageCta.ts";
import { PageShell } from "../components/PageShell.ts";
import { homePath, routes } from "../domain/route.ts";
import { Hero } from "../sections/Hero.ts";
import { Sponsors } from "../sections/Sponsors.ts";
import { ProductStory } from "../sections/ProductStory.ts";
import { KittyLitter } from "../sections/KittyLitter.ts";
import type { AnyChildren } from "../ui/view.ts";

// Eager sections: the prerender contains them inline, so first paint is final.
function HomeSections<M>(h: Html.H<M>): AnyChildren<M> {
	return [
		Sponsors(h, { key: "sponsors" }),
		ProductStory(h, { key: "product-story" }),
		KittyLitter(h, { key: "kitty-litter" }),
		PageCta(h, { id: "download-title", variant: "home" }),
	];
}

export const HomePage = Html.component({
	name: "HomePage",
	model: Schema.Struct({}),
	message: Schema.Never,
}).make({
	init: () => ({}),
	update: ($) => $.model,
	head: () => pageHead(routes[homePath].title, homePath),
	view: (h) =>
		PageShell(h, {
			children: [Hero(h, { key: "hero" }), ...HomeSections(h)],
		}),
});
