import * as stylex from "@stylexjs/stylex";
import type { Html } from "@effect/ui/html";
import type { AnyContent, AnyChildren } from "../ui/view.ts";
import { Shell } from "./Header.ts";
import { classes } from "../ui/sx.ts";

// `display: contents`: the wrapper never becomes a box, so the shell's flex
// layout sees the page's own children directly.
const unwrap = stylex.create({ unwrap: { display: "contents" } });

interface PageShellOptions<M> {
	readonly backHref?: string;
	readonly children: AnyContent<M> | AnyChildren<M> | string;
}

export function PageShell<M>(h: Html.H<M>, options: PageShellOptions<M>) {
	return Shell(h, {
		key: "shell",
		props: options.backHref === undefined ? {} : { backHref: options.backHref },
		slots: {
			content: h.div.key("page-content").class(classes(unwrap.unwrap)).children(options.children),
		},
	});
}
