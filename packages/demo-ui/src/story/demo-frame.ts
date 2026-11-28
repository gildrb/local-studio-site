import { Mount } from "@effect/ui";
import { Effect, Queue, Stream } from "effect";

export const DEMO_WIDTH = 1168;
export const DEMO_HEIGHT = 787;
const DEMO_MOBILE = 900;

export type DemoCrop = {
	fit: number;
	mobileFit?: number | undefined;
	shiftX?: number | undefined;
	mobileShiftX?: number | undefined;
	shiftY?: number | undefined;
	mobileShiftY?: number | undefined;
	cropH?: number | undefined;
	mobileCropH?: number | undefined;
};

export const STORY_CROP: DemoCrop = {
	fit: 820,
	mobileFit: 680,
	cropH: DEMO_HEIGHT,
	mobileCropH: 580,
};

export const demoMobileQuery = `(max-width: ${DEMO_MOBILE}px)`;

export function resolveFrame(mobile: boolean, hostWidth: number, crop: DemoCrop) {
	const fit = mobile ? (crop.mobileFit ?? crop.fit) : crop.fit;
	return {
		mobile,
		scale: hostWidth > 0 ? hostWidth / fit : 1,
		shiftX: mobile ? (crop.mobileShiftX ?? crop.shiftX ?? 0) : (crop.shiftX ?? 0),
		shiftY: mobile ? (crop.mobileShiftY ?? crop.shiftY ?? 0) : (crop.shiftY ?? 0),
		cropH: mobile ? (crop.mobileCropH ?? crop.cropH ?? fit) : (crop.cropH ?? fit),
	};
}

type FrameMeasure = {
	readonly mobile: boolean;
	readonly width: number;
};

/** Reports the host's content width and the mobile media query as they change. */
export const TrackDemoFrame = Mount.makeStream("TrackDemoFrame", {}, (node: HTMLElement) =>
	Stream.callback<FrameMeasure>(
		Effect.fnUntraced(function* (queue) {
			let width = 0;
			const query = window.matchMedia(demoMobileQuery);
			const update = () => Queue.offerUnsafe(queue, { mobile: query.matches, width });
			update();
			const observer = new ResizeObserver(([entry]) => {
				width = entry?.contentRect.width ?? 0;
				update();
			});
			observer.observe(node);
			query.addEventListener("change", update);
			yield* Effect.addFinalizer(() =>
				Effect.sync(() => {
					query.removeEventListener("change", update);
					observer.disconnect();
				}),
			);
			yield* Effect.never;
		}),
	),
);
