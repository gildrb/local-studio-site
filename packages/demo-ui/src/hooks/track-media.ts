import { Mount } from "@effect/ui";
import { Effect, Queue, Schema, Stream } from "effect";

const mediaScheme = (name: string, query: string) =>
	Mount.makeStream(name, { args: Schema.Struct({}) }, () =>
		Stream.callback<boolean>(
			Effect.fnUntraced(function* (queue) {
				const media = window.matchMedia(query);
				const update = () => Queue.offerUnsafe(queue, media.matches);
				update();
				media.addEventListener("change", update);
				yield* Effect.addFinalizer(() =>
					Effect.sync(() => media.removeEventListener("change", update)),
				);
				yield* Effect.never;
			}),
		),
	);

/** The live OS scheme; false while nothing has reported yet. */
export const TrackLightScheme = mediaScheme("TrackLightScheme", "(prefers-color-scheme: light)");

/** The live OS reduced-motion preference. */
export const TrackReducedMotion = mediaScheme(
	"TrackReducedMotion",
	"(prefers-reduced-motion: reduce)",
);
