import type { Html } from "@effect/ui/html";
import type { IconOptions } from "./icons.ts";
import { CloseIcon, Folder, FolderOpen, GitBranchIcon } from "./icons.ts";
import { PanelLeftFilled, PanelRightFilled, PanelRightHollow } from "./panel-toggle-icons.ts";

export {
	CloseIcon,
	Folder,
	FolderOpen,
	GitBranchIcon,
	PanelLeftFilled,
	PanelRightFilled,
	PanelRightHollow,
};
export type { IconOptions };

/** An icon view function over an Effect UI builder. */
export type IconComponent = <M>(
	h: Html.H<M>,
	options?: IconOptions,
) => ReturnType<Html.H<M>["svg"]>;

// Tabler outline geometry (MIT).
const tabler =
	(paths: string[]) =>
	<M>(h: Html.H<M>, options: IconOptions = {}) => {
		const size = options.size ?? 24;
		const strokeWidth = options.strokeWidth ?? 2;
		const svg = h.svg
			.attrs({
				width: String(size),
				height: String(size),
				viewBox: "0 0 24 24",
				fill: "none",
				stroke: "currentColor",
				"stroke-width": String(strokeWidth),
				"stroke-linecap": "round",
				"stroke-linejoin": "round",
			})
			.attr("aria-hidden", "true")
			.children(paths.map((d) => h.path.attr("d", d)));
		return options.className === undefined ? svg : svg.class(options.className);
	};

export const Activity = tabler(["M3 12h4l3 8l4 -16l3 8h4"]);
export const ArrowUp = tabler(["M12 5l0 14", "M18 11l-6 -6", "M6 11l6 -6"]);
export const Boxes = tabler([
	"M7 16.5l-5 -3l5 -3l5 3v5.5l-5 3l0 -5.5",
	"M2 13.5v5.5l5 3",
	"M7 16.545l5 -3.03",
	"M17 16.5l-5 -3l5 -3l5 3v5.5l-5 3l0 -5.5",
	"M12 19l5 3",
	"M17 16.5l5 -3",
	"M12 13.5v-5.5l-5 -3l5 -3l5 3v5.5",
	"M7 5.03v5.455",
	"M12 8l5 -3",
]);
export const Brain = tabler([
	"M15.5 13a3.5 3.5 0 0 0 -3.5 3.5v1a3.5 3.5 0 0 0 7 0v-1.8",
	"M8.5 13a3.5 3.5 0 0 1 3.5 3.5v1a3.5 3.5 0 0 1 -7 0v-1.8",
	"M17.5 16a3.5 3.5 0 0 0 0 -7h-.5",
	"M19 9.3v-2.8a3.5 3.5 0 0 0 -7 0",
	"M6.5 16a3.5 3.5 0 0 1 0 -7h.5",
	"M5 9.3v-2.8a3.5 3.5 0 0 1 7 0v10",
]);
export const Check = tabler(["M5 12l5 5l10 -10"]);
export const ChevronDown = tabler(["M6 9l6 6l6 -6"]);
export const ChevronLeft = tabler(["M15 6l-6 6l6 6"]);
export const ChevronRight = tabler(["M9 6l6 6l-6 6"]);
export const Clock = tabler(["M3 12a9 9 0 1 0 18 0a9 9 0 0 0 -18 0", "M12 7v5l3 3"]);
export const Copy = tabler([
	"M7 9.667a2.667 2.667 0 0 1 2.667 -2.667h8.666a2.667 2.667 0 0 1 2.667 2.667v8.666a2.667 2.667 0 0 1 -2.667 2.667h-8.666a2.667 2.667 0 0 1 -2.667 -2.667l0 -8.666",
	"M4.012 16.737a2.005 2.005 0 0 1 -1.012 -1.737v-10c0 -1.1 .9 -2 2 -2h10c.75 0 1.158 .385 1.5 1",
]);
export const Cpu = tabler([
	"M5 6a1 1 0 0 1 1 -1h12a1 1 0 0 1 1 1v12a1 1 0 0 1 -1 1h-12a1 1 0 0 1 -1 -1l0 -12",
	"M9 9h6v6h-6l0 -6",
	"M3 10h2",
	"M3 14h2",
	"M10 3v2",
	"M14 3v2",
	"M21 10h-2",
	"M21 14h-2",
	"M14 21v-2",
	"M10 21v-2",
]);
export const Download = tabler([
	"M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2 -2v-2",
	"M7 11l5 5l5 -5",
	"M12 4l0 12",
]);
export const Eye = tabler([
	"M10 12a2 2 0 1 0 4 0a2 2 0 0 0 -4 0",
	"M21 12c-2.4 4 -5.4 6 -9 6c-3.6 0 -6.6 -2 -9 -6c2.4 -4 5.4 -6 9 -6c3.6 0 6.6 2 9 6",
]);
export const File = tabler([
	"M14 3v4a1 1 0 0 0 1 1h4",
	"M17 21h-10a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2h7l5 5v11a2 2 0 0 1 -2 2",
]);
export const Filter = tabler([
	"M4 4h16v2.172a2 2 0 0 1 -.586 1.414l-4.414 4.414v7l-6 2v-8.5l-4.48 -4.928a2 2 0 0 1 -.52 -1.345v-2.227",
]);
export const FolderTree = tabler([
	"M10 13a2 2 0 1 0 4 0a2 2 0 1 0 -4 0",
	"M12 15v4",
	"M5 4h4l3 3h7a2 2 0 0 1 2 2v8a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2v-11a2 2 0 0 1 2 -2",
]);
export const GitBranch = tabler([
	"M5 18a2 2 0 1 0 4 0a2 2 0 1 0 -4 0",
	"M5 6a2 2 0 1 0 4 0a2 2 0 1 0 -4 0",
	"M15 6a2 2 0 1 0 4 0a2 2 0 1 0 -4 0",
	"M7 8l0 8",
	"M9 18h6a2 2 0 0 0 2 -2v-5",
	"M14 14l3 -3l3 3",
]);
export const Globe2 = tabler([
	"M3 12a9 9 0 1 0 18 0a9 9 0 0 0 -18 0",
	"M3.6 9h16.8",
	"M3.6 15h16.8",
	"M11.5 3a17 17 0 0 0 0 18",
	"M12.5 3a17 17 0 0 1 0 18",
]);
export const Menu = tabler(["M4 6l16 0", "M4 12l16 0", "M4 18l16 0"]);
export const MessageSquarePlus = tabler([
	"M8 9h8",
	"M8 13h6",
	"M12.01 18.594l-4.01 2.406v-3h-2a3 3 0 0 1 -3 -3v-8a3 3 0 0 1 3 -3h12a3 3 0 0 1 3 3v5.5",
	"M16 19h6",
	"M19 16v6",
]);
export const Monitor = tabler([
	"M3 5a1 1 0 0 1 1 -1h16a1 1 0 0 1 1 1v10a1 1 0 0 1 -1 1h-16a1 1 0 0 1 -1 -1v-10",
	"M7 20h10",
	"M9 16v4",
	"M15 16v4",
]);
export const PanelRight = tabler([
	"M4 6a2 2 0 0 1 2 -2h12a2 2 0 0 1 2 2v12a2 2 0 0 1 -2 2h-12a2 2 0 0 1 -2 -2l0 -12",
	"M15 4l0 16",
]);
export const Pause = tabler([
	"M6 6a1 1 0 0 1 1 -1h2a1 1 0 0 1 1 1v12a1 1 0 0 1 -1 1h-2a1 1 0 0 1 -1 -1l0 -12",
	"M14 6a1 1 0 0 1 1 -1h2a1 1 0 0 1 1 1v12a1 1 0 0 1 -1 1h-2a1 1 0 0 1 -1 -1l0 -12",
]);
export const Play = tabler(["M7 4v16l13 -8l-13 -8"]);
export const Plus = tabler(["M12 5l0 14", "M5 12l14 0"]);
export const Search = tabler(["M3 10a7 7 0 1 0 14 0a7 7 0 1 0 -14 0", "M21 21l-6 -6"]);
export const Server = tabler([
	"M3 7a3 3 0 0 1 3 -3h12a3 3 0 0 1 3 3v2a3 3 0 0 1 -3 3h-12a3 3 0 0 1 -3 -3v-2",
	"M3 15a3 3 0 0 1 3 -3h12a3 3 0 0 1 3 3v2a3 3 0 0 1 -3 3h-12a3 3 0 0 1 -3 -3l0 -2",
	"M7 8l0 .01",
	"M7 16l0 .01",
]);
export const ServerCog = tabler([
	"M3 7a3 3 0 0 1 3 -3h12a3 3 0 0 1 3 3v2a3 3 0 0 1 -3 3h-12a3 3 0 0 1 -3 -3v-2",
	"M12 20h-6a3 3 0 0 1 -3 -3v-2a3 3 0 0 1 3 -3h10.5",
	"M16 18a2 2 0 1 0 4 0a2 2 0 1 0 -4 0",
	"M18 14.5v1.5",
	"M18 20v1.5",
	"M21.032 16.25l-1.299 .75",
	"M16.27 19l-1.3 .75",
	"M14.97 16.25l1.3 .75",
	"M19.733 19l1.3 .75",
	"M7 8v.01",
	"M7 16v.01",
]);
export const Settings = tabler([
	"M10.325 4.317c.426 -1.756 2.924 -1.756 3.35 0a1.724 1.724 0 0 0 2.573 1.066c1.543 -.94 3.31 .826 2.37 2.37a1.724 1.724 0 0 0 1.065 2.572c1.756 .426 1.756 2.924 0 3.35a1.724 1.724 0 0 0 -1.066 2.573c.94 1.543 -.826 3.31 -2.37 2.37a1.724 1.724 0 0 0 -2.572 1.065c-.426 1.756 -2.924 1.756 -3.35 0a1.724 1.724 0 0 0 -2.573 -1.066c-1.543 .94 -3.31 -.826 -2.37 -2.37a1.724 1.724 0 0 0 -1.065 -2.572c-1.756 -.426 -1.756 -2.924 0 -3.35a1.724 1.724 0 0 0 1.066 -2.573c-.94 -1.543 .826 -3.31 2.37 -2.37c1 .608 2.296 .07 2.572 -1.065",
	"M9 12a3 3 0 1 0 6 0a3 3 0 1 0 -6 0",
]);
export const Smartphone = tabler([
	"M6 5a2 2 0 0 1 2 -2h8a2 2 0 0 1 2 2v14a2 2 0 0 1 -2 2h-8a2 2 0 0 1 -2 -2v-14",
	"M11 4h2",
	"M12 17v.01",
]);
export const Sparkles = tabler([
	"M16 18a2 2 0 0 1 2 2a2 2 0 0 1 2 -2a2 2 0 0 1 -2 -2a2 2 0 0 1 -2 2m0 -12a2 2 0 0 1 2 2a2 2 0 0 1 2 -2a2 2 0 0 1 -2 -2a2 2 0 0 1 -2 2m-7 12a6 6 0 0 1 6 -6a6 6 0 0 1 -6 -6a6 6 0 0 1 -6 6a6 6 0 0 1 6 6",
]);
export const SquarePen = tabler([
	"M7 7h-1a2 2 0 0 0 -2 2v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2 -2v-1",
	"M20.385 6.585a2.1 2.1 0 0 0 -2.97 -2.97l-8.415 8.385v3h3l8.385 -8.415",
	"M16 5l3 3",
]);
export const Sun = tabler([
	"M8 12a4 4 0 1 0 8 0a4 4 0 1 0 -8 0",
	"M3 12h1m8 -9v1m8 8h1m-9 8v1m-6.4 -15.4l.7 .7m12.1 -.7l-.7 .7m0 11.4l.7 .7m-12.1 -.7l-.7 .7",
]);
export const Terminal = tabler(["M5 7l5 5l-5 5", "M12 19l7 0"]);
export const TerminalSquare = tabler([
	"M8 9l3 3l-3 3",
	"M13 15l3 0",
	"M3 6a2 2 0 0 1 2 -2h14a2 2 0 0 1 2 2v12a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2l0 -12",
]);
export const TrendingUp = tabler(["M3 17l6 -6l4 4l8 -8", "M14 7l7 0l0 7"]);
export const Zap = tabler(["M13 3l0 7l6 0l-8 11l0 -7l-6 0l8 -11"]);
