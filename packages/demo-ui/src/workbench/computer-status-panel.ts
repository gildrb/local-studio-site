import type { Html } from "@effect/ui/html";
import { demoStyles } from "../styles/demo-root.styles.ts";
import { classes } from "../ui/sx.ts";
import { styles } from "./computer-status-panel.styles.ts";

export function ComputerStatusPanel<M>(
	h: Html.H<M>,
	props: {
		readonly activeProject?: { readonly name: string } | null;
		readonly activeModel?: { readonly name: string } | null;
		readonly focusedSession?: { readonly title: string; readonly status: string } | null;
	},
) {
	const row = (label: string, value: string) =>
		h.p
			.class(classes(demoStyles.reset))
			.children(
				h.span.class(classes(demoStyles.reset, styles.span13)).children(label),
				h.span.class(classes(demoStyles.reset, styles.span14)).children(value),
			);
	return h.section
		.class(classes(demoStyles.reset, styles.section11))
		.children(
			row("Session", props.focusedSession?.title ?? "New task"),
			row("Status", props.focusedSession?.status ?? "idle"),
			row("Model", props.activeModel?.name ?? "None"),
			row("Project", props.activeProject?.name ?? "Home"),
		);
}
