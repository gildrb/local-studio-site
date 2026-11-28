import { demoStyles } from "../styles/demo-root.styles.ts";
import { TokenActivityHeatmap } from "../usage/token-activity-heatmap.ts";
import { classes } from "../ui/sx.ts";
import { styles } from "./control-demo.styles.ts";
import { STORY_CROP } from "./demo-frame.ts";
import { DemoShell } from "./demo-shell.ts";
import type { Html } from "@effect/ui/html";

function demoDays(): Array<{
	date: string;
	requests: number;
	total_tokens: number;
}> {
	const days = [];
	const end = new Date(Date.UTC(2026, 7, 18));
	for (let offset = 364; offset >= 0; offset -= 1) {
		const day = new Date(end);
		day.setUTCDate(end.getUTCDate() - offset);
		const weekend = day.getUTCDay() === 0 || day.getUTCDay() === 6;
		const wave = (offset * 17) % 23;
		const active = !weekend && wave > 3;
		days.push({
			date: day.toISOString().slice(0, 10),
			requests: active ? 12 + wave : 0,
			total_tokens: active ? 4200 + wave * 380 : 0,
		});
	}
	return days;
}

const DAYS = demoDays();

export const ControlDemo = <M>(h: Html.H<M>) =>
	DemoShell(h, {
		props: { label: "Usage controller", scene: "control", crop: STORY_CROP },
		slots: {
			content: [
				h.div
					.class(classes(demoStyles.reset, styles.div32))
					.children(
						h.h3.class(classes(demoStyles.reset, styles.h333)).children("Usage"),
						h.p
							.class(classes(demoStyles.reset, styles.p34))
							.children("Proxied through this controller"),
						h.p.class(classes(demoStyles.reset, styles.p37)).children("1.28M"),
						h.dl
							.class(classes(demoStyles.reset, styles.dl40))
							.children(
								Stat(h, { label: "Requests", value: "2.3K" }),
								Stat(h, { label: "Sessions", value: "94" }),
								Stat(h, { label: "Active days", value: "86" }),
							),
						h.section
							.class(classes(demoStyles.reset, styles.section45))
							.children(
								h.h4.class(classes(demoStyles.reset, styles.h446)).children("Token Activity"),
								TokenActivityHeatmap(h, { props: { daily: DAYS, period: "daily" } }),
							),
					),
			],
		},
	});

const Stat = <M>(h: Html.H<M>, props: { readonly label: string; readonly value: string }) =>
	h.div
		.class(classes(demoStyles.reset, styles.div58))
		.children(
			h.dd.class(classes(demoStyles.reset, styles.dd59)).children(props.value),
			h.dt.class(classes(demoStyles.reset, styles.dt62)).children(props.label),
		);
