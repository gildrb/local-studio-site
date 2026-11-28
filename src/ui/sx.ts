import * as stylex from "@stylexjs/stylex";
import type {
	CompiledStyles,
	InlineStyles,
	StyleXArray,
} from "@stylexjs/stylex/lib/types/StyleXTypes";

type StyleArg = StyleXArray<
	boolean | null | undefined | CompiledStyles | Readonly<[CompiledStyles, InlineStyles]>
>;

/** Class tokens for an Effect UI builder from StyleX styles. */
export function classes(...styles: ReadonlyArray<StyleArg>): string {
	return stylex.props(...styles).className ?? "";
}
