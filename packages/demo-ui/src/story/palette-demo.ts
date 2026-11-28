import { Html } from "@effect/ui/html";
import { classes } from "../ui/sx.ts";
import { demoStyles } from "../styles/demo-root.styles.ts";
import { styles } from "./palette-demo.styles.ts";
import { STORY_CROP } from "./demo-frame.ts";
import { DemoShell } from "./demo-shell.ts";

const PaletteRow = <M>(
	h: Html.H<M>,
	options: {
		readonly title: string;
		readonly hint: string;
		readonly shortcut: string;
		readonly active: boolean;
	},
) =>
	h.div
		.class(classes(demoStyles.reset, styles.row, options.active && styles.rowActive))
		.children(
			h.span.class(classes(demoStyles.reset)).children(options.title),
			h.span
				.class(classes(demoStyles.reset, options.active ? styles.rowActiveHint : styles.hint))
				.children([options.hint, options.shortcut].filter(Boolean).join(" · ")),
		);

export const PaletteDemo = <M>(h: Html.H<M>) =>
	DemoShell(h, {
		props: { label: "Command palette", scene: "palette", crop: STORY_CROP },
		slots: {
			content: [
				h.div
					.key("palette")
					.class(classes(demoStyles.reset, styles.overlay))
					.children(
						h.div.key("search").class(classes(demoStyles.reset, styles.search)).children("new|"),
						h.div
							.key("rows")
							.class(classes(demoStyles.reset, styles.rows))
							.children(
								PaletteRow(h, {
									title: "New thread",
									hint: "Start a thread in local-studio",
									shortcut: "⌘N",
									active: true,
								}),
								PaletteRow(h, {
									title: "New thread in current project",
									hint: "local-studio",
									shortcut: "⌘T",
									active: false,
								}),
								PaletteRow(h, {
									title: "New terminal",
									hint: "Right panel surface",
									shortcut: "⌘J",
									active: false,
								}),
								PaletteRow(h, {
									title: "New pull-request surface",
									hint: "Right panel",
									active: false,
									shortcut: "",
								}),
							),
						h.div
							.key("footer")
							.class(classes(demoStyles.reset, styles.footer))
							.children("↑↓ select · ⏎ run · esc close"),
					),
			],
		},
	});
