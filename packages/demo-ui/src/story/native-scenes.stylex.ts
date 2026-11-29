import * as stylex from "@stylexjs/stylex";
import { theme } from "./native-theme.stylex.ts";

/**
 * Shared chrome for the native-GUI scenes: one page frame, heading pair,
 * card surface, pill button, and footnote style reused by every scene.
 * Scene-specific styles stay in each scene's own styles module.
 */
export const scene = stylex.create({
	page: {
		display: "grid",
		gap: "16px",
		alignContent: "start",
		width: "100%",
		height: "100%",
		backgroundColor: theme.canvas,
		color: theme.text,
		fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Text', system-ui, sans-serif",
		fontSize: "16px",
		lineHeight: "24px",
		textAlign: "left",
		padding: "16px 18px",
	},
	title: {
		fontSize: "17px",
		fontWeight: 700,
	},
	subtitle: {
		color: theme.mutedForeground,
	},
	card: {
		display: "grid",
		gap: "10px",
		padding: "12px 14px",
		borderRadius: "10px",
		borderWidth: "1px",
		borderStyle: "solid",
		borderColor: theme.border,
		backgroundColor: theme.surface,
	},
	pill: {
		padding: "4px 10px",
		borderRadius: "6px",
		borderWidth: "1px",
		borderStyle: "solid",
		borderColor: theme.border,
		backgroundColor: theme.toolbarControl,
		color: theme.text,
		fontSize: "16px",
		fontWeight: 500,
	},
	pillAccent: {
		padding: "4px 10px",
		borderRadius: "6px",
		backgroundColor: theme.accent,
		color: theme.accentForeground,
		fontSize: "16px",
		fontWeight: 600,
	},
	footnote: {
		color: theme.mutedForeground,
		fontSize: "16px",
	},
});
