import * as stylex from "@stylexjs/stylex";
import { theme } from "./native-theme.stylex.ts";

export const styles = stylex.create({
	overlay: {
		display: "grid",
		gap: "0",
		width: "520px",
		margin: "0 auto",
		borderRadius: "12px",
		borderWidth: "1px",
		borderStyle: "solid",
		borderColor: theme.border,
		backgroundColor: theme.surfaceOverlay,
		color: theme.text,
		boxShadow: "0 18px 48px rgba(0, 0, 0, 0.22)",
		overflow: "hidden",
		fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Text', system-ui, sans-serif",
		fontSize: "16px",
		lineHeight: "18px",
		textAlign: "left",
	},
	search: {
		padding: "10px 12px",
		borderBottomWidth: "1px",
		borderBottomStyle: "solid",
		borderBottomColor: theme.border,
		color: theme.mutedForeground,
	},
	rows: {
		display: "grid",
	},
	row: {
		display: "grid",
		gridTemplateColumns: "minmax(0, 1fr) auto",
		alignItems: "center",
		gap: "10px",
		padding: "8px 12px",
		backgroundColor: theme.surfaceOverlay,
	},
	rowActive: {
		backgroundColor: theme.accent,
		color: theme.accentForeground,
	},
	rowActiveHint: {
		color: theme.accentForeground,
		opacity: 0.75,
		fontSize: "16px",
	},
	hint: {
		color: theme.mutedForeground,
		fontSize: "16px",
	},
	shortcut: {
		padding: "1px 6px",
		borderRadius: "4px",
		borderWidth: "1px",
		borderStyle: "solid",
		borderColor: theme.border,
		fontSize: "16px",
	},
	footer: {
		display: "flex",
		gap: "12px",
		padding: "8px 12px",
		borderTopWidth: "1px",
		borderTopStyle: "solid",
		borderTopColor: theme.border,
		color: theme.mutedForeground,
		fontSize: "16px",
	},
});
