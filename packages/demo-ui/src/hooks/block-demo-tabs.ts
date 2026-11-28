import { Mount } from "@effect/ui";
import { Effect } from "effect";

const FOCUSABLE =
	'a[href], area[href], button, input, select, textarea, summary, audio[controls], video[controls], [contenteditable="true"], [tabindex]';

function removeTabStops(root: HTMLElement) {
	for (const element of root.querySelectorAll(FOCUSABLE)) {
		if (element instanceof HTMLElement && element.tabIndex !== -1) {
			element.tabIndex = -1;
		}
	}
}

/**
 * Keeps the demo inert to the surrounding page: removes tab stops (again on
 * every DOM change) and cancels navigation from internal links.
 */
export const BlockDemoTabs = Mount.make("BlockDemoTabs", {}, (node: HTMLElement) =>
	Effect.gen(function* () {
		removeTabStops(node);
		const blockInternalNavigation = (event: MouseEvent) => {
			const target = event.target;
			if (!(target instanceof Element)) return;
			const anchor = target.closest("a");
			if (!anchor || !node.contains(anchor)) return;
			const href = anchor.getAttribute("href");
			if (!href || href.startsWith("/") || href.startsWith("#")) {
				event.preventDefault();
			}
		};
		const observer = new MutationObserver(() => removeTabStops(node));
		observer.observe(node, { childList: true, subtree: true });
		yield* Effect.addFinalizer(() =>
			Effect.sync(() => {
				node.removeEventListener("click", blockInternalNavigation, true);
				observer.disconnect();
			}),
		);
	}),
);
