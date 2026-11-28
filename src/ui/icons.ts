import type { Html } from "@effect/ui/html";

type IconOptions = {
	readonly size?: number;
	readonly strokeWidth?: number;
};

const icon = <M>(h: Html.H<M>, paths: ReadonlyArray<string>, options: IconOptions = {}) => {
	const size = options.size ?? 24;
	const strokeWidth = options.strokeWidth ?? 2;
	return h.svg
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
};

export const ChevronDownIcon = <M>(h: Html.H<M>, options?: IconOptions) =>
	icon(h, ["M6 9l6 6l6 -6"], options);

export const EqualIcon = <M>(h: Html.H<M>, options?: IconOptions) =>
	icon(h, ["M5 10h14", "M5 14h14"], options);

export const XIcon = <M>(h: Html.H<M>, options?: IconOptions) =>
	icon(h, ["M18 6l-12 12", "M6 6l12 12"], options);

export const ArrowLeftIcon = <M>(h: Html.H<M>, options?: IconOptions) =>
	icon(h, ["M5 12l14 0", "M5 12l6 6", "M5 12l6 -6"], options);

export const ArrowRightIcon = <M>(h: Html.H<M>, options?: IconOptions) =>
	icon(h, ["M5 12l14 0", "M13 18l6 -6", "M13 6l6 6"], options);

export const ArrowUpRightIcon = <M>(h: Html.H<M>, options?: IconOptions) =>
	icon(h, ["M17 7l-10 10", "M8 7l9 0l0 9"], options);
