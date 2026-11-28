import * as stylex from "@stylexjs/stylex";
import { theme } from "./native-theme.stylex.ts";

export const styles = stylex.create({
	page: {
		display: "grid",
		gap: "14px",
		width: "100%",
		height: "100%",
		backgroundColor: theme.canvas,
		color: theme.text,
		fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Text', system-ui, sans-serif",
		fontSize: "13px",
		lineHeight: "18px",
		textAlign: "left",
		padding: "16px 18px",
	},
	pageTitle: {
		fontSize: "17px",
		fontWeight: 700,
	},
	pageSubtitle: {
		color: theme.mutedForeground,
	},
	machineCard: {
		display: "grid",
		gap: "10px",
		padding: "12px 14px",
		borderRadius: "10px",
		borderWidth: "1px",
		borderStyle: "solid",
		borderColor: theme.border,
		backgroundColor: theme.surface,
	},
	machineHead: {
		display: "flex",
		alignItems: "center",
		gap: "10px",
	},
	machineName: {
		fontWeight: 700,
	},
	machineState: {
		padding: "2px 8px",
		borderRadius: "999px",
		color: theme.success,
		backgroundColor: "rgba(5, 150, 105, 0.12)",
		fontSize: "11px",
		fontWeight: 600,
	},
	model: {
		marginLeft: "auto",
		color: theme.mutedForeground,
		fontSize: "12px",
	},
	metrics: {
		display: "grid",
		gridTemplateColumns: "repeat(6, minmax(0, 1fr))",
		gap: "8px",
	},
	metric: {
		display: "grid",
		gap: "2px",
		padding: "8px 10px",
		borderRadius: "8px",
		backgroundColor: theme.muted,
	},
	metricLabel: {
		color: theme.mutedForeground,
		fontSize: "11px",
	},
	metricValue: {
		fontWeight: 600,
		fontVariantNumeric: "tabular-nums",
	},
	chart: {
		display: "flex",
		alignItems: "flex-end",
		gap: "2px",
		height: "44px",
	},
	chartBar: {
		flex: 1,
		borderRadius: "2px 2px 0 0",
		backgroundColor: theme.accent,
		opacity: 0.75,
	},
	chartCaption: {
		color: theme.mutedForeground,
		fontSize: "11px",
	},
	actions: {
		display: "flex",
		gap: "8px",
	},
	button: {
		padding: "4px 10px",
		borderRadius: "6px",
		borderWidth: "1px",
		borderStyle: "solid",
		borderColor: theme.border,
		backgroundColor: theme.toolbarControl,
		color: theme.text,
		fontSize: "12px",
		fontWeight: 500,
	},
});
