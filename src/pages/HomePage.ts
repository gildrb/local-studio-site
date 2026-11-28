import { Head } from "@effect/ui";
import { Html } from "@effect/ui/html";
import { Schema } from "effect";
import { PageCta } from "../components/PageCta";
import { PageShell } from "../components/PageShell";
import { homePath, routes } from "../domain/route";
import { Hero } from "../sections/Hero";
import { Sponsors } from "../sections/Sponsors";
import { ProductStory } from "../sections/ProductStory";
import { KittyLitter } from "../sections/KittyLitter";
import type { AnyChildren } from "../ui/view";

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
	head: () => [Head.title(routes[homePath].title)],
	view: (h) =>
		PageShell(h, {
			children: [Hero(h, { key: "hero" }), ...HomeSections(h)],
		}),
});
