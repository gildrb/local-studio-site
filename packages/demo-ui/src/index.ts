export {
	Activity,
	ArrowUp,
	Check,
	ChevronDown,
	ChevronLeft,
	ChevronRight,
	Clock,
	Cpu,
	Download,
	Eye,
	File,
	FolderTree,
	GitBranch,
	Globe2,
	MessageSquarePlus,
	Monitor,
	PanelLeftFilled,
	PanelRight,
	PanelRightFilled,
	Pause,
	Play,
	Plus,
	Search,
	Server,
	Settings,
	Smartphone,
	Sparkles,
	SquarePen,
	TerminalSquare,
	Zap,
	type IconComponent,
} from "./ui/icon-registry.ts";
export { CloseIcon, Folder, FolderOpen, GitBranchIcon } from "./ui/icons.ts";
export { NavItemDesktop } from "./shell/left-sidebar-nav.ts";
export { isRouteActive, tabs } from "./shell/left-sidebar-nav-model.ts";
export { TokenActivityHeatmap } from "./usage/token-activity-heatmap.ts";
export { AgentComposerTextArea } from "./workbench/agent-composer-textarea.ts";
export { fileTone } from "./files/filesystem-tree-model.ts";
export { AgentChatPaneHeader } from "./workbench/agent-chat-pane-header.ts";
export { AgentComposerStatusBar } from "./workbench/agent-composer-status-bar.ts";
export { UserMessage } from "./workbench/user-message.ts";
export { AssistantMessageActions } from "./workbench/assistant-message-actions.ts";
export { ToolBlockView } from "./workbench/tool-block.ts";
export { ComputerStatusPanel } from "./workbench/computer-status-panel.ts";

export {
	DEMO_PROMPT,
	DEMO_TOOLS,
	browserDemoClock,
	immediateDemoClock,
	demoReducer,
	finishedDemoState,
	initialDemoState,
	type DemoClock,
	type DemoAction,
	type DemoState,
} from "./scenario/sequence.ts";
