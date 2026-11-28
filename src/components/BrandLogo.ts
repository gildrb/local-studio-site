import { baseStyles, type PublicStyle } from "../styles/base-styles.ts";
import * as stylex from "@stylexjs/stylex";
import type { Html } from "@effect/ui/html";
import { assets } from "../domain/asset.ts";
import { classes } from "../ui/sx.ts";

const styles = stylex.create({
	logo: {
		display: "block",
		width: "28px",
		height: "28px",
		filter: {
			default: "none",
			"@media (prefers-color-scheme: light)": "invert(1)",
		},
	},
});

export function BrandLogo<M>(h: Html.H<M>, options: { readonly sx?: PublicStyle } = {}) {
	return h.img.class(classes(baseStyles.element, baseStyles.image, styles.logo, options.sx)).attrs({
		src: assets.brandLogo,
		alt: "",
		width: "525",
		height: "525",
		draggable: "false",
	});
}
