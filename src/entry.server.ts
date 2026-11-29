/// <reference types="@effect/ui/html/HtmlServerViteDocument" />
import { HtmlServer } from "@effect/ui/html";
import { Router } from "@effect/ui";
import { Effect } from "effect";
import { HttpRouter, HttpServerResponse } from "effect/http";
import { document } from "virtual:@effect/ui/document";
import { App } from "./App.ts";
import { AppRoute } from "./routes.ts";
import { routePaths } from "./domain/route.ts";

const renderPage = (url: string) =>
	HtmlServer.renderToHtml(App, Router.props(AppRoute)).pipe(
		Effect.provide(Router.static({ routes: AppRoute, url })),
		Effect.map((page) => HttpServerResponse.html(document(page))),
	);

// Every app route renders per request in dev and prerenders in a build.
export default HttpRouter.addAll([
	...routePaths.map((path) => HttpRouter.route("GET", path, renderPage(path))),
	// Unknown paths render the app's own NotFound page.
	HttpRouter.route("GET", "/*", renderPage("/nope")),
]);

export const prerender = ["/", "/docs", "/setup", "/download", "/overview", "/machine"];
