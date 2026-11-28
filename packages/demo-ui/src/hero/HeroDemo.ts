import { Command, Component, Mount, UiSchema } from "@effect/ui";
import { Html } from "@effect/ui/html";
import { Effect, Queue, Schema, Stream } from "effect";
import * as stylex from "@stylexjs/stylex";
import { styles } from "./HeroDemo.styles.ts";
import { demoStyles, lightTheme } from "../styles/demo-root.styles.ts";
import { ArrowUp, ChevronDown, Plus } from "../ui/icon-registry.ts";
import { AgentChatPaneHeader } from "../workbench/agent-chat-pane-header.ts";
import { AgentComposerStatusBar } from "../workbench/agent-composer-status-bar.ts";
import { AgentComposerTextArea } from "../workbench/agent-composer-textarea.ts";
import { ComputerStatusPanel } from "../workbench/computer-status-panel.ts";
import { AssistantMessageActions } from "../workbench/assistant-message-actions.ts";
import { ToolBlockView, type ToolBlock } from "../workbench/tool-block.ts";
import { UserMessage } from "../workbench/user-message.ts";
import { BlockDemoTabs } from "../hooks/block-demo-tabs.ts";
import {
	DEMO_MODEL,
	DEMO_PROMPT,
	DEMO_TOOLS,
	demoActivePath,
	demoDelay,
	demoOutput,
	demoReducer,
	demoStatus,
	finishedDemoState,
	initialDemoState,
	browserDemoClock,
	type DemoClock,
	type DemoState,
} from "../scenario/sequence.ts";
import { ComputerHeader, ComputerLauncherPanel, type ComputerTab } from "./computer-header.ts";
import { HeroDesktopSidebar } from "./desktop-sidebar.ts";
import { HeroFilesystemTree } from "./files-tree.ts";
import type { HeroTaskId } from "./projects-nav.ts";
import { HeroReviewPanel } from "./review-panel.ts";
import { classes } from "../ui/sx.ts";

type ChatMessage = { id: string; role: "user" | "assistant"; text: string };
type AgentModel = {
	id: string;
	name: string;
	provider: string;
	contextWindow: number;
	maxTokens: number;
	reasoning: boolean;
	vision: boolean;
	active: boolean;
};
type Project = {
	id: string;
	name: string;
	path: string;
	addedAt: string;
	exists: boolean;
	hasGit: boolean;
	branch: string;
};
type Session = {
	id: string;
	piSessionId: string;
	projectId: string;
	cwd: string;
	modelId: string;
	title: string;
	messages: ChatMessage[];
	status: "idle" | "starting" | "running";
	error: string;
	input: string;
	tokenStats: { read: number; write: number; current: number };
	contextUsage: { tokens: number; percent: number };
};

type HeroDemoModel = {
	demo: DemoState;
	pickedTab: ComputerTab | null;
	extraTabs: readonly ComputerTab[];
	panelOpen: boolean;
	activeTask: HeroTaskId;
	userFile: string | null;
	titles: Record<HeroTaskId, string>;
	drafts: Record<HeroTaskId, string>;
	followUps: Record<HeroTaskId, readonly ChatMessage[]>;
	followUpCount: number;
	userEditing: boolean;
	mobile: boolean;
	scale: number;
	clipRight: boolean;
	clipBottom: boolean;
	active: boolean;
	renderContents: boolean;
	lightScheme: boolean;
	reduceMotion: boolean;
};

const contextWindow = 202144;
const HERO_COMPUTER_WIDTH = 320;
const DEMO_WIDTH = 1392;
const DEMO_HEIGHT = 787;
const DEMO_FIT = 950;
const DEMO_MOBILE = 900;
const FOLLOW_UP_REPLY =
	"This is an interactive preview. Run Local Studio with your own files, tools, and local models.";

const demoMobileQuery = `(max-width: ${DEMO_MOBILE}px)`;

const HeroClock = Schema.declare<DemoClock>(
	(value): value is DemoClock =>
		typeof value === "object" &&
		value !== null &&
		"now" in value &&
		"timeout" in value &&
		"clear" in value,
);

const ChatMessageSchema = Schema.Struct({
	id: Schema.String,
	role: Schema.Literals(["user", "assistant"]),
	text: Schema.String,
});

const DemoStateSchema = Schema.Struct({
	playing: Schema.Boolean,
	phase: Schema.Literals(["select", "prompt", "load", "stream", "tool", "result", "done"]),
	promptChars: Schema.Number,
	modelSelected: Schema.Boolean,
	load: Schema.Number,
	streamChars: Schema.Number,
	toolsStarted: Schema.Number,
	toolsDone: Schema.Number,
	cpu: Schema.Number,
	gpu: Schema.Number,
	ram: Schema.Number,
	resultVisible: Schema.Boolean,
	reviewReady: Schema.Boolean,
});

const TaskTitles = Schema.Struct({ weekend: Schema.String, inbox: Schema.String });

const ComputerTabSchema = Schema.Literals([
	"status",
	"tools",
	"side-chat",
	"browser",
	"files",
	"diff",
	"terminal",
]);

const CloseableTabSchema = Schema.Literals([
	"tools",
	"side-chat",
	"browser",
	"files",
	"diff",
	"terminal",
]);

export const HeroDemoMessage = UiSchema.TaggedEnum({
	ChangedActive: { active: Schema.Boolean },
	ChangedReducedMotion: { reduce: Schema.Boolean },
	ChangedLightScheme: { light: Schema.Boolean },
	ChangedFrame: {
		mobile: Schema.Boolean,
		scale: Schema.Number,
		clipRight: Schema.Boolean,
		clipBottom: Schema.Boolean,
	},
	ChangedRenderContents: { render: Schema.Boolean },
	CompletedDemoWait: {},
	PickedTab: { tab: ComputerTabSchema },
	ClosedTab: { tab: CloseableTabSchema },
	PickedTerminalOwner: { ownerKey: Schema.String },
	ClosedTerminalOwner: { ownerKey: Schema.String },
	PickedLauncher: {},
	ToggledPanel: {},
	PickedTask: { task: Schema.Literals(["weekend", "inbox"]) },
	OpenedFile: { rel: Schema.String },
	RenamedTask: { title: Schema.String },
	ToggledRightPanel: {},
	PickedModel: {},
	UpdatedComposer: { value: Schema.String },
	PressedEnterInComposer: {},
	SentFollowUp: {},
});

export type HeroDemoMessageValue = Schema.Schema.Type<typeof HeroDemoMessage>;

type EnvironmentReport =
	| { readonly kind: "active"; readonly value: boolean }
	| { readonly kind: "reducedMotion"; readonly value: boolean }
	| { readonly kind: "lightScheme"; readonly value: boolean }
	| {
			readonly kind: "frame";
			readonly mobile: boolean;
			readonly scale: number;
			readonly clipRight: boolean;
			readonly clipBottom: boolean;
	  }
	| { readonly kind: "renderContents"; readonly value: boolean };

// One mount for the host section: activity, media queries, the frame measure,
// lazy render, and the wheel-to-page-scroll bridge. An element takes only one
// `onMount`.
const TrackHeroEnvironment = Mount.makeStream("TrackHeroEnvironment", {}, (node: HTMLElement) =>
	Stream.callback<EnvironmentReport>(
		Effect.fnUntraced(function* (queue) {
			const offer = (report: EnvironmentReport) => Queue.offerUnsafe(queue, report);
			const reducedQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
			const lightQuery = window.matchMedia("(prefers-color-scheme: light)");
			const mobileQuery = window.matchMedia(demoMobileQuery);
			const measure = () => {
				const mobile = mobileQuery.matches;
				const scale = mobile ? node.clientWidth / DEMO_FIT : 1;
				const tokens = getComputedStyle(document.documentElement);
				const pageWidth = Number.parseFloat(tokens.getPropertyValue("--page-width"));
				const gutter = Number.parseFloat(tokens.getPropertyValue("--page-gutter"));
				const centered = Math.min(pageWidth, window.innerWidth - gutter);
				offer({
					kind: "frame",
					mobile,
					scale,
					clipRight: centered < DEMO_WIDTH * scale - 1,
					clipBottom: node.clientHeight < DEMO_HEIGHT * scale - 1,
				});
			};
			const reduced = () => offer({ kind: "reducedMotion", value: reducedQuery.matches });
			const light = () => offer({ kind: "lightScheme", value: lightQuery.matches });
			const active = () => offer({ kind: "active", value: !document.hidden });
			const activeObserver = new IntersectionObserver(
				([entry]) => {
					offer({ kind: "active", value: Boolean(entry?.isIntersecting) && !document.hidden });
				},
				{ threshold: [0, 0.1] },
			);
			const contentsObserver = new IntersectionObserver(
				([entry]) => offer({ kind: "renderContents", value: entry?.isIntersecting ?? false }),
				{ rootMargin: "300px 0px" },
			);
			const scrollPage = (event: WheelEvent) => {
				if (event.ctrlKey || !event.cancelable) return;
				event.preventDefault();
				const unit =
					event.deltaMode === WheelEvent.DOM_DELTA_PAGE
						? window.innerHeight
						: event.deltaMode === WheelEvent.DOM_DELTA_LINE
							? 16
							: 1;
				window.scrollBy({
					top: event.deltaY * unit,
					left: event.deltaX * unit,
					behavior: "instant",
				});
			};
			activeObserver.observe(node);
			contentsObserver.observe(node);
			node.addEventListener("wheel", scrollPage, { passive: false });
			reducedQuery.addEventListener("change", reduced);
			lightQuery.addEventListener("change", light);
			mobileQuery.addEventListener("change", measure);
			document.addEventListener("visibilitychange", active);
			const resizeObserver = new ResizeObserver(measure);
			resizeObserver.observe(node);
			measure();
			reduced();
			light();
			offer({ kind: "renderContents", value: true });
			yield* Effect.addFinalizer(() =>
				Effect.sync(() => {
					activeObserver.disconnect();
					contentsObserver.disconnect();
					resizeObserver.disconnect();
					node.removeEventListener("wheel", scrollPage);
					reducedQuery.removeEventListener("change", reduced);
					lightQuery.removeEventListener("change", light);
					mobileQuery.removeEventListener("change", measure);
					document.removeEventListener("visibilitychange", active);
				}),
			);
			yield* Effect.never;
		}),
	),
);

// Command bodies can't reach props; init stores the clock it was given here.
let heroClock: DemoClock = browserDemoClock;

const WaitBeforeDemoAdvance = Command.make(
	"WaitBeforeDemoAdvance",
	{ args: Schema.Struct({ delay: Schema.Number }) },
	({ delay }) =>
		Effect.callback<HeroDemoMessageValue>((resume) => {
			const id = heroClock.timeout(
				() => resume(Effect.succeed(HeroDemoMessage.CompletedDemoWait())),
				delay,
			);
			return Effect.sync(() => {
				heroClock.clear(id);
			});
		}),
);

const armDemoWait = (model: HeroDemoModel) =>
	WaitBeforeDemoAdvance.make({ delay: demoDelay(model.demo) });

const ScrollTimelineToEdge = Command.make(
	"ScrollTimelineToEdge",
	{
		args: Schema.Struct({
			active: Schema.Boolean,
			submitted: Schema.Boolean,
			anchored: Schema.Boolean,
			smooth: Schema.Boolean,
		}),
	},
	({ active, submitted, anchored, smooth }) =>
		Effect.sync(() => {
			const scroller = document.querySelector<HTMLElement>("[data-timeline-scroller]");
			if (!active || !scroller || !submitted) return;
			if (anchored) {
				const toolCalls = scroller.querySelectorAll<HTMLElement>("[data-tool-call]");
				const anchor = toolCalls.item(Math.max(0, toolCalls.length - 2));
				if (anchor) {
					scroller.scrollTo({ top: Math.max(0, anchor.offsetTop - 12) });
					return;
				}
			}
			scroller.scrollTo({ top: scroller.scrollHeight, behavior: smooth ? "smooth" : "auto" });
		}),
);

const scrollArgs = (model: HeroDemoModel) => ({
	active: model.active,
	submitted: isSubmitted(model),
	anchored: model.demo.resultVisible && model.followUps[model.activeTask].length === 0,
	smooth: !(model.reduceMotion || model.demo.phase === "stream" || model.demo.phase === "tool"),
});

const demoModel: AgentModel = {
	id: "qwen38-27b",
	name: DEMO_MODEL,
	provider: "local-studio",
	contextWindow,
	maxTokens: contextWindow,
	reasoning: true,
	vision: false,
	active: true,
};

const demoProject: Project = {
	id: "home",
	name: "Home",
	path: "/Users/sero/Home",
	addedAt: "2026-08-01",
	exists: true,
	hasGit: true,
	branch: "main",
};

const emptyTerminals = { owners: [], activeOwnerKey: null };

const inboxMessages: ChatMessage[] = [
	{
		id: "inbox-user",
		role: "user",
		text: "Turn the unread school emails into one checklist for Monday. Don't reply to anyone.",
	},
	{
		id: "inbox-assistant",
		role: "assistant",
		text: "Monday is clear: return the library book, sign the museum form, and pack trainers for PE. I saved the checklist locally and sent nothing.",
	},
];

const COMPUTER_TAB_ORDER: ComputerTab[] = [
	"status",
	"files",
	"diff",
	"tools",
	"browser",
	"terminal",
	"side-chat",
];

const isWeekend = (model: HeroDemoModel): boolean => model.activeTask === "weekend";
const isSubmitted = (model: HeroDemoModel): boolean =>
	!isWeekend(model) || (model.demo.phase !== "select" && model.demo.phase !== "prompt");
const shouldPlay = (model: HeroDemoModel): boolean =>
	model.active &&
	isWeekend(model) &&
	model.demo.playing &&
	model.demo.phase !== "done" &&
	!model.reduceMotion;
const autoPrompt = (model: HeroDemoModel): boolean =>
	isWeekend(model) && !isSubmitted(model) && !model.userEditing;
const composerValue = (model: HeroDemoModel): string =>
	autoPrompt(model) ? DEMO_PROMPT.slice(0, model.demo.promptChars) : model.drafts[model.activeTask];

function userMessage(): ChatMessage {
	return { id: "user-1", role: "user", text: DEMO_PROMPT };
}

function toolBlocksFor(state: DemoState): ToolBlock[] {
	return DEMO_TOOLS.slice(0, state.toolsStarted).map((tool, index) => ({
		id: tool.id,
		name: tool.name,
		status: index < state.toolsDone ? "done" : "running",
		args: tool.args,
		resultText: index < state.toolsDone ? tool.resultText : undefined,
	}));
}

function demoSession(
	state: DemoState,
	submitted: boolean,
	task: HeroTaskId,
	title: string,
	extras: readonly ChatMessage[],
): Session {
	const inbox = task === "inbox";
	const base = inbox ? inboxMessages : submitted ? [userMessage()] : [];
	return {
		id: inbox ? "session-inbox" : "session-weekend",
		piSessionId: inbox ? "pi-inbox" : "pi-weekend",
		projectId: demoProject.id,
		cwd: demoProject.path,
		modelId: demoModel.id,
		title,
		messages: [...base, ...extras],
		status:
			inbox || state.phase === "done"
				? "idle"
				: state.phase === "load"
					? "starting"
					: submitted
						? "running"
						: "idle",
		error: "",
		input: "",
		tokenStats: {
			read: inbox ? 900 : 1800 + state.toolsDone * 400,
			write: inbox ? 280 : 600 + state.toolsDone * 180,
			current: inbox || state.resultVisible ? 2400 : submitted ? 900 : 0,
		},
		contextUsage: {
			tokens: inbox || state.resultVisible ? 2400 : submitted ? 900 : 0,
			percent: inbox || state.resultVisible ? 2 : 1,
		},
	};
}

export const HeroDemoDef = Html.component({
	name: "HeroDemo",
	model: Schema.Struct({
		demo: DemoStateSchema,
		pickedTab: Schema.Union([ComputerTabSchema, Schema.Null]),
		extraTabs: Schema.Array(ComputerTabSchema),
		panelOpen: Schema.Boolean,
		activeTask: Schema.Literals(["weekend", "inbox"]),
		userFile: Schema.Union([Schema.String, Schema.Null]),
		titles: TaskTitles,
		drafts: TaskTitles,
		followUps: Schema.Struct({
			weekend: Schema.Array(ChatMessageSchema),
			inbox: Schema.Array(ChatMessageSchema),
		}),
		followUpCount: Schema.Number,
		userEditing: Schema.Boolean,
		mobile: Schema.Boolean,
		scale: Schema.Number,
		clipRight: Schema.Boolean,
		clipBottom: Schema.Boolean,
		active: Schema.Boolean,
		renderContents: Schema.Boolean,
		lightScheme: Schema.Boolean,
		reduceMotion: Schema.Boolean,
	}),
	props: Schema.Struct({
		clock: Schema.optional(HeroClock),
		repositoryUrl: Schema.String,
	}),
	message: HeroDemoMessage,
}).make({
	init: ($) => {
		heroClock = $.props.clock ?? browserDemoClock;
		return {
			demo: initialDemoState,
			pickedTab: null,
			extraTabs: [],
			panelOpen: true,
			activeTask: "weekend",
			userFile: null,
			titles: { weekend: "Maya's birthday weekend", inbox: "Monday family reset" },
			drafts: { weekend: "", inbox: "" },
			followUps: { weekend: [], inbox: [] },
			followUpCount: 0,
			userEditing: false,
			mobile: false,
			scale: 1,
			clipRight: false,
			clipBottom: false,
			active: false,
			renderContents: true,
			lightScheme: false,
			reduceMotion: false,
		};
	},
	update: {
		ChangedActive: ($, { active }) => {
			const model: HeroDemoModel = { ...$.model, active };
			return $.evolve({ active }).run(
				shouldPlay(model)
					? armDemoWait(model)
					: ScrollTimelineToEdge.make(scrollArgs(model)).pipe(Command.asNoop),
			);
		},
		ChangedReducedMotion: ($, { reduce }) => {
			if (reduce && $.model.demo.phase !== "done") {
				const model: HeroDemoModel = { ...$.model, reduceMotion: true, demo: finishedDemoState };
				return $.evolve({ reduceMotion: true, demo: finishedDemoState }).run(
					ScrollTimelineToEdge.make(scrollArgs(model)).pipe(Command.asNoop),
				);
			}
			const model: HeroDemoModel = { ...$.model, reduceMotion: reduce };
			return shouldPlay(model)
				? $.evolve({ reduceMotion: reduce }).run(armDemoWait(model))
				: $.evolve({ reduceMotion: reduce });
		},
		ChangedLightScheme: ($, { light }) => $.evolve({ lightScheme: light }),
		ChangedFrame: ($, { mobile, scale, clipRight, clipBottom }) =>
			$.evolve({ mobile, scale, clipRight, clipBottom }),
		ChangedRenderContents: ($, { render }) => $.evolve({ renderContents: render }),
		CompletedDemoWait: ($) => {
			if (!shouldPlay($.model)) return $.model;
			const demo = demoReducer($.model.demo, { type: "advance" });
			const model: HeroDemoModel = { ...$.model, demo };
			return $.evolve({ demo }).run(
				shouldPlay(model)
					? armDemoWait(model)
					: ScrollTimelineToEdge.make(scrollArgs(model)).pipe(Command.asNoop),
			);
		},
		PickedTab: ($, { tab }) => {
			const extraTabs = $.model.extraTabs.includes(tab)
				? $.model.extraTabs
				: [...$.model.extraTabs, tab];
			return $.evolve({ panelOpen: true, pickedTab: tab, extraTabs });
		},
		ClosedTab: ($, { tab }) => {
			const extraTabs = $.model.extraTabs.filter((item) => item !== tab);
			const pickedTab = $.model.pickedTab === tab ? "status" : $.model.pickedTab;
			return $.evolve({ extraTabs, pickedTab });
		},
		PickedTerminalOwner: ($) => $.model,
		ClosedTerminalOwner: ($) => $.model,
		PickedLauncher: ($) => {
			const extraTabs: readonly ComputerTab[] = $.model.extraTabs.includes("tools")
				? $.model.extraTabs
				: [...$.model.extraTabs, "tools"];
			return $.evolve({ panelOpen: true, pickedTab: "tools", extraTabs });
		},
		ToggledPanel: ($) => $.evolve({ panelOpen: false }),
		PickedTask: ($, { task }) => {
			const demo =
				task === "inbox"
					? demoReducer($.model.demo, { type: "pause" })
					: $.model.demo.phase !== "done"
						? demoReducer($.model.demo, { type: "play" })
						: $.model.demo;
			const pickedTab = task === "inbox" ? ("status" as ComputerTab) : null;
			const model: HeroDemoModel = {
				...$.model,
				activeTask: task,
				pickedTab,
				panelOpen: true,
				demo,
			};
			return $.evolve({ activeTask: task, pickedTab, panelOpen: true, demo }).run(
				shouldPlay(model)
					? armDemoWait(model)
					: ScrollTimelineToEdge.make(scrollArgs(model)).pipe(Command.asNoop),
			);
		},
		OpenedFile: ($, { rel }) => $.evolve({ pickedTab: "files", userFile: rel }),
		RenamedTask: ($, { title }) => {
			const trimmed = title.trim();
			if (!trimmed) return $.model;
			return $.evolve({ titles: { ...$.model.titles, [$.model.activeTask]: trimmed } });
		},
		ToggledRightPanel: ($) => $.evolve({ panelOpen: !$.model.panelOpen }),
		PickedModel: ($) => {
			if ($.model.demo.phase !== "select") return $.model;
			const demo = demoReducer($.model.demo, { type: "advance" });
			const model: HeroDemoModel = { ...$.model, demo };
			return $.evolve({ demo }).run(
				shouldPlay(model)
					? armDemoWait(model)
					: ScrollTimelineToEdge.make(scrollArgs(model)).pipe(Command.asNoop),
			);
		},
		UpdatedComposer: ($, { value }) => {
			const pause =
				isWeekend($.model) && !$.model.userEditing
					? { userEditing: true, demo: demoReducer($.model.demo, { type: "pause" }) }
					: {};
			return $.evolve({ ...pause, drafts: { ...$.model.drafts, [$.model.activeTask]: value } });
		},
		PressedEnterInComposer: ($) => {
			const text = composerValue($.model).trim();
			if (!text || autoPrompt($.model)) return $.model;
			const id = $.model.followUpCount + 1;
			const task = $.model.activeTask;
			const extras: readonly ChatMessage[] = [
				...$.model.followUps[task],
				{ id: `user-extra-${id}`, role: "user", text },
				{ id: `assistant-extra-${id}`, role: "assistant", text: FOLLOW_UP_REPLY },
			];
			return $.evolve({
				followUpCount: id,
				followUps: { ...$.model.followUps, [task]: extras },
				drafts: { ...$.model.drafts, [task]: "" },
			}).run(
				ScrollTimelineToEdge.make(
					scrollArgs({
						...$.model,
						followUpCount: id,
						followUps: { ...$.model.followUps, [task]: extras },
					}),
				).pipe(Command.asNoop),
			);
		},
		SentFollowUp: ($) => {
			const text = composerValue($.model).trim();
			if (!text || autoPrompt($.model)) return $.model;
			const id = $.model.followUpCount + 1;
			const task = $.model.activeTask;
			const extras: readonly ChatMessage[] = [
				...$.model.followUps[task],
				{ id: `user-extra-${id}`, role: "user", text },
				{ id: `assistant-extra-${id}`, role: "assistant", text: FOLLOW_UP_REPLY },
			];
			return $.evolve({
				followUpCount: id,
				followUps: { ...$.model.followUps, [task]: extras },
				drafts: { ...$.model.drafts, [task]: "" },
			}).run(
				ScrollTimelineToEdge.make(
					scrollArgs({
						...$.model,
						followUpCount: id,
						followUps: { ...$.model.followUps, [task]: extras },
					}),
				).pipe(Command.asNoop),
			);
		},
	},
	view: (h, model) => HeroDemoView(h, model, h.props.repositoryUrl),
});

type HeroH = Html.H<HeroDemoMessageValue>;

function HeroDemoView(h: HeroH, model: HeroDemoModel, repositoryUrl: string) {
	const { demo } = model;
	const weekendTask = isWeekend(model);
	const submitted = isSubmitted(model);
	const output = demoOutput(demo);
	const running = weekendTask && submitted && !demo.resultVisible && demo.phase !== "done";
	const tools = toolBlocksFor(demo);
	const title = model.titles[model.activeTask];
	const extras = model.followUps[model.activeTask];
	const messages: readonly ChatMessage[] | null = weekendTask
		? null
		: [...inboxMessages, ...extras];
	const value = composerValue(model);
	const openFile = model.userFile ?? demoActivePath(demo);
	const tab: ComputerTab =
		model.pickedTab ??
		(demo.reviewReady && weekendTask
			? "diff"
			: demo.toolsStarted > 0 && weekendTask
				? "files"
				: "status");
	const openTabs = COMPUTER_TAB_ORDER.filter(
		(item) =>
			item === "status" ||
			(item === "files" && (demo.toolsStarted > 0 || model.extraTabs.includes("files"))) ||
			(item === "diff" && (demo.reviewReady || model.extraTabs.includes("diff"))) ||
			model.extraTabs.includes(item),
	);
	const sendDisabled = !value.trim() || autoPrompt(model);
	const gitSummary = {
		isRepo: true,
		branch: "main",
		additions: demo.reviewReady ? 12 : 0,
		deletions: 0,
		statusCount: demo.reviewReady ? 1 : 0,
	};
	const timelineChildren = messages
		? StaticThread(h, { messages, repositoryUrl })
		: [
				...ScenarioThread(h, { output, resultVisible: demo.resultVisible, running, tools }),
				...(extras.length > 0
					? StaticThread(h, { lead: false, messages: extras, repositoryUrl })
					: []),
			];
	const sectionClasses = [
		classes(demoStyles.reset, demoStyles.root),
		model.lightScheme ? (stylex.props(lightTheme).className ?? "") : "",
		model.lightScheme ? classes(demoStyles.lightScheme) : "",
		model.mobile ? classes(demoStyles.mobile) : "",
		model.clipRight ? classes(demoStyles.clipRight) : "",
		model.clipBottom ? classes(demoStyles.clipBottom) : "",
	]
		.filter((name) => name !== "")
		.join(" ");
	return h.section
		.class(sectionClasses)
		.onMount(
			TrackHeroEnvironment().pipe(
				Mount.map((report) => {
					switch (report.kind) {
						case "active":
							return HeroDemoMessage.ChangedActive({ active: report.value });
						case "reducedMotion":
							return HeroDemoMessage.ChangedReducedMotion({ reduce: report.value });
						case "lightScheme":
							return HeroDemoMessage.ChangedLightScheme({ light: report.value });
						case "frame":
							return HeroDemoMessage.ChangedFrame({
								mobile: report.mobile,
								scale: report.scale,
								clipRight: report.clipRight,
								clipBottom: report.clipBottom,
							});
						case "renderContents":
							return HeroDemoMessage.ChangedRenderContents({ render: report.value });
					}
				}),
			),
		)
		.attrs({
			"data-theme": model.lightScheme ? "zai-light" : "zai-dark",
			"data-phase": demo.phase,
			"data-active": model.active ? "true" : "false",
			"data-task": model.activeTask,
			...(model.mobile ? { "data-mobile": "true" } : {}),
			...(model.clipRight ? { "data-clip-right": "true" } : {}),
			...(model.clipBottom ? { "data-clip-bottom": "true" } : {}),
			"aria-label": "Local Studio workbench",
			...(model.mobile ? { inert: "" } : {}),
		})
		.children(
			h.p
				.class(classes(demoStyles.reset, styles.p504))
				.attrs({ role: "status" })
				.children(demoStatus(demo)),
			h.div
				.attrs({ "data-demo-viewport": "" })
				.onMount(BlockDemoTabs().pipe(Mount.map(() => Component.noop)))
				.class(
					classes(
						demoStyles.reset,
						styles.demoViewport,
						demoStyles.viewport,
						demoStyles.viewportHeight(model.mobile ? DEMO_HEIGHT * model.scale : DEMO_HEIGHT),
					),
				)
				.children(
					model.renderContents
						? h.div
								.attrs({ "data-demo-app": "" })
								.class(
									classes(
										demoStyles.reset,
										styles.demoApp,
										demoStyles.app,
										demoStyles.heroAppTransform(model.mobile, model.scale),
									),
								)
								.children(
									HeroDesktopSidebar(h, {
										mobile: model.mobile,
										activeTask: model.activeTask,
										onSelectTask: (task) => HeroDemoMessage.PickedTask({ task }),
										titles: model.titles,
									}),
									h.div
										.attrs({ "data-no-topbar": "true" })
										.class(classes(demoStyles.reset, styles.div520))
										.children(
											h.div.class(classes(demoStyles.reset, styles.div522)).children(
												h.div.class(classes(demoStyles.reset, styles.div523)).children(
													h.section.class(classes(demoStyles.reset, styles.section524)).children(
														AgentChatPaneHeader(h, {
															props: {
																title,
																rightPanelOpen: model.panelOpen,
															},
															onEmit: {
																RequestedRename: ({ title: next }) =>
																	HeroDemoMessage.RenamedTask({ title: next }),
																RequestedTogglePanel: () => HeroDemoMessage.ToggledRightPanel(),
															},
														}),
														submitted
															? h.div.class(classes(demoStyles.reset, styles.div532)).children(
																	h.div
																		.attrs({ "data-timeline-scroller": "" })
																		.class(
																			classes(
																				demoStyles.reset,
																				styles.agentChatScroller,
																				demoStyles.chatScroller,
																				model.mobile && demoStyles.hiddenOverflow,
																			),
																		)
																		.children(
																			h.div
																				.attrs({ "data-timeline-list": "" })
																				.class(
																					classes(
																						demoStyles.reset,
																						styles.agentThreadShell,
																						demoStyles.threadShell,
																					),
																				)
																				.children(
																					...timelineChildren,
																					h.div
																						.attrs({ "aria-hidden": "true" })
																						.class(classes(demoStyles.reset, styles.div561)),
																				),
																		),
																)
															: h.div
																	.class(classes(demoStyles.reset, styles.div566))
																	.children(
																		h.div
																			.class(classes(demoStyles.reset, styles.agentThreadShell2))
																			.children(
																				h.div
																					.class(classes(demoStyles.reset, styles.div568))
																					.children(
																						h.p
																							.class(classes(demoStyles.reset, styles.p569))
																							.children(
																								"A dream is something you build for yourself.",
																							),
																						h.p
																							.class(classes(demoStyles.reset, styles.p572))
																							.children("Just talk to it."),
																					),
																			),
																	),
														h.form
															.on("submit", () => HeroDemoMessage.SentFollowUp(), {
																preventDefault: true,
															})
															.class(classes(demoStyles.reset, styles.element584))
															.children(
																h.div
																	.class(
																		classes(
																			demoStyles.reset,
																			styles.agentComposerBox,
																			demoStyles.composer,
																		),
																	)
																	.children(
																		h.label
																			.class(classes(demoStyles.reset, styles.p504))
																			.attrs({ for: "hero-demo-composer" })
																			.children("Message"),
																		AgentComposerTextArea(h, {
																			props: {
																				value,
																				placeholder: submitted
																					? "Ask for follow-up changes, e.g. add tests…"
																					: "Describe a task, e.g. plan a weekend…",
																			},
																			onEmit: {
																				UpdatedComposer: ({ value: next }) =>
																					HeroDemoMessage.UpdatedComposer({ value: next }),
																				PressedEnter: () =>
																					HeroDemoMessage.PressedEnterInComposer(),
																			},
																		}),
																		h.div.class(classes(demoStyles.reset, styles.div611)).children(
																			h.button
																				.class(
																					classes(
																						demoStyles.reset,
																						demoStyles.controlReset,
																						styles.button614,
																					),
																				)
																				.attrs({
																					type: "button",
																					"aria-label": "Attach files",
																					title: "Attach files (or paste/drop into composer)",
																				})
																				.children(
																					Plus(h, { strokeWidth: 1.75 }).class(
																						classes(
																							demoStyles.reset,
																							styles.plus618,
																							styles.iconScale,
																						),
																					),
																				),
																			h.div
																				.class(classes(demoStyles.reset, styles.div620))
																				.children(
																					h.button
																						.class(
																							classes(
																								demoStyles.reset,
																								demoStyles.controlReset,
																								styles.button624,
																							),
																						)
																						.attrs({
																							type: "button",
																							"aria-label": `Model: ${
																								demo.modelSelected || !weekendTask
																									? DEMO_MODEL
																									: "Select model"
																							}`,
																						})
																						.on("click", () => HeroDemoMessage.PickedModel())
																						.children(
																							h.span
																								.class(classes(demoStyles.reset, styles.span628))
																								.attrs({ translate: "no" })
																								.children(
																									demo.modelSelected || !weekendTask
																										? DEMO_MODEL
																										: "Select model",
																								),
																							ChevronDown(h, {}).class(
																								classes(
																									demoStyles.reset,
																									styles.chevrondown635,
																									styles.iconScale,
																								),
																							),
																						),
																					h.button
																						.class(
																							classes(
																								demoStyles.reset,
																								demoStyles.controlReset,
																								styles.button640,
																							),
																						)
																						.attrs({
																							type: "submit",
																							"aria-label": "Send",
																							...(sendDisabled ? {} : { title: "Send (Enter)" }),
																						})
																						.disabled(sendDisabled)
																						.children(
																							ArrowUp(h, {}).class(
																								classes(
																									demoStyles.reset,
																									styles.arrowup644,
																									styles.iconScale,
																								),
																							),
																						),
																				),
																		),
																	),
																AgentComposerStatusBar(h, {
																	props: {
																		cwd: demoProject.path,
																		gitBranch: "main",
																		gitSummary,
																		currentContextTokens:
																			demo.resultVisible || !weekendTask ? 2400 : 0,
																		contextWindow,
																	},
																	onEmit: {
																		RequestedOpenStatus: () =>
																			HeroDemoMessage.PickedTab({ tab: "status" }),
																		RequestedOpenDiff: () =>
																			HeroDemoMessage.PickedTab({ tab: "diff" }),
																	},
																}),
															),
													),
													HeroComputerPanel(h, { model, tab, openTabs, openFile }),
												),
											),
										),
								)
						: [],
				),
		);
}

function HeroComputerPanel(
	h: HeroH,
	options: {
		model: HeroDemoModel;
		tab: ComputerTab;
		openTabs: ComputerTab[];
		openFile: string | null;
	},
) {
	const { model, tab, openTabs, openFile } = options;
	const { demo } = model;
	const weekendTask = isWeekend(model);
	if (!model.panelOpen) return [];
	return [
		h.aside
			.attrs({ "data-computer-panel": "" })
			.class(
				classes(
					demoStyles.reset,
					styles.agentComputerPanel,
					demoStyles.fixedWidth(HERO_COMPUTER_WIDTH),
				),
			)
			.children(
				ComputerHeader(h, {
					key: "computer-header",
					props: { tab, openTabs, terminalState: emptyTerminals },
					onEmit: {
						PickedTab: ({ tab: next }) => HeroDemoMessage.PickedTab({ tab: next }),
						ClosedTab: ({ tab: closing }) => HeroDemoMessage.ClosedTab({ tab: closing }),
						PickedTerminalOwner: () => undefined,
						ClosedTerminalOwner: () => undefined,
						PickedLauncher: () => HeroDemoMessage.PickedTab({ tab: "tools" }),
						ToggledPanel: () => HeroDemoMessage.ToggledPanel(),
					},
				}),
				tab === "status"
					? ComputerStatusPanel(h, {
							activeProject: demoProject,
							activeModel: demo.modelSelected || !weekendTask ? demoModel : null,
							focusedSession: demoSession(
								demo,
								isSubmitted(model),
								model.activeTask,
								model.titles[model.activeTask],
								model.followUps[model.activeTask],
							),
						})
					: [],
				tab === "tools"
					? ComputerLauncherPanel(h, {
							activeTab: tab,
							onOpenSideChat: () => HeroDemoMessage.PickedTab({ tab: "side-chat" }),
							onOpenTerminal: () => HeroDemoMessage.PickedTab({ tab: "terminal" }),
							onSelectTab: (next: ComputerTab) => HeroDemoMessage.PickedTab({ tab: next }),
						})
					: [],
				tab === "files"
					? HeroFilesystemTree(h, {
							openFile,
							onOpenFile: (rel) => HeroDemoMessage.OpenedFile({ rel }),
						})
					: [],
				tab === "diff" ? HeroReviewPanel(h, { ready: demo.reviewReady }) : [],
				tab === "browser"
					? h.div
							.class(classes(demoStyles.reset, styles.div738))
							.children(
								h.div
									.class(classes(demoStyles.reset, styles.div739))
									.children(
										h.div.class(classes(demoStyles.reset, styles.div740)).children("Trip research"),
										h.div
											.class(classes(demoStyles.reset, styles.div743))
											.children(
												"Saturday stays dry until 16:00. Rydal Water to Grasmere keeps the route under two hours.",
											),
									),
							)
					: [],
				tab === "terminal"
					? h.section.class(classes(demoStyles.reset, styles.section751)).children("Home shell")
					: [],
				tab === "side-chat"
					? h.section.class(classes(demoStyles.reset, styles.section751)).children("Side chat")
					: [],
			),
	];
}

function ScenarioThread(
	h: HeroH,
	props: {
		output: string;
		resultVisible: boolean;
		running: boolean;
		tools: ToolBlock[];
	},
) {
	return [
		h.div
			.attrs({ "data-timeline-message-id": "user-1" })
			.class(classes(demoStyles.reset, styles.div787))
			.children(UserMessage(h, { message: userMessage() })),
		props.tools.map((tool) =>
			h.div
				.key(tool.id)
				.class(classes(demoStyles.reset, styles.div791))
				.children(ToolBlockView(h, { props: { block: tool } })),
		),
		props.output.length > 0 || props.resultVisible
			? h.div
					.attrs({
						"data-timeline-message-id": "assistant-1",
						"aria-live": "polite",
						"aria-atomic": "false",
					})
					.class(classes(demoStyles.reset, styles.div796))
					.children(
						h.article.class(classes(demoStyles.reset, styles.article797)).children(
							h.div
								.attrs({ "data-chat-markdown": "" })
								.class(classes(demoStyles.reset, styles.chatMarkdown, demoStyles.chatMarkdown))
								.children(props.output),
							props.resultVisible
								? AssistantMessageActions(h, { props: { copyText: props.output } })
								: [],
						),
					)
			: props.running
				? h.div
						.class(classes(demoStyles.reset, styles.div805))
						.attrs({ role: "status", "aria-live": "polite" })
						.children(
							h.span
								.class(classes(demoStyles.reset, styles.codexShimmerText, demoStyles.shimmerText))
								.children("Thinking"),
						)
				: [],
	];
}

function StaticThread(
	h: HeroH,
	props: { messages: readonly ChatMessage[]; lead?: boolean; repositoryUrl: string },
) {
	const lead = props.lead ?? true;
	return props.messages.map((message, index) =>
		h.div
			.key(message.id)
			.class(
				classes(
					demoStyles.reset,
					lead && index === 0 ? styles.leadMessage : styles.timelineMessage,
				),
			)
			.attrs({ "data-timeline-message-id": message.id })
			.children(
				message.role === "user"
					? UserMessage(h, { message })
					: h.article.class(classes(demoStyles.reset, styles.article797)).children(
							h.div
								.attrs({ "data-chat-markdown": "" })
								.class(classes(demoStyles.reset, styles.chatMarkdown, demoStyles.chatMarkdown))
								.children(message.text),
							message.id.startsWith("assistant-extra-")
								? h.a
										.attrs({ href: props.repositoryUrl, target: "_blank", rel: "noreferrer" })
										.class(classes(demoStyles.reset, styles.a844))
										.children(
											h.span
												.class(classes(demoStyles.reset))
												.children("Open Local Studio on GitHub"),
											h.span
												.attrs({ "aria-hidden": "true" })
												.class(classes(demoStyles.reset, styles.span847))
												.children("↗"),
										)
								: [],
							AssistantMessageActions(h, { props: { copyText: message.text } }),
						),
			),
	);
}

export type HeroDemoMessageOf =
	| ReturnType<typeof HeroDemoMessage.PickedTask>
	| ReturnType<typeof HeroDemoMessage.OpenedFile>;

export const HeroDemo = HeroDemoDef;
export type HeroDemoProps = {
	clock?: DemoClock;
	repositoryUrl: string;
};
export default HeroDemo;
