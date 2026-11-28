import { Html } from "@effect/ui/html";
import type { View } from "@effect/ui";
import { Schema } from "effect";
import { AppRoute } from "./routes";
import { DocsPage } from "./pages/DocsPage";
import { DownloadPage } from "./pages/DownloadPage";
import { HomePage } from "./pages/HomePage";
import { MachinePage } from "./pages/MachinePage";
import { NotFoundPage } from "./pages/NotFoundPage";
import { PromptPage } from "./pages/PromptPage";
import { ResourcesPage } from "./pages/ResourcesPage";

export const App = Html.component({
	name: "App",
	props: Schema.Struct({ route: AppRoute }),
	model: Schema.Struct({ route: AppRoute }),
	message: Schema.Never,
}).make({
	init: ($) => ({ route: $.props.route }),
	view: (h, model): View.Content<never, any> =>
		AppRoute.match(model.route, {
			Home: (route) => HomePage(h, { key: AppRoute.printPath(route) }),
			Docs: (route) => DocsPage(h, { key: AppRoute.printPath(route) }),
			Setup: (route) => PromptPage(h, { key: AppRoute.printPath(route) }),
			Download: (route) => DownloadPage(h, { key: AppRoute.printPath(route) }),
			Overview: (route) => ResourcesPage(h, { key: AppRoute.printPath(route) }),
			Machine: (route) => MachinePage(h, { key: AppRoute.printPath(route) }),
			NotFound: () => NotFoundPage(h, { key: "not-found" }),
		}),
});
