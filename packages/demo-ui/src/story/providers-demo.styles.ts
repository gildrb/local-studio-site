import * as stylex from "@stylexjs/stylex";
import { theme } from "./native-theme.stylex.ts";

export const styles = stylex.create({
	providerRow: {
		display: "grid",
		gridTemplateColumns: "minmax(0, 1fr) auto",
		alignItems: "center",
		gap: "10px",
		padding: "10px 12px",
		borderRadius: "8px",
		borderWidth: "1px",
		borderStyle: "solid",
		borderColor: theme.border,
		backgroundColor: theme.surfaceRaised,
	},
	providerName: {
		fontWeight: 600,
	},
	providerKind: {
		color: theme.mutedForeground,
		fontSize: "16px",
	},
	connected: {
		padding: "2px 8px",
		borderRadius: "999px",
		color: theme.success,
		backgroundColor: "rgba(5, 150, 105, 0.12)",
		fontSize: "16px",
		fontWeight: 600,
	},
});
