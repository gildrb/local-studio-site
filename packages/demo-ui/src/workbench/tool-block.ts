import { UiSchema } from "@effect/ui";
import { Schema } from "effect";
import { Html } from "@effect/ui/html";
import type { DemoToolArgs } from "../scenario/sequence.ts";
import { demoStyles } from "../styles/demo-root.styles.ts";
import {
	ChevronRight,
	File,
	Globe2,
	Search,
	SquarePen,
	TerminalSquare,
	type IconComponent,
} from "../ui/icon-registry.ts";
import { classes } from "../ui/sx.ts";
import { styles } from "./tool-block.styles.ts";

export type ToolStatus = "done" | "running";
export type ToolKind = "edit" | "search" | "read" | "exec" | "browser" | "generic";
export type ToolBlock = {
	readonly id: string;
	readonly name: string;
	readonly status: ToolStatus;
	readonly args: DemoToolArgs;
	readonly resultText?: string | undefined;
};

const DemoToolArgsSchema = Schema.Union([
	Schema.Struct({
		kind: Schema.Literal("path"),
		path: Schema.String,
		range: Schema.optional(Schema.String),
	}),
	Schema.Struct({
		kind: Schema.Literal("query"),
		query: Schema.String,
	}),
	Schema.Struct({
		kind: Schema.Literal("stops"),
		stops: Schema.Array(Schema.String),
	}),
	Schema.Struct({
		kind: Schema.Literal("schedule"),
		schedule: Schema.String,
		name: Schema.String,
	}),
]);

export type ToolBlockViewBlock = typeof ToolBlockSchema.Type;

const ToolBlockSchema = Schema.Struct({
	id: Schema.String,
	name: Schema.String,
	status: Schema.Literals(["done", "running"]),
	args: DemoToolArgsSchema,
	resultText: Schema.optional(Schema.String),
});

export const ToolBlockViewMessage = UiSchema.TaggedEnum({
	ToggledOpen: {},
});

const writeTools = new Set([
	"write_file",
	"write",
	"create_file",
	"createfile",
	"edit_file",
	"editfile",
	"edit",
	"apply_patch",
	"replace_file",
]);

const toolIcons: Record<ToolKind, IconComponent> = {
	edit: SquarePen,
	search: Search,
	read: File,
	exec: TerminalSquare,
	browser: Globe2,
	generic: TerminalSquare,
};

const toolColors = {
	edit: styles.fileTone,
	search: styles.fileTone,
	read: styles.fileTone,
	exec: styles.commandTone,
	browser: styles.sessionTone,
	generic: styles.skillTone,
};

function includesAny(value: string, needles: readonly string[]): boolean {
	return needles.some((needle) => value.includes(needle));
}
function classifyTool(name: string): ToolKind {
	const normalized = name.toLowerCase();
	if (writeTools.has(normalized) || includesAny(normalized, ["edit", "write", "patch"])) {
		return "edit";
	}
	if (includesAny(normalized, ["search", "grep", "find"])) return "search";
	if (includesAny(normalized, ["read", "open", "list"])) return "read";
	if (includesAny(normalized, ["exec", "command", "shell", "run", "terminal"])) {
		return "exec";
	}
	if (includesAny(normalized, ["browser", "web", "navigate"])) return "browser";
	return "generic";
}

type ToolStringKey = "path" | "range" | "query" | "schedule" | "name";

function toolArg(block: ToolBlockViewBlock, keys: readonly ToolStringKey[]): string | null {
	for (const key of keys) {
		const value = block.args;
		switch (key) {
			case "path":
				if (value.kind === "path") return value.path;
				break;
			case "range":
				if (value.kind === "path") return value.range ?? null;
				break;
			case "query":
				if (value.kind === "query") return value.query;
				break;
			case "schedule":
				if (value.kind === "schedule") return value.schedule;
				break;
			case "name":
				if (value.kind === "schedule") return value.name;
				break;
		}
	}
	return null;
}

function humanizeToolName(name: string): string {
	return name
		.replace(/^functions[._-]/, "")
		.replace(/^mcp__[a-z0-9_-]+__/i, "")
		.replace(/[_-]+/g, " ")
		.replace(/\b\w/g, (match) => match.toUpperCase());
}

function compact(value: string | null, limit = 88): string | null {
	if (value === null || value === "") return null;
	const oneLine = value.replace(/\s+/g, " ").trim();
	if (oneLine.length <= limit) return oneLine;
	return `${oneLine.slice(0, limit - 1).trimEnd()}…`;
}

type ToolMeta = { verb: string; detail: string | null };

function toolMeta(block: ToolBlockViewBlock): ToolMeta {
	const name = block.name.toLowerCase();
	const running = block.status === "running";
	const kind = classifyTool(name);
	const path = toolArg(block, ["path"]);
	const query = toolArg(block, ["query"]);
	switch (kind) {
		case "edit":
			return {
				verb: includesAny(name, ["create", "write"])
					? running
						? "Creating"
						: "Created"
					: running
						? "Editing"
						: "Edited",
				detail: path,
			};
		case "read":
			return { verb: running ? "Reading" : "Read", detail: path };
		case "search":
			return {
				verb: running ? "Searching" : "Searched",
				detail: compact(query) === null ? path : `for ${compact(query)}`,
			};
		case "exec":
			return { verb: running ? "Running" : "Ran", detail: null };
		case "browser":
			return { verb: running ? "Browsing" : "Browsed", detail: compact(query) };
		case "generic":
			return {
				verb: running ? "Calling" : "Called",
				detail: humanizeToolName(block.name),
			};
	}
}

export const ToolBlockView = Html.component({
	name: "ToolBlockView",
	props: Schema.Struct({ block: ToolBlockSchema }),
	model: Schema.Struct({ userOpen: Schema.NullOr(Schema.Boolean) }),
	message: ToolBlockViewMessage,
}).make({
	init: () => ({ userOpen: null }),
	update: {
		ToggledOpen: ($) =>
			$.evolve({
				userOpen: !($.model.userOpen ?? $.props.block.status === "running"),
			}),
	},
	view: (h, model) => {
		const block = h.props.block;
		const open = model.userOpen ?? block.status === "running";
		const kind = classifyTool(block.name);
		const Icon = toolIcons[kind];
		const meta = toolMeta(block);
		return h.details
			.class(classes(demoStyles.reset, styles.details160))
			.attrs({ "data-tool-call": block.id })
			.open(open)
			.children(
				h.summary
					.class(classes(demoStyles.reset, styles.summary162))
					.on("click", () => ToolBlockViewMessage.ToggledOpen(), { preventDefault: true })
					.children(
						Icon(h, {
							strokeWidth: 1.7,
							className: classes(demoStyles.reset, styles.icon168, styles.iconScale),
						}),
						h.span
							.class(
								classes(
									demoStyles.reset,
									styles.toolLabel,
									block.status === "running" ? demoStyles.shimmerText : toolColors[kind],
								),
							)
							.children(meta.verb),
						meta.detail !== null && meta.detail !== ""
							? h.span.class(classes(demoStyles.reset, styles.span177)).children(meta.detail)
							: h.span.class(classes(demoStyles.reset, styles.span181)),
						ChevronRight(h, {
							strokeWidth: 1.7,
							className: classes(
								demoStyles.reset,
								styles.chevronright184,
								open && styles.chevronOpen,
							),
						}),
					),
				open && (block.resultText ?? "") !== ""
					? h.pre.class(classes(demoStyles.reset, styles.pre189)).children(block.resultText)
					: [],
			);
	},
});
