import { demoStyles } from "../styles/demo-root.styles.ts";
import { styles } from "./files-tree.styles.ts";
import { ChevronDown, ChevronRight, File } from "../ui/icon-registry.ts";
import { Folder } from "../ui/icons.ts";
import { fileTone } from "../files/filesystem-tree-model.ts";
import { classes } from "../ui/sx.ts";
import type { Html } from "@effect/ui/html";
import type { HeroDemoMessageValue } from "./HeroDemo.ts";

type FsEntry = { name: string; path: string; rel: string; kind: string; size?: number };

const entries: FsEntry[] = [
	{
		name: "Family",
		path: "/Users/sero/Home/Family",
		rel: "Family",
		kind: "directory",
	},
	{
		name: "calendar.ics",
		path: "/Users/sero/Home/Family/calendar.ics",
		rel: "Family/calendar.ics",
		kind: "file",
		size: 1840,
	},
	{
		name: "dinner-confirmation.eml",
		path: "/Users/sero/Home/Family/dinner-confirmation.eml",
		rel: "Family/dinner-confirmation.eml",
		kind: "file",
		size: 3210,
	},
	{
		name: "saved-places.md",
		path: "/Users/sero/Home/Family/saved-places.md",
		rel: "Family/saved-places.md",
		kind: "file",
		size: 980,
	},
	{
		name: "Trips",
		path: "/Users/sero/Home/Trips",
		rel: "Trips",
		kind: "directory",
	},
	{
		name: "lake-district-weekend.md",
		path: "/Users/sero/Home/Trips/lake-district-weekend.md",
		rel: "Trips/lake-district-weekend.md",
		kind: "file",
		size: 2160,
	},
];
const fileToneStyles = {
	code: styles.fileCode,
	data: styles.fileData,
	document: styles.fileDocument,
	media: styles.fileMedia,
	neutral: styles.fileNeutral,
	script: styles.fileScript,
};

export function HeroFilesystemTree(
	h: Html.H<HeroDemoMessageValue>,
	props: {
		openFile: string | null;
		onOpenFile: (rel: string) => HeroDemoMessageValue;
	},
) {
	return h.section.class(classes(demoStyles.reset, styles.section58)).children(
		h.div
			.class(classes(demoStyles.reset, styles.div59))
			.children(h.span.class(classes(demoStyles.reset, styles.span60)).children("Home")),
		h.div.class(classes(demoStyles.reset, styles.div64)).children(
			entries.map((entry) => {
				const isDir = entry.kind === "directory";
				const isActive = props.openFile === entry.rel;
				return h.div
					.key(entry.path)
					.class(
						classes(
							demoStyles.reset,
							styles.treeRow,
							isActive ? styles.treeRowActive : styles.treeRowIdle,
							styles.treeIndent(isDir),
						),
					)
					.children(
						isActive ? h.span.class(classes(demoStyles.reset, styles.span78)) : [],
						h.span
							.class(classes(demoStyles.reset, styles.span81))
							.children(
								isDir
									? ChevronDown(h, {}).class(
											classes(demoStyles.reset, styles.chevrondown82, styles.iconScale),
										)
									: ChevronRight(h, {}).class(
											classes(demoStyles.reset, styles.chevronright86, styles.iconScale),
										),
							),
						h.button
							.class(classes(demoStyles.reset, demoStyles.controlReset, styles.button91))
							.attrs({ type: "button" })
							.on("click", () => {
								if (!isDir) props.onOpenFile(entry.rel);
							})
							.children(
								isDir
									? Folder(h, {}).class(classes(demoStyles.reset, styles.folder97))
									: File(h, {}).class(
											classes(
												demoStyles.reset,
												styles.fileIcon,
												fileToneStyles[fileTone(entry.name)],
											),
										),
								h.span.class(classes(demoStyles.reset, styles.span103)).children(entry.name),
							),
					);
			}),
		),
	);
}
