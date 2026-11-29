import { Html } from "@effect/ui/html";
import { Schema } from "effect";
import { strictNode } from "./ui/strict-node.ts";
import { AppRoute } from "./routes.ts";
import { DocsPage } from "./pages/DocsPage.ts";
import { DownloadPage } from "./pages/DownloadPage.ts";
import { MachinePage } from "./pages/MachinePage.ts";
import { ResourcesPage } from "./pages/ResourcesPage.ts";
import { HomePage } from "./pages/HomePage.ts";
import { NotFoundPage } from "./pages/NotFoundPage.ts";
import { PromptPage } from "./pages/PromptPage.ts";

export const App = Html.component({
	name: "App",
	props: Schema.Struct({ route: AppRoute }),
	model: Schema.Struct({ route: AppRoute }),
	message: Schema.Never,
}).make({
	init: ($) => ({ route: $.props.route }),
	update: ($) => $.model,
	view: (h, model) =>
		// Page components are Child nodes whose requirement types only exist
		// because mount args use `Schema.declare`; the host provides them.
		strictNode(
			AppRoute.match(model.route, {
				Home: (route) => HomePage(h, { key: AppRoute.printPath(route) }),
				Docs: (route) => DocsPage(h, { key: AppRoute.printPath(route) }),
				Setup: (route) => PromptPage(h, { key: AppRoute.printPath(route) }),
				Download: (route) => DownloadPage(h, { key: AppRoute.printPath(route) }),
				Overview: (route) => ResourcesPage(h, { key: AppRoute.printPath(route) }),
				Machine: (route) => MachinePage(h, { key: AppRoute.printPath(route) }),
				NotFound: () => NotFoundPage(h, { key: "not-found" }),
			}),
		),
});
