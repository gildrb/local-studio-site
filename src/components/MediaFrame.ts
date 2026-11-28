import { baseStyles, type PublicStyle } from "../styles/base-styles.ts";
import * as stylex from "@stylexjs/stylex";
import type { Html } from "@effect/ui/html";
import type { View } from "@effect/ui";
import type { AnyContent } from "../ui/view.ts";
import { colors, constants, lengths } from "../styles/public-tokens.stylex.ts";
import { classes } from "../ui/sx.ts";

interface MediaFrameImage {
	readonly src: string;
	readonly alt: string;
	readonly width?: number;
	readonly height?: number;
	readonly loading?: "eager" | "lazy";
	readonly decoding?: "sync" | "async" | "auto";
}

interface MediaFrameOptions<M> {
	readonly caption?: AnyContent<M> | View.Children<M> | string | undefined;
	readonly sx?: PublicStyle;
	readonly image: MediaFrameImage;
}

const styles = stylex.create({
	frame: {
		position: "relative",
		margin: 0,
		overflow: "hidden",
		padding: { default: "7px", "@media (max-width: 620px)": "5px" },
		borderWidth: "1px",
		borderStyle: "solid",
		borderColor: colors.borderSoft,
		borderRadius: lengths.radiusMediaFrame,
		backgroundColor: colors.surfaceFaint,
		boxShadow: `0 0 0 7px ${colors.mediaRingInner}, 0 0 0 8px ${colors.mediaRingOuter}, 0 28px 80px ${colors.shadowAmbient}, 0 8px 24px ${colors.shadowDirect}`,
	},
	caption: {
		display: "flex",
		justifyContent: "space-between",
		paddingBlock: "12px",
		paddingInline: "14px",
		color: colors.dim,
		fontFamily: constants.fontSans,
		fontSize: "15px",
		fontWeight: 400,
		lineHeight: "24px",
	},
	image: {
		display: "block",
		width: "100%",
		height: { default: "auto", "@media (max-width: 620px)": "auto" },
		aspectRatio: { default: "auto", "@media (max-width: 620px)": "4 / 3" },
		objectFit: { default: "fill", "@media (max-width: 620px)": "cover" },
		objectPosition: "center",
		borderWidth: "1px",
		borderStyle: "solid",
		borderColor: colors.border,
		borderRadius: lengths.radiusControl,
	},
});

export function MediaFrame<M>(h: Html.H<M>, options: MediaFrameOptions<M>) {
	const imageAttrs: Record<string, string> = {
		src: options.image.src,
		alt: options.image.alt,
		draggable: "false",
	};
	if (options.image.width !== undefined) imageAttrs["width"] = String(options.image.width);
	if (options.image.height !== undefined) imageAttrs["height"] = String(options.image.height);
	if (options.image.loading !== undefined) imageAttrs["loading"] = options.image.loading;
	if (options.image.decoding !== undefined) imageAttrs["decoding"] = options.image.decoding;
	return h.figure
		.class(classes(baseStyles.element, styles.frame, options.sx))
		.children(
			options.caption === undefined
				? []
				: [
						h.figcaption
							.class(classes(baseStyles.element, styles.caption))
							.children(options.caption),
					],
			h.img.class(classes(baseStyles.element, baseStyles.image, styles.image)).attrs(imageAttrs),
		);
}
