import { styles } from "./desktop-sidebar.styles.ts";
import { demoStyles } from "../styles/demo-root.styles.ts";
import {
	ChevronLeft,
	ChevronRight,
	Search as SearchIcon,
	SquarePen,
	PanelLeftFilled,
	Settings,
	Smartphone,
} from "../ui/icon-registry.ts";
import { NavItemDesktop } from "../shell/left-sidebar-nav.ts";
import { isRouteActive, tabs } from "../shell/left-sidebar-nav-model.ts";
import { HeroProjectsNav, type HeroTaskId } from "./projects-nav.ts";
import { classes } from "../ui/sx.ts";
import type { Html } from "@effect/ui/html";
import type { HeroDemoMessageValue } from "./HeroDemo.ts";

const DEFAULT_SIDEBAR_WIDTH = 244;

function ProfileAvatar(h: Html.H<HeroDemoMessageValue>, profile: { name: string }) {
	return h.span
		.class(classes(demoStyles.reset, styles.span14))
		.attrs({ "aria-hidden": "true", title: profile.name });
}

export function HeroDesktopSidebar(
	h: Html.H<HeroDemoMessageValue>,
	props: {
		mobile?: boolean;
		pathname?: string;
		showProjects?: boolean;
		activeTask?: HeroTaskId;
		onSelectTask?: ((task: HeroTaskId) => HeroDemoMessageValue) | undefined;
		titles?: Record<HeroTaskId, string>;
	},
) {
	const mobile = props.mobile ?? false;
	const pathname = props.pathname ?? "/agent";
	const showProjects = props.showProjects ?? true;
	return h.aside
		.class(classes(demoStyles.reset, styles.aside39, demoStyles.fixedWidth(DEFAULT_SIDEBAR_WIDTH)))
		.children(
			h.div.class(classes(demoStyles.reset, styles.div42)).children(
				h.div.class(classes(demoStyles.reset, styles.div43)).children(
					h.button
						.class(classes(demoStyles.reset, demoStyles.controlReset, styles.button46))
						.attrs({ type: "button", title: "Collapse sidebar", "aria-label": "Collapse sidebar" })
						.children(
							PanelLeftFilled(h, { strokeWidth: 1.75 }).class(
								classes(demoStyles.reset, styles.panelleftfilled50),
							),
						),
					h.button
						.class(classes(demoStyles.reset, demoStyles.controlReset, styles.historyStepper))
						.attrs({ type: "button", title: "Go back", "aria-label": "Go back" })
						.children(
							ChevronLeft(h, { strokeWidth: 1.75 }).class(
								classes(demoStyles.reset, styles.panelleftfilled50, styles.iconScale),
							),
						),
					h.button
						.class(classes(demoStyles.reset, demoStyles.controlReset, styles.historyStepper))
						.attrs({ type: "button", title: "Go forward", "aria-label": "Go forward" })
						.children(
							ChevronRight(h, { strokeWidth: 1.75 }).class(
								classes(demoStyles.reset, styles.panelleftfilled50, styles.iconScale),
							),
						),
					h.button
						.class(classes(demoStyles.reset, demoStyles.controlReset, styles.button70))
						.attrs({
							type: "button",
							title: "Search sessions (⌘K)",
							"aria-label": "Search sessions",
						})
						.children(
							SearchIcon(h, { strokeWidth: 1.75 }).class(
								classes(demoStyles.reset, styles.searchicon74, styles.iconScale),
							),
						),
				),
				h.nav
					.class(
						classes(
							demoStyles.reset,
							styles.sidebarScroller,
							demoStyles.sidebarScroller,
							mobile && demoStyles.hiddenOverflow,
						),
					)
					.children(
						h.button
							.class(classes(demoStyles.reset, demoStyles.controlReset, styles.button80))
							.attrs({ type: "button", title: "New task" })
							.children(
								SquarePen(h, { strokeWidth: 1.6 }).class(
									classes(demoStyles.reset, styles.squarepen84, styles.iconScale),
								),
								h.span.class(classes(demoStyles.reset, styles.span87)).children("New task"),
							),
						tabs.map((tab) =>
							NavItemDesktop(h, {
								href: tab.href,
								label: tab.label,
								Icon: tab.icon,
								active: isRouteActive(pathname, tab.href),
							}).key(tab.href),
						),
						showProjects && props.activeTask && props.onSelectTask && props.titles
							? HeroProjectsNav(h, {
									expanded: true,
									activeTask: props.activeTask,
									onSelectTask: props.onSelectTask,
									titles: props.titles,
								})
							: [],
					),
				h.div.class(classes(demoStyles.reset, styles.div109)).children(HeroProfileFooter(h)),
			),
		);
}

function HeroProfileFooter(h: Html.H<HeroDemoMessageValue>) {
	const profile = { name: "Sero" };
	return h.div.class(classes(demoStyles.reset, styles.div120)).children(
		h.div
			.class(classes(demoStyles.reset, styles.div121))
			.children(
				ProfileAvatar(h, profile),
				h.span.class(classes(demoStyles.reset, styles.span123)).children(profile.name),
			),
		h.span
			.class(classes(demoStyles.reset, styles.span128))
			.attrs({ title: "Connect phone", "aria-hidden": "true" })
			.children(
				Smartphone(h, { strokeWidth: 1.75 }).class(
					classes(demoStyles.reset, styles.smartphone132, styles.iconScale),
				),
			),
		h.span
			.class(classes(demoStyles.reset, styles.span128))
			.attrs({ title: "Settings", "aria-hidden": "true" })
			.children(
				Settings(h, { strokeWidth: 1.75 }).class(
					classes(demoStyles.reset, styles.smartphone132, styles.iconScale),
				),
			),
	);
}
