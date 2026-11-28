import { UiSchema } from "@effect/ui";
import { Html } from "@effect/ui/html";
import type { HeroDemoMessageValue } from "./HeroDemo.ts";
import { Schema } from "effect";
import { demoStyles } from "../styles/demo-root.styles.ts";
import { styles } from "./computer-header.styles.ts";
import {
	Activity,
	FolderTree,
	GitBranch,
	Globe2,
	MessageSquarePlus,
	PanelRight,
	PanelRightFilled,
	Plus,
	TerminalSquare,
	type IconComponent,
} from "../ui/icon-registry.ts";
import { CloseIcon } from "../ui/icons.ts";
import { classes } from "../ui/sx.ts";

export type ComputerTab =
	| "status"
	| "tools"
	| "side-chat"
	| "browser"
	| "files"
	| "diff"
	| "terminal";

const TabSchema = Schema.Literals([
	"status",
	"tools",
	"side-chat",
	"browser",
	"files",
	"diff",
	"terminal",
]);

const CloseableTab = Schema.Literals([
	"tools",
	"side-chat",
	"browser",
	"files",
	"diff",
	"terminal",
]);

// What the parent decides: which tab opened, closed, or showed the launcher.
export const ComputerHeaderEvents = UiSchema.TaggedEnum({
	PickedTab: { tab: TabSchema },
	ClosedTab: { tab: CloseableTab },
	PickedTerminalOwner: { ownerKey: Schema.String },
	ClosedTerminalOwner: { ownerKey: Schema.String },
	PickedLauncher: {},
	ToggledPanel: {},
});

export const ComputerHeaderMessage = UiSchema.TaggedEnum({
	PickedTab: { tab: TabSchema },
	ClosedTab: { tab: CloseableTab },
	PickedTerminalOwner: { ownerKey: Schema.String },
	ClosedTerminalOwner: { ownerKey: Schema.String },
	PickedLauncher: {},
	ToggledPanel: {},
	HoveredPill: { key: Schema.String },
	LeftPill: {},
});

export type ComputerHeaderMessageValue = Schema.Schema.Type<typeof ComputerHeaderMessage>;

const TerminalOwners = Schema.Struct({
	owners: Schema.Array(Schema.Struct({ mountKey: Schema.optional(Schema.String) })),
	activeOwnerKey: Schema.Union([Schema.String, Schema.Null]),
});

function terminalOwnerLabel(owner: { readonly mountKey?: string | undefined }, index: number) {
	return owner.mountKey ?? `Terminal ${index + 1}`;
}

const TAB_LABELS: Record<ComputerTab, string> = {
	status: "Status",
	tools: "Tools",
	"side-chat": "Side chat",
	browser: "Browser",
	files: "Filesystem",
	diff: "Review",
	terminal: "Terminal",
};

const TAB_OPTIONS: Array<{
	tab: ComputerTab;
	label: string;
	description: string;
	icon?: IconComponent;
}> = [
	{
		tab: "side-chat",
		label: "Side chat",
		description: "Focused side conversation",
		icon: MessageSquarePlus,
	},
	{
		tab: "browser",
		label: "Browser",
		description: "Web, localhost, and file previews",
		icon: Globe2,
	},
	{
		tab: "diff",
		label: "Review",
		description: "Diff, commit, push, and PR",
		icon: GitBranch,
	},
	{
		tab: "files",
		label: "Filesystem",
		description: "Project files and rendered previews",
		icon: FolderTree,
	},
	{
		tab: "terminal",
		label: "Terminal",
		description: "Project shell",
		icon: TerminalSquare,
	},
];

function computerTabMeta(candidate: ComputerTab) {
	return candidate === "status"
		? { label: TAB_LABELS.status, icon: Activity as IconComponent | undefined }
		: {
				label: TAB_LABELS[candidate],
				icon: TAB_OPTIONS.find((item) => item.tab === candidate)?.icon ?? PanelRight,
			};
}

const pillKey = (tab: ComputerTab) => `tab:${tab}`;

export const ComputerHeader = Html.component({
	name: "ComputerHeader",
	model: Schema.Struct({ hoveredKey: Schema.Union([Schema.String, Schema.Null]) }),
	props: Schema.Struct({
		tab: TabSchema,
		openTabs: Schema.Array(TabSchema),
		terminalState: TerminalOwners,
	}),
	message: ComputerHeaderMessage,
	events: ComputerHeaderEvents,
}).make({
	init: () => ({ hoveredKey: null }),
	update: {
		HoveredPill: ($, { key }) => $.evolve({ hoveredKey: key }),
		LeftPill: ($) => $.evolve({ hoveredKey: null }),
		PickedTab: ($, event) => $.emit(ComputerHeaderEvents.PickedTab(event)),
		ClosedTab: ($, event) => $.emit(ComputerHeaderEvents.ClosedTab(event)),
		PickedTerminalOwner: ($, event) => $.emit(ComputerHeaderEvents.PickedTerminalOwner(event)),
		ClosedTerminalOwner: ($, event) => $.emit(ComputerHeaderEvents.ClosedTerminalOwner(event)),
		PickedLauncher: ($) => $.emit(ComputerHeaderEvents.PickedLauncher()),
		ToggledPanel: ($) => $.emit(ComputerHeaderEvents.ToggledPanel()),
	},
	view: (h, model) => {
		const { tab, openTabs, terminalState } = h.props;
		const visibleTabs = openTabs.filter(
			(openTab) =>
				openTab !== "tools" && (openTab !== "terminal" || terminalState.owners.length === 0),
		);
		return h.div.class(classes(demoStyles.reset, styles.div205)).children(
			h.div.class(classes(demoStyles.reset, styles.div206)).children(
				visibleTabs.map((openTab) => {
					const meta = computerTabMeta(openTab);
					const closedTab =
						openTab === "status"
							? undefined
							: (): ComputerHeaderMessageValue => ComputerHeaderMessage.ClosedTab({ tab: openTab });
					return tabPill(h, {
						key: pillKey(openTab),
						...(meta.icon ? { icon: meta.icon } : {}),
						label: meta.label,
						title: meta.label,
						selected: tab === openTab,
						hovered: model.hoveredKey === pillKey(openTab),
						onHover: (hovered) =>
							hovered
								? ComputerHeaderMessage.HoveredPill({ key: pillKey(openTab) })
								: ComputerHeaderMessage.LeftPill(),
						onSelect: () => ComputerHeaderMessage.PickedTab({ tab: openTab }),
						...(closedTab ? { onClose: closedTab } : {}),
					});
				}),
				terminalState.owners.map((owner, index) => {
					const label = terminalOwnerLabel(owner, index);
					const selected = tab === "terminal" && terminalState.activeOwnerKey === owner.mountKey;
					const shortcut = index < 9 ? `⌘⌥${index + 1}` : undefined;
					const key = `owner:${owner.mountKey ?? ""}`;
					return tabPill(h, {
						key,
						icon: TerminalSquare,
						label,
						title: shortcut ? `${label} (${shortcut})` : label,
						shortcut,
						selected,
						hovered: model.hoveredKey === key,
						onHover: (hovered) =>
							hovered
								? ComputerHeaderMessage.HoveredPill({ key })
								: ComputerHeaderMessage.LeftPill(),
						onSelect: () =>
							ComputerHeaderMessage.PickedTerminalOwner({ ownerKey: owner.mountKey ?? "" }),
						onClose: () =>
							ComputerHeaderMessage.ClosedTerminalOwner({ ownerKey: owner.mountKey ?? "" }),
					});
				}),
			),
			h.div.class(classes(demoStyles.reset, styles.div247)).children(
				headerIconButton(h, {
					icon: Plus,
					label: "Show tools",
					active: tab === "tools",
					onClick: () => ComputerHeaderMessage.PickedLauncher(),
				}),
				headerIconButton(h, {
					icon: PanelRightFilled,
					label: "Close controller panel",
					onClick: () => ComputerHeaderMessage.ToggledPanel(),
				}),
			),
		);
	},
});

function tabPill(
	h: Html.H<ComputerHeaderMessageValue>,
	options: {
		key: string;
		icon?: IconComponent;
		label: string;
		selected: boolean;
		shortcut?: string | undefined;
		title: string;
		hovered: boolean;
		onHover: (hovered: boolean) => ComputerHeaderMessageValue;
		onSelect: () => ComputerHeaderMessageValue;
		onClose?: (() => ComputerHeaderMessageValue) | undefined;
	},
) {
	return h.div
		.key(options.key)
		.class(
			classes(demoStyles.reset, styles.tab, options.selected ? styles.selectedTab : styles.idleTab),
		)
		.attrs({ title: options.title })
		.on("mouseenter", () => options.onHover(true))
		.on("mouseleave", () => options.onHover(false))
		.children(
			h.button
				.class(classes(demoStyles.reset, demoStyles.controlReset, styles.button113))
				.attrs({ type: "button" })
				.on("click", () => options.onSelect())
				.children(
					options.icon
						? options.icon(h, {}).class(classes(demoStyles.reset, styles.icon116, styles.iconScale))
						: [],
					h.span.class(classes(demoStyles.reset, styles.span118)).children(options.label),
					options.shortcut
						? h.span.class(classes(demoStyles.reset, styles.span122)).children(options.shortcut)
						: [],
				),
			options.onClose
				? h.button
						.class(
							classes(
								demoStyles.reset,
								demoStyles.controlReset,
								styles.closeButton,
								(options.hovered || options.selected) && styles.closeHovered,
							),
						)
						.attrs({
							type: "button",
							"aria-label": `Close ${options.label}`,
							title: `Close ${options.label}`,
						})
						.on("click", () => options.onClose?.())
						.children(CloseIcon(h, {}).class(classes(demoStyles.reset, styles.closeicon140)))
				: [],
		);
}

function headerIconButton(
	h: Html.H<ComputerHeaderMessageValue>,
	options: {
		icon: IconComponent;
		label: string;
		active?: boolean;
		onClick: () => ComputerHeaderMessageValue;
	},
) {
	return h.button
		.class(
			classes(
				demoStyles.reset,
				demoStyles.controlReset,
				styles.headerButton,
				options.active ? styles.headerButtonActive : styles.headerButtonIdle,
			),
		)
		.attrs({
			type: "button",
			title: options.label,
			"aria-label": options.label,
			...(options.active === undefined ? {} : { "aria-pressed": String(options.active) }),
		})
		.on("click", () => options.onClick())
		.children(
			options.icon(h, {}).class(classes(demoStyles.reset, styles.icon171, styles.iconScale)),
		);
}

export function ComputerLauncherPanel(
	h: Html.H<HeroDemoMessageValue>,
	props: {
		activeTab: ComputerTab;
		onOpenSideChat: () => HeroDemoMessageValue;
		onOpenTerminal: () => HeroDemoMessageValue;
		onSelectTab: (tab: ComputerTab) => HeroDemoMessageValue;
	},
) {
	const cards = [
		{
			key: "files",
			title: "Files",
			description: "Browse project files",
			icon: FolderTree,
			onClick: () => props.onSelectTab("files"),
		},
		{
			key: "side-chat",
			title: "Side chat",
			description: "Start a side conversation",
			icon: MessageSquarePlus,
			onClick: props.onOpenSideChat,
		},
		{
			key: "browser",
			title: "Browser",
			description: "Open a website",
			icon: Globe2,
			onClick: () => props.onSelectTab("browser"),
		},
		{
			key: "diff",
			title: "Review",
			description: "Diff, commit, push, and PR",
			icon: GitBranch,
			onClick: () => props.onSelectTab("diff"),
		},
		{
			key: "terminal",
			title: "Terminal",
			description: "Start an interactive shell",
			icon: TerminalSquare,
			onClick: props.onOpenTerminal,
		},
	] as const;
	return h.section.class(classes(demoStyles.reset, styles.section313)).children(
		h.div.class(classes(demoStyles.reset, styles.div314)).children(
			cards.map((card) => {
				const selected = card.key !== "side-chat" && props.activeTab === card.key;
				return h.button
					.key(card.key)
					.class(
						classes(
							demoStyles.reset,
							demoStyles.controlReset,
							styles.launcherCard,
							selected ? styles.launcherSelected : styles.launcherIdle,
						),
					)
					.attrs({ type: "button" })
					.on("click", () => card.onClick())
					.children(
						card.icon(h, {}).class(classes(demoStyles.reset, styles.icon329, styles.launcherIcon)),
						h.span
							.class(classes(demoStyles.reset, styles.span330))
							.children(
								h.span.class(classes(demoStyles.reset, styles.span331)).children(card.title),
								h.span.class(classes(demoStyles.reset, styles.span334)).children(card.description),
							),
					);
			}),
		),
	);
}
