import { Html } from "@effect/ui/html";
import { classes } from "../ui/sx.ts";
import { demoStyles } from "../styles/demo-root.styles.ts";
import { theme } from "./native-theme.stylex.ts";
import { styles } from "./inbox-demo.styles.ts";
import { STORY_CROP } from "./demo-frame.ts";
import { DemoShell } from "./demo-shell.ts";

type ThreadStatus = {
	readonly glyph: string;
	readonly label: string;
	readonly color: string;
};

const statuses: Record<string, ThreadStatus> = {
	working: { glyph: "⌛", label: "Working", color: theme.working },
	approval: { glyph: "✋", label: "Approval", color: theme.warning },
	failed: { glyph: "✕", label: "Failed", color: theme.error },
	done: { glyph: "✓", label: "Done", color: theme.success },
};

const threads = [
	{
		title: "Fix flaky workspace tests",
		status: "working",
		age: "2m ago",
		shortcut: "⌘1",
		active: true,
	},
	{
		title: "Wire provider Test Connection",
		status: "approval",
		age: "14m ago",
		shortcut: "⌘2",
		active: false,
	},
	{
		title: "Migrate store to Rust core",
		status: "done",
		age: "1h ago",
		shortcut: "⌘3",
		active: false,
	},
	{
		title: "Rename LocalFleetSections",
		status: "done",
		age: "3h ago",
		shortcut: "⌘4",
		active: false,
	},
];

const DefaultStatus: ThreadStatus = { glyph: "✓", label: "Done", color: theme.success };

const ThreadRow = <M>(
	h: Html.H<M>,
	options: {
		readonly title: string;
		readonly status: string;
		readonly age: string;
		readonly shortcut: string;
		readonly active: boolean;
	},
) => {
	const status = statuses[options.status] ?? DefaultStatus;
	return h.div
		.class(classes(styles.threadRow, options.active && styles.threadRowActive))
		.children(
			h.span
				.class(classes(styles.statusGlyph, styles.statusBadge))
				.style({ color: status.color })
				.attr("title", status.label)
				.children(status.glyph),
			h.span
				.class(classes(styles.threadTitle, !options.active && styles.threadTitleDim))
				.children(options.title),
			h.span
				.class(classes(styles.threadMeta))
				.children(
					h.span
						.class(classes(styles.statusBadge))
						.style({ color: status.color })
						.children(status.label),
					h.span.children(options.age),
					h.span.class(classes(styles.shortcut)).children(options.shortcut),
				),
		);
};

export const InboxDemo = <M>(h: Html.H<M>) =>
	DemoShell(h, {
		props: { label: "Local Studio", scene: "inbox", crop: STORY_CROP },
		slots: {
			content: [
				h.div.class(classes(demoStyles.reset, styles.window)).children(
					h.aside
						.key("sidebar")
						.class(classes(demoStyles.reset, styles.sidebar))
						.children(
							h.div
								.key("header")
								.class(classes(demoStyles.reset, styles.sidebarHeader))
								.children(
									h.span.class(classes(demoStyles.reset, styles.sidebarTitle)).children("Inbox"),
									h.span
										.class(classes(demoStyles.reset, styles.newThreadButton))
										.children("New Thread"),
								),
							h.div
								.key("project")
								.class(classes(demoStyles.reset, styles.projectLabel))
								.children("local-studio"),
							h.div
								.key("threads")
								.class(classes(demoStyles.reset, styles.threadList))
								.children(threads.map((thread) => ThreadRow(h, thread))),
						),
					h.div
						.key("main")
						.class(classes(demoStyles.reset, styles.main))
						.children(
							h.div
								.key("toolbar")
								.class(classes(demoStyles.reset, styles.toolbar))
								.children(
									h.span
										.class(classes(demoStyles.reset, styles.threadPath))
										.children("local-studio"),
									h.span
										.class(classes(demoStyles.reset, styles.branch))
										.children("agent/fix-flaky-tests"),
									h.span
										.class(classes(demoStyles.reset, styles.rightPanelHint))
										.children("⌥⌘B Right Panel · ⌘J Terminal"),
								),
							h.div
								.key("timeline")
								.class(classes(demoStyles.reset, styles.timeline))
								.children(
									h.div
										.key("user")
										.class(classes(demoStyles.reset, styles.userMessage))
										.children(
											"Fix the flaky workspace tests and add a regression case for passivated workers.",
										),
									h.div
										.key("assistant")
										.class(classes(demoStyles.reset, styles.assistantBlock))
										.children(
											h.div
												.class(classes(demoStyles.reset, styles.thinking))
												.children(
													"Thinking · The retry timer never resets after a worker passivates…",
												),
											h.div
												.class(classes(demoStyles.reset, styles.assistantText))
												.children(
													"Root cause: stopSetup() detaches the pointer controller but leaves the retry timer armed. I'll reset it in the passivation path and add a regression test.",
												),
										),
									h.div
										.key("tool")
										.class(classes(demoStyles.reset, styles.toolRow))
										.children(
											h.span.class(classes(demoStyles.reset, styles.toolName)).children("⚙"),
											h.span
												.class(classes(demoStyles.reset, styles.toolSummary))
												.children("cargo test -p core workspace::threads"),
											h.span.class(classes(demoStyles.reset, styles.toolState)).children("✓ 1.2s"),
										),
									h.div
										.key("diff")
										.class(classes(demoStyles.reset, styles.diffRow))
										.children(
											h.span
												.class(classes(demoStyles.reset, styles.file))
												.children("core/src/workspace/threads.rs"),
											h.span.class(classes(demoStyles.reset, styles.additions)).children("+24"),
											h.span.class(classes(demoStyles.reset, styles.deletions)).children("−6"),
										),
								),
							h.div
								.key("composer")
								.class(classes(demoStyles.reset, styles.composer))
								.children(
									h.div
										.class(classes(demoStyles.reset, styles.composerInput))
										.children("Ask, paste, or point at a file… (⌘L)"),
									h.div
										.class(classes(demoStyles.reset, styles.composerStrip))
										.children(
											h.span
												.class(classes(demoStyles.reset, styles.modelPicker))
												.children("anthropic/claude-sonnet-4"),
											h.span.class(classes(demoStyles.reset, styles.stripLabel)).children("Status"),
											h.span
												.class(classes(demoStyles.reset, styles.stripValue))
												.children("Working"),
											h.span.class(classes(demoStyles.reset, styles.stripLabel)).children("Tokens"),
											h.span.class(classes(demoStyles.reset, styles.stripValue)).children("12.4K"),
											h.span
												.class(classes(demoStyles.reset, styles.stripLabel))
												.children("Context window"),
											h.span
												.class(classes(demoStyles.reset, styles.contextTrack))
												.children(h.span.class(classes(demoStyles.reset, styles.contextFill))),
											h.span.class(classes(demoStyles.reset, styles.send)).children("Send ⏎"),
										),
								),
						),
				),
			],
		},
	});
