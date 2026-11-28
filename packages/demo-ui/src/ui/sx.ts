import * as stylex from "@stylexjs/stylex";

export type Sx = stylex.StyleXStyles | false | undefined;

/** Class tokens for an Effect UI builder from StyleX styles. */
export function classes(...styles: ReadonlyArray<Sx>): string {
	return stylex.props(...styles).className ?? "";
}

/** Inline style declarations from StyleX styles, when any apply. */
export function inlineStyle(...styles: ReadonlyArray<Sx>): Record<string, string | number> {
	const style = stylex.props(...styles).style;
	return style === undefined ? {} : style;
}
