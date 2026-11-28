import type { Html } from "@effect/ui/html";
import type { View } from "@effect/ui";
import { Shell } from "./Header";

interface PageShellOptions {
	readonly backHref?: string;
	readonly children: View.Children<never>;
}

export function PageShell<M>(h: Html.H<M>, options: PageShellOptions) {
	return Shell(h, {
		key: "shell",
		props: options.backHref === undefined ? {} : { backHref: options.backHref },
		slots: { content: options.children },
	});
}
