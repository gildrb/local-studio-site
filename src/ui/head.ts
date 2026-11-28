import { Head } from "@effect/ui";
import { HtmlHead } from "@effect/ui/html";
import { site } from "../domain/site";

/**
 * The head entries every prerendered page needs: its title (already branded),
 * plus the per-page canonical and Open Graph values the index.html shell
 * cannot know. The shell keeps the page-independent entries.
 */
export function pageHead(title: string, path: string) {
	return [
		Head.title(title),
		HtmlHead.link({ rel: "canonical", href: `${site.origin}${path}` }),
		HtmlHead.meta({ property: "og:title", content: title }),
		HtmlHead.meta({ property: "og:url", content: `${site.origin}${path}` }),
	];
}
