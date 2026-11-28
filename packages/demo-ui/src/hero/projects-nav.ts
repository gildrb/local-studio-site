import { demoStyles } from "../styles/demo-root.styles.ts";
import { styles } from "./projects-nav.styles.ts";
import { Folder, FolderOpen } from "../ui/icons.ts";
import { classes } from "../ui/sx.ts";
import type { Html } from "@effect/ui/html";
import type { HeroDemoMessageValue } from "./HeroDemo.ts";

function SidebarRail(h: Html.H<HeroDemoMessageValue>) {
	return h.div.class(classes(demoStyles.reset, styles.div3));
}

function SidebarSectionHeader(h: Html.H<HeroDemoMessageValue>, label: string) {
	return h.div.class(classes(demoStyles.reset, styles.div13)).children(label);
}

export type HeroTaskId = "weekend" | "inbox";

export function HeroProjectsNav(
	h: Html.H<HeroDemoMessageValue>,
	props: {
		expanded: boolean;
		activeTask: HeroTaskId;
		onSelectTask: (task: HeroTaskId) => HeroDemoMessageValue;
		titles: Record<HeroTaskId, string>;
	},
) {
	if (!props.expanded) return [];
	return [
		SidebarSectionHeader(h, "Projects"),
		h.div.class(classes(demoStyles.reset, styles.div39)).children(
			h.div.class(classes(demoStyles.reset, styles.div40)).children(
				h.button
					.class(classes(demoStyles.reset, demoStyles.controlReset, styles.button44))
					.attrs({ type: "button", title: "/Users/sero/Home" })
					.children(
						h.span
							.class(classes(demoStyles.reset, styles.span46))
							.children(
								Folder(h, {}).class(classes(demoStyles.reset, styles.folder47)),
								FolderOpen(h, {}).class(classes(demoStyles.reset, styles.folderopen48)),
							),
						h.span.class(classes(demoStyles.reset, styles.span50)).children("Home"),
					),
			),
		),
		SidebarSectionHeader(h, "Tasks"),
		SidebarRail(h).children(
			taskButton(h, props, "weekend", props.titles.weekend, "now"),
			taskButton(h, props, "inbox", props.titles.inbox, "3h"),
		),
	];
}

function taskButton(
	h: Html.H<HeroDemoMessageValue>,
	props: {
		activeTask: HeroTaskId;
		onSelectTask: (task: HeroTaskId) => HeroDemoMessageValue;
		titles: Record<HeroTaskId, string>;
	},
	task: HeroTaskId,
	title: string,
	age: string,
) {
	return h.button
		.class(
			classes(
				demoStyles.reset,
				demoStyles.controlReset,
				props.activeTask === task ? styles.focusedRow : styles.idleRow,
			),
		)
		.attrs({ type: "button" })
		.on("click", () => props.onSelectTask(task))
		.children(
			h.span.class(classes(demoStyles.reset, styles.span63)).children(title),
			h.span.class(classes(demoStyles.reset, styles.span66)).children(age),
		);
}
