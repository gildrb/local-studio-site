import type { Html } from "@effect/ui/html";
import { demoStyles } from "../styles/demo-root.styles.ts";
import { classes } from "../ui/sx.ts";
import { styles } from "./diff-preview.styles.ts";

export type DiffPreviewLineKind = "addition" | "context" | "deletion" | "hunk" | "meta";

type DiffPreviewLine = {
	readonly content: string;
	readonly id: string;
	readonly kind: DiffPreviewLineKind;
	readonly marker: string;
};

const rowStyles = {
	addition: styles.rowAddition,
	context: styles.rowContext,
	deletion: styles.rowDeletion,
	hunk: styles.rowHunk,
	meta: styles.rowMeta,
} as const;

const markerStyles = {
	addition: styles.markerAddition,
	context: styles.markerContext,
	deletion: styles.markerDeletion,
	hunk: styles.markerHunk,
	meta: styles.markerMeta,
} as const;

function parseLine(line: string): Omit<DiffPreviewLine, "id"> {
	if (line.startsWith("diff --git") || line.startsWith("index ")) {
		return { content: line, kind: "meta", marker: "" };
	}
	if (line.startsWith("--- ") || line.startsWith("+++ ")) {
		return { content: line.slice(4), kind: "meta", marker: line.slice(0, 3) };
	}
	if (line.startsWith("@@")) {
		return { content: line, kind: "hunk", marker: "" };
	}
	if (line.startsWith("+")) {
		return { content: line.slice(1), kind: "addition", marker: "+" };
	}
	if (line.startsWith("-")) {
		return { content: line.slice(1), kind: "deletion", marker: "−" };
	}
	if (line.startsWith(" ")) {
		return { content: line.slice(1), kind: "context", marker: "" };
	}
	return { content: line, kind: "context", marker: "" };
}

export function DiffPreview<M>(h: Html.H<M>, props: { readonly body: string }) {
	const sources = props.body.replace(/\r\n?/g, "\n").split("\n");
	const lines: DiffPreviewLine[] = sources.map((source, position) => ({
		...parseLine(source),
		id: `${source}:${sources.slice(0, position).filter((candidate) => candidate === source).length}`,
	}));
	const additions = lines.filter((line) => line.kind === "addition").length;
	const deletions = lines.filter((line) => line.kind === "deletion").length;
	return h.div.class(classes(demoStyles.reset, styles.div62)).children(
		h.div
			.class(classes(demoStyles.reset, styles.div63))
			.children(
				h.span.class(classes(demoStyles.reset, styles.span64)).children("Changes"),
				h.span
					.class(classes(demoStyles.reset, styles.span65))
					.children(
						h.span.class(classes(demoStyles.reset, styles.span66)).children(`+${additions}`),
						h.span.class(classes(demoStyles.reset, styles.span67)).children(`−${deletions}`),
					),
			),
		h.div.class(classes(demoStyles.reset, styles.div70)).children(
			lines.map((line) =>
				h.div
					.key(line.id)
					.class(
						classes(
							demoStyles.reset,
							styles.row,
							rowStyles[line.kind],
							line.content === "" ? styles.lineShort : styles.lineTall,
						),
					)
					.children(
						h.span
							.class(classes(demoStyles.reset, styles.marker, markerStyles[line.kind]))
							.children(line.marker),
						h.span
							.class(classes(demoStyles.reset, styles.span81))
							.children(line.content === "" ? "\u00a0" : line.content),
					),
			),
		),
	);
}
