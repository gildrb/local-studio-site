import { Layer, Effect } from "effect";
import { BrowserRouter, BrowserHost, HtmlHydrate } from "@effect/ui/html";
import { Router } from "@effect/ui";
import * as stylex from "@stylexjs/stylex";
import { App } from "./App.ts";
import { AppRoute } from "./routes.ts";
import { assets } from "./domain/asset.ts";
import { baseStyles } from "./styles/base-styles.ts";
import "./styles/stylex-entry.css";

document.documentElement.className =
	stylex.props(baseStyles.element, baseStyles.html).className ?? "";
document.body.className = stylex.props(baseStyles.element, baseStyles.body).className ?? "";

function setFavicon(href: string, media: string) {
	const link = document.createElement("link");
	link.rel = "icon";
	link.type = "image/svg+xml";
	link.href = href;
	link.media = media;
	document.head.append(link);
}

setFavicon(assets.favicon, "(prefers-color-scheme: light)");
setFavicon(assets.faviconDark, "(prefers-color-scheme: dark)");

function syncKeyboardMode(event: Event) {
	if (event.type === "keydown") {
		document.documentElement.dataset["keyboard"] = "true";
	} else {
		delete document.documentElement.dataset["keyboard"];
	}
}

function isSiteImage(target: EventTarget | null) {
	return target instanceof Element && target.closest("img, picture") !== null;
}

function preventImageAction(event: Event) {
	if (isSiteImage(event.target)) {
		event.preventDefault();
	}
}

document.addEventListener("keydown", syncKeyboardMode);
document.addEventListener("pointerdown", syncKeyboardMode);
document.addEventListener("contextmenu", preventImageAction);
document.addEventListener("dragstart", preventImageAction);
document.addEventListener("selectstart", preventImageAction);

const root = document.getElementById("root");
if (root === null) {
	throw new Error("root");
}
root.className = stylex.props(baseStyles.element, baseStyles.root).className ?? "";

const stateElement = document.getElementById("state");
const Main =
	stateElement !== null && root.hasChildNodes()
		? HtmlHydrate.hydrate(
				App,
				Router.props(AppRoute),
				root,
				// SAFETY: the state script is written by our own prerender of this page.
				// oxlint-disable-next-line typescript/no-unsafe-type-assertion -- trusted same-origin JSON
				JSON.parse(stateElement.textContent ?? "") as Parameters<typeof HtmlHydrate.hydrate>[3],
			)
		: BrowserHost.mount(App, Router.props(AppRoute), root);

Layer.launch(Main.pipe(Layer.provide(BrowserRouter.layer({ routes: AppRoute })))).pipe(
	Effect.runFork,
);
