import { Head } from "@effect/ui";
import { Html } from "@effect/ui/html";
import { Schema } from "effect";
import { baseStyles } from "../styles/base-styles";
import { PromptBlock } from "../components/PromptBlock";
import { overviewPath, routes, setupPath } from "../domain/route";
import { CtaPair } from "../components/Links";
import { PageIntro } from "../components/PageIntro";
import { PageShell } from "../components/PageShell";
import { site } from "../domain/site";
import { styles } from "../styles/pages-styles";
import { classes } from "../ui/sx";
import setupPromptTemplate from "../content/setup-prompt.txt?raw";

const setupPrompt = setupPromptTemplate.replace(
	"{{LOCAL_STUDIO_REPOSITORY}}",
	site.products.localStudio.repository,
);

export const PromptPage = Html.component({
	name: "PromptPage",
	model: Schema.Struct({}),
	message: Schema.Never,
}).make({
	init: () => ({}),
	update: ($) => $.model,
	head: () => [Head.title(routes[setupPath].title)],
	view: (h) =>
		PageShell(h, {
			children: [
				PageIntro(h, {
					layout: "left",
					id: "prompt-title",
					title: routes[setupPath].heading,
					description: `It will inspect the machine, choose the right runtime, install ${site.products.localStudio.name}, and prove a real inference request works.`,
					actions: CtaPair(h, { secondary: { href: overviewPath, label: "Go to overview" } }),
				}),
				h.section
					.class(classes(baseStyles.element, styles.sectionWidth, styles.pageBottom))
					.attr("aria-label", "Setup handoff")
					.children(
						PromptBlock(h, {
							key: "setup-prompt",
							props: { label: "Portable setup prompt", text: setupPrompt },
						}),
					),
			],
		}),
});
