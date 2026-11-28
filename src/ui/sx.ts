import * as stylex from "@stylexjs/stylex";
import type { PublicStyle } from "../styles/base-styles";

/** Class tokens for an Effect UI builder from StyleX styles. */
export function classes(...styles: ReadonlyArray<PublicStyle>): string {
	return stylex.props(...styles).className ?? "";
}
