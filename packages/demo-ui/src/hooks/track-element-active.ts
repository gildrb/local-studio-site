import { Mount } from "@effect/ui";
import { Effect, Queue, Stream } from "effect";

const MIN_VISIBLE_RATIO = 0.1;

/** Whether the host element is at least 10% visible and the document shown. */
export const TrackElementActive = Mount.makeStream("TrackElementActive", {}, (node: HTMLElement) =>
	Stream.callback<boolean>(
		Effect.fnUntraced(function* (queue) {
			let intersecting = false;
			const sync = () => Queue.offerUnsafe(queue, intersecting && !document.hidden);
			const observer = new IntersectionObserver(
				([entry]) => {
					intersecting = Boolean(
						entry?.isIntersecting && entry.intersectionRatio >= MIN_VISIBLE_RATIO,
					);
					sync();
				},
				{ threshold: [0, MIN_VISIBLE_RATIO] },
			);
			observer.observe(node);
			document.addEventListener("visibilitychange", sync);
			yield* Effect.addFinalizer(() =>
				Effect.sync(() => {
					observer.disconnect();
					document.removeEventListener("visibilitychange", sync);
				}),
			);
			yield* Effect.never;
		}),
	),
);
