import { demoStyles } from "../styles/demo-root.styles.ts";
import { styles } from "./review-panel.styles.ts";
import { GitBranchIcon } from "../ui/icons.ts";
import { DEMO_DIFF } from "../scenario/sequence.ts";
import { DiffPreview } from "../workbench/diff-preview.ts";
import { classes } from "../ui/sx.ts";
import type { Html } from "@effect/ui/html";
import type { HeroDemoMessageValue } from "./HeroDemo.ts";

export function HeroReviewPanel(h: Html.H<HeroDemoMessageValue>, props: { ready: boolean }) {
	return h.section
		.class(classes(demoStyles.reset, styles.section7))
		.children(
			h.div
				.class(classes(demoStyles.reset, styles.div8))
				.children(
					GitBranchIcon(h, {}).class(
						classes(demoStyles.reset, styles.gitbranchicon9, styles.iconScale),
					),
					h.span.class(classes(demoStyles.reset)).children(props.ready ? "Review" : "No changes"),
				),
			h.div
				.class(classes(demoStyles.reset, styles.div12))
				.children(props.ready ? DiffPreview(h, { body: DEMO_DIFF }) : []),
		);
}
