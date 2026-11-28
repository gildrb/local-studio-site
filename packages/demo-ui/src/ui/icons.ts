import type { Html } from "@effect/ui/html";

export type IconOptions = {
	readonly className?: string;
	readonly size?: number;
	readonly strokeWidth?: number;
};

export type IconComponent = <M>(
	h: Html.H<M>,
	options?: IconOptions,
) => ReturnType<Html.H<M>["svg"]>;

const stroked = (options: IconOptions) => {
	const size = options.size ?? 24;
	const strokeWidth = options.strokeWidth ?? 2;
	return {
		width: String(size),
		height: String(size),
		viewBox: "0 0 24 24",
		fill: "none",
		stroke: "currentColor",
		"stroke-width": String(strokeWidth),
		"stroke-linecap": "round",
		"stroke-linejoin": "round",
	} as const;
};

const icon =
	(paths: ReadonlyArray<string>) =>
	<M>(h: Html.H<M>, options: IconOptions = {}) => {
		const svg = h.svg
			.attrs(stroked(options))
			.attr("aria-hidden", "true")
			.children(paths.map((d) => h.path.attr("d", d)));
		return options.className === undefined ? svg : svg.class(options.className);
	};

// 16px fill glyphs (formerly custom React components).
const filled16 =
	(paths: ReadonlyArray<string>) =>
	<M>(h: Html.H<M>, options: IconOptions = {}) => {
		const size = options.size ?? "1em";
		const svg = h.svg
			.attrs({
				viewBox: "0 0 16 16",
				width: typeof size === "number" ? String(size) : size,
				height: typeof size === "number" ? String(size) : size,
				fill: "currentColor",
			})
			.attr("aria-hidden", "true")
			.children(paths.map((d) => h.path.attr("d", d)));
		return options.className === undefined ? svg : svg.class(options.className);
	};

export const CloseIcon = filled16([
	"M3.4 2 8 6.6 12.6 2 14 3.4 9.4 8 14 12.6 12.6 14 8 9.4 3.4 14 2 12.6 6.6 8 2 3.4 3.4 2z",
]);

export const GitBranchIcon = filled16([
	"M4 2a2 2 0 0 1 .8 3.8v4.4a2 2 0 1 1-1.6 0V5.8A2 2 0 0 1 4 2zm8 0a2 2 0 0 1 .8 3.8C12.6 8.5 10.5 9 8.8 9.2A2 2 0 1 1 7.4 7.7c1.5-.2 3.2-.6 3.7-2A2 2 0 0 1 12 2z",
]);

// Tabler outline geometry (MIT).
export const Folder = icon([
	"M5 4h4l3 3h7a2 2 0 0 1 2 2v8a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2v-11a2 2 0 0 1 2 -2",
]);
export const FolderOpen = icon([
	"M5 19l2.757 -7.351a1 1 0 0 1 .936 -.649h12.307a1 1 0 0 1 .986 1.164l-.996 5.211a2 2 0 0 1 -1.964 1.625h-14.026a2 2 0 0 1 -2 -2v-11a2 2 0 0 1 2 -2h4l3 3h7a2 2 0 0 1 2 2v2",
]);
