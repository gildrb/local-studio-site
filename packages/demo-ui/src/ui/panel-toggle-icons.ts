import type { Html } from "@effect/ui/html";

/**
 * Sidebar toggle glyphs.
 *
 * At 14px, a chevron inside the panel box makes the open/closed states
 * nearly indistinguishable. These use fill instead: the panel's strip is solid
 * when it is open, hollow when it is closed. Stroked 24px geometry keeps them
 * aligned with the Tabler icons that share the same toolbars.
 */
export type PanelToggleOptions = {
	readonly className?: string;
	readonly strokeWidth?: number;
};

const PanelToggle =
	(side: "left" | "right", filled: boolean) =>
	<M>(h: Html.H<M>, options: PanelToggleOptions = {}) => {
		const strokeWidth = options.strokeWidth ?? 1.75;
		// The filled strip is a path rather than a rect so it follows the frame's
		// rounded outer corners instead of squaring them off.
		const divider = side === "left" ? "M9 3v18" : "M15 3v18";
		const strip =
			side === "left"
				? "M9 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h4z"
				: "M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4z";
		const paths = filled
			? [
					h.path.attr("d", divider),
					h.path.attrs({ d: strip, fill: "currentColor", stroke: "none" }),
				]
			: [h.path.attr("d", divider)];
		const svg = h.svg
			.attrs({
				viewBox: "0 0 24 24",
				width: "1em",
				height: "1em",
				fill: "none",
				stroke: "currentColor",
				"stroke-width": String(strokeWidth),
				"stroke-linecap": "round",
				"stroke-linejoin": "round",
			})
			.attr("aria-hidden", "true")
			.children(h.rect.attrs({ x: "3", y: "3", width: "18", height: "18", rx: "2" }), ...paths);
		return options.className === undefined ? svg : svg.class(options.className);
	};

/** Left panel is open — clicking collapses it. */
export const PanelLeftFilled = PanelToggle("left", true);

/** Right panel is open — clicking hides it. */
export const PanelRightFilled = PanelToggle("right", true);

/** Right panel is hidden — clicking shows it. */
export const PanelRightHollow = PanelToggle("right", false);
