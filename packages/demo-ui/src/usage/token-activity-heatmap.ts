import { UiSchema } from "@effect/ui";
import { Schema } from "effect";
import { Html } from "@effect/ui/html";
import { demoStyles } from "../styles/demo-root.styles.ts";
import { formatNumber } from "../lib/formatters.ts";
import { classes } from "../ui/sx.ts";
import { styles } from "./token-activity-heatmap.styles.ts";

const DAY_MS = 86_400_000;
const WEEKS = 53;
const LEVEL_STYLES = [
	styles.level0,
	styles.level1,
	styles.level2,
	styles.level3,
	styles.level4,
] as const;

const WEEK_DATE_FORMATTER = new Intl.DateTimeFormat("en-US", {
	month: "short",
	day: "numeric",
	year: "numeric",
	timeZone: "UTC",
});

const DailyUsage = Schema.Struct({
	date: Schema.optional(Schema.String),
	requests: Schema.Number,
	total_tokens: Schema.Number,
});
type DailyUsage = typeof DailyUsage.Type;
type ActivityUsage = Pick<DailyUsage, "requests" | "total_tokens">;

export type ActivityPeriod = "daily" | "weekly";

export const TokenActivityHeatmapMessage = UiSchema.TaggedEnum({
	SelectedDate: { key: Schema.String },
});

const startOfUtcDay = (date: Date): Date =>
	new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));

const calendarStart = (end: Date): Date => {
	const currentWeek = new Date(end.getTime() - end.getUTCDay() * DAY_MS);
	return new Date(currentWeek.getTime() - (WEEKS - 1) * 7 * DAY_MS);
};

const dateKey = (date: Date): string => date.toISOString().slice(0, 10);

const dateLabel = (date: Date): string =>
	date.toLocaleDateString("en-US", {
		month: "short",
		day: "numeric",
		year: "numeric",
		timeZone: "UTC",
	});

const weekLabel = (date: Date): string => {
	const end = new Date(date.getTime() + 6 * DAY_MS);
	const formatter = WEEK_DATE_FORMATTER;
	return `${formatter.format(date)} – ${formatter.format(end)}`;
};

const quantile = (values: number[], fraction: number): number =>
	values[Math.min(values.length - 1, Math.floor(values.length * fraction))] ?? 0;

const thresholds = (daily: readonly ActivityUsage[]): number[] => {
	const values: number[] = [];
	for (const day of daily) if (day.total_tokens > 0) values.push(day.total_tokens);
	values.sort((a, b) => a - b);
	return [quantile(values, 0.25), quantile(values, 0.5), quantile(values, 0.75)];
};

const activityLevel = (value: number, limits: number[]): number => {
	if (value <= 0) return 0;
	if (value <= (limits[0] ?? 0)) return 1;
	if (value <= (limits[1] ?? 0)) return 2;
	if (value <= (limits[2] ?? 0)) return 3;
	return 4;
};

const monthLabels = (start: Date): Array<{ key: string; label: string | null }> =>
	Array.from({ length: WEEKS }, (_, week) => {
		const date = new Date(start.getTime() + week * 7 * DAY_MS);
		const previous = new Date(date.getTime() - 7 * DAY_MS);
		const label =
			week > 0 && date.getUTCMonth() === previous.getUTCMonth()
				? null
				: date.toLocaleDateString("en-US", { month: "short", timeZone: "UTC" });
		return { key: dateKey(date), label };
	});

const weeklyUsage = (daily: readonly DailyUsage[]): Map<string, ActivityUsage> => {
	const weekly = new Map<string, ActivityUsage>();
	for (const day of daily) {
		const date = new Date(`${day.date}T00:00:00.000Z`);
		const week = new Date(date.getTime() - date.getUTCDay() * DAY_MS);
		const key = dateKey(week);
		const existing = weekly.get(key) ?? { requests: 0, total_tokens: 0 };
		weekly.set(key, {
			requests: existing.requests + day.requests,
			total_tokens: existing.total_tokens + day.total_tokens,
		});
	}
	return weekly;
};

export const TokenActivityHeatmap = Html.component({
	name: "TokenActivityHeatmap",
	props: Schema.Struct({
		daily: Schema.Array(DailyUsage),
		period: Schema.optional(Schema.Literals(["daily", "weekly"])),
	}),
	model: Schema.Struct({
		endMs: Schema.Number,
		activeDate: Schema.String,
	}),
	message: TokenActivityHeatmapMessage,
}).make({
	init: () => ({
		endMs: startOfUtcDay(new Date()).getTime(),
		activeDate: dateKey(startOfUtcDay(new Date())),
	}),
	update: {
		SelectedDate: ($, { key }) => $.evolve({ activeDate: key }),
	},
	view: (h, model) => {
		const period = h.props.period ?? "daily";
		const end = new Date(model.endMs);
		const start = calendarStart(end);
		const byDate =
			period === "daily"
				? new Map(h.props.daily.map((day) => [`${day.date}`, day]))
				: weeklyUsage(h.props.daily);
		const values = Array.from(byDate.values());
		const limits = thresholds(values);
		const cellCount = period === "daily" ? WEEKS * 7 : WEEKS;
		const interval = period === "daily" ? DAY_MS : 7 * DAY_MS;
		const cells = Array.from({ length: cellCount }, (_, index) => {
			const date = new Date(start.getTime() + index * interval);
			const usage = byDate.get(dateKey(date));
			return { date, usage, level: activityLevel(usage?.total_tokens ?? 0, limits) };
		});
		const foundIndex = cells.findIndex(({ date }) => dateKey(date) === model.activeDate);
		const activeIndex = foundIndex >= 0 ? foundIndex : cells.length - 1;
		const activeCell = cells[activeIndex];
		const activeLabel = activeCell
			? `${period === "daily" ? dateLabel(activeCell.date) : weekLabel(activeCell.date)} · ${formatNumber(activeCell.usage?.total_tokens ?? 0)} tokens · ${formatNumber(activeCell.usage?.requests ?? 0)} requests`
			: "No activity data";

		const selectedDate = (index: number) => {
			const cell = cells[Math.max(0, Math.min(index, cells.length - 1))];
			return cell === undefined
				? undefined
				: TokenActivityHeatmapMessage.SelectedDate({ key: dateKey(cell.date) });
		};

		return h.div.class(classes(demoStyles.reset, styles.div130)).children(
			h.div.class(classes(demoStyles.reset, styles.div131)).children(
				h.div
					.class(classes(demoStyles.reset, styles.div132))
					.children(
						monthLabels(start).map(({ key, label }) =>
							h.span.key(key).class(classes(demoStyles.reset, styles.span134)).children(label),
						),
					),
				h.div
					.class(
						classes(
							demoStyles.reset,
							styles.heatmap,
							period === "daily" ? styles.dailyGrid : styles.weeklyGrid,
						),
					)
					.attrs({
						role: "slider",
						tabindex: "0",
						"aria-label": `${period === "daily" ? "Daily" : "Weekly"} token activity for the past year`,
						"aria-valuemin": "0",
						"aria-valuemax": String(cells.length - 1),
						"aria-valuenow": String(activeIndex),
						"aria-valuetext": activeLabel,
						"aria-orientation": "horizontal",
					})
					.on(
						"keydown",
						({ key }) => {
							let next = activeIndex;
							if (key === "ArrowRight") next += 1;
							else if (key === "ArrowLeft") next -= 1;
							else if (key === "ArrowUp") next += period === "daily" ? 7 : 1;
							else if (key === "ArrowDown") next -= period === "daily" ? 7 : 1;
							else if (key === "Home") next = 0;
							else if (key === "End") next = cells.length - 1;
							else return undefined;
							return selectedDate(next);
						},
						{ preventDefault: true },
					)
					.children(
						cells.map(({ date, level }) => {
							const key = dateKey(date);
							return h.span
								.key(key)
								.class(
									classes(
										demoStyles.reset,
										styles.cell,
										key === model.activeDate && styles.selectedCell,
										LEVEL_STYLES[level] ?? styles.level0,
									),
								)
								.attrs({ "aria-hidden": "true" })
								.on("mouseenter", TokenActivityHeatmapMessage.SelectedDate({ key }));
						}),
					),
				h.div.class(classes(demoStyles.reset, styles.div178)).children(
					h.span.class(classes(demoStyles.reset, styles.span179)).children(activeLabel),
					h.div.class(classes(demoStyles.reset, styles.div182)).children(
						h.span.class(classes(demoStyles.reset)).children("Less"),
						LEVEL_STYLES.map((levelStyle, index) =>
							h.span
								.key(String(index))
								.class(classes(demoStyles.reset, styles.legendCell, levelStyle)),
						),
						h.span.class(classes(demoStyles.reset)).children("More"),
					),
				),
			),
		);
	},
});
