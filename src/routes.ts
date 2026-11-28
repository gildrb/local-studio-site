import { Route } from "@effect/ui";

export const AppRoute = Route.union({
	Home: Route.make("/"),
	Docs: Route.make("/docs"),
	Setup: Route.make("/setup"),
	Download: Route.make("/download"),
	Overview: Route.make("/overview"),
	Machine: Route.make("/machine"),
	NotFound: Route.make("/*"),
});

export type AppRoute = typeof AppRoute.Type;
