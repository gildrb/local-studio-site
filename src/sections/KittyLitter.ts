import { Mount, UiSchema } from "@effect/ui";
import { Html, HtmlSubscription } from "@effect/ui/html";
import { Effect, Queue, Schema, Stream } from "effect";
import { animate } from "motion";
import { assets } from "../domain/asset.ts";
import { motion } from "../domain/motion.ts";
import { baseStyles } from "../styles/base-styles.ts";
import { styles } from "../styles/sections-styles.ts";
import { classes } from "../ui/sx.ts";

type KittyFeature = {
	readonly title: string;
	readonly text: string;
	readonly image: string;
	readonly image2x: string;
	readonly alt: string;
};

const features = [
	{
		title: "Sessions everywhere",
		text: "Pick up exactly where you left off. Sessions, threads, and context follow you across phone and desktop.",
		image: assets.kittyIphone06,
		image2x: assets.kittyIphone06_2x,
		alt: "KittyLitter sessions continuing on an iPhone.",
	},
	{
		title: "Generative UI",
		text: "Interactive agent output stays native and usable on the phone instead of collapsing into a text transcript.",
		image: assets.kittyIphone07,
		image2x: assets.kittyIphone07_2x,
		alt: "KittyLitter generative interface running on an iPhone.",
	},
	{
		title: "Remote connections",
		text: "Connect to agents on another machine and keep the same coding workflow away from your desk.",
		image: assets.kittyIphone02,
		image2x: assets.kittyIphone02_2x,
		alt: "KittyLitter remote connection running on an iPhone.",
	},
	{
		title: "Debug anywhere",
		text: "Inspect long-running tasks, tool output, and failures without reopening the desktop workspace.",
		image: assets.kittyIphone03,
		image2x: assets.kittyIphone03_2x,
		alt: "KittyLitter debugging workflow on an iPhone.",
	},
	{
		title: "Plans",
		text: "Review and continue structured agent plans from the same mobile session.",
		image: assets.kittyIphone04,
		image2x: assets.kittyIphone04_2x,
		alt: "KittyLitter plan view on an iPhone.",
	},
	{
		title: "Voice input",
		text: "Real-time voice turns spoken context into agent prompts while you walk, drive, or think.",
		image: assets.kittyIphone05,
		image2x: assets.kittyIphone05_2x,
		alt: "KittyLitter voice input on an iPhone.",
	},
	{
		title: "Explore projects",
		text: "Browse project context and find the session or file you need from the phone.",
		image: assets.kittyIphone08,
		image2x: assets.kittyIphone08_2x,
		alt: "KittyLitter project explorer on an iPhone.",
	},
	{
		title: "Usage insights",
		text: "See session activity and usage without leaving the mobile workspace.",
		image: assets.kittyIphone09,
		image2x: assets.kittyIphone09_2x,
		alt: "KittyLitter usage statistics on an iPhone.",
	},
	{
		title: "More tools",
		text: "Keep the surrounding controls and utilities available wherever the session goes.",
		image: assets.kittyIphone10,
		image2x: assets.kittyIphone10_2x,
		alt: "Additional KittyLitter tools on an iPhone.",
	},
	{
		title: "Codex in your pocket",
		text: "Your servers and recent coding sessions stay within reach from one native mobile client.",
		image: assets.kittyIphone01,
		image2x: assets.kittyIphone01_2x,
		alt: "KittyLitter home screen on an iPhone.",
	},
] as const satisfies readonly KittyFeature[];

function measureCarousel(carousel: HTMLDivElement) {
	const card = carousel.querySelector<HTMLElement>("[data-kitty-feature]");
	const grid = carousel.querySelector<HTMLElement>("[data-kitty-items]");
	if (!card || !grid) return null;
	const gap = Number.parseFloat(getComputedStyle(grid).columnGap) || 0;
	const stride = card.getBoundingClientRect().width + gap;
	const cards = Array.from(grid.querySelectorAll<HTMLElement>("[data-kitty-feature]"));
	const maxScroll = Math.max(0, carousel.scrollWidth - carousel.clientWidth);
	const targets = cards.map((_, index) =>
		index === cards.length - 1 ? maxScroll : Math.min(index * stride, maxScroll),
	);
	const carouselBounds = carousel.getBoundingClientRect();
	const centerTargets = cards.map((item) => {
		const itemBounds = item.getBoundingClientRect();
		return Math.min(
			Math.max(
				carousel.scrollLeft +
					itemBounds.left +
					itemBounds.width / 2 -
					(carouselBounds.left + carouselBounds.width / 2),
				0,
			),
			maxScroll,
		);
	});
	return { centerTargets, stride, targets };
}

function nearestTargetIndex(targets: readonly number[], position: number) {
	let nearestIndex = 0;
	for (let index = 1; index < targets.length; index += 1) {
		if (
			Math.abs((targets[index] ?? 0) - position) <=
			Math.abs((targets[nearestIndex] ?? 0) - position)
		) {
			nearestIndex = index;
		}
	}
	return nearestIndex;
}

function isolateCarouselDrag(
	carousel: HTMLDivElement,
	dragging: boolean,
	origin: HTMLElement | null = null,
) {
	if (dragging) window.getSelection()?.removeAllRanges();
	carousel.querySelectorAll<HTMLElement>("[data-kitty-drag-interactive]").forEach((element) => {
		element.inert = dragging && element !== origin;
	});
	if (
		dragging &&
		document.activeElement instanceof HTMLElement &&
		document.activeElement !== origin
	) {
		document.activeElement.blur();
	}
}

type KittyMessageType = (typeof KittyLitterMessage)["Type"];

export const KittyLitterMessage = UiSchema.TaggedEnum({
	HoveredFeature: { index: Schema.Number },
	LeftFeature: {},
	RequestedVisibleFeature: { index: Schema.Number },
	PressedCarouselArrow: { forward: Schema.Boolean },
	ChangedReducedMotion: { reduce: Schema.Boolean },
	SyncedCarouselIndex: { index: Schema.Number },
	StartedCarouselDrag: {},
	EndedCarouselDrag: {},
});

// Owns the imperative carousel behaviour the React hooks used to: drag with
// pointer capture, the click-to-center capture listener, scroll sync, resize
// re-measure, and the scroll animation fired by each new `jump` arg.
const TrackKittyCarousel = Mount.makeStream(
	"TrackKittyCarousel",
	{
		args: Schema.Struct({
			reducedMotion: Schema.Boolean,
			jump: Schema.Struct({ index: Schema.Number, center: Schema.Boolean, nonce: Schema.Number }),
		}),
	},
	(carousel: HTMLDivElement, args, changes) =>
		Stream.callback<KittyMessageType>(
			Effect.fnUntraced(function* (queue) {
				const emit = (message: KittyMessageType) => {
					Queue.offerUnsafe(queue, message);
				};
				let carouselAnimation: { stop: () => void } | null = null;
				let dragOrigin: HTMLElement | null = null;
				const dragState = { pointerId: -1, startX: 0, startScroll: 0, moved: false };

				const animateToIndex = (
					index: number,
					center = false,
					reducedMotion = args.reducedMotion,
				) => {
					const metrics = measureCarousel(carousel);
					if (!metrics) return;
					const bounded = Math.min(Math.max(index, 0), metrics.targets.length - 1);
					const target = center
						? (metrics.centerTargets[bounded] ?? 0)
						: (metrics.targets[bounded] ?? 0);
					carouselAnimation?.stop();
					if (reducedMotion || document.hidden) {
						carousel.scrollLeft = target;
						return;
					}
					carouselAnimation = animate(carousel.scrollLeft, target, {
						duration: 0.3,
						ease: motion.ease,
						onUpdate: (value) => {
							carousel.scrollLeft = value;
						},
					});
				};

				const syncFromScroll = () => {
					const metrics = measureCarousel(carousel);
					if (!metrics) return;
					emit(
						KittyLitterMessage.SyncedCarouselIndex({
							index: nearestTargetIndex(metrics.targets, carousel.scrollLeft),
						}),
					);
				};

				const syncCarousel = () => syncFromScroll();
				const observer = new ResizeObserver(syncCarousel);
				observer.observe(carousel);
				const card = carousel.querySelector<HTMLElement>("[data-kitty-feature]");
				if (card) observer.observe(card);

				const onScroll = () => syncFromScroll();
				carousel.addEventListener("scroll", onScroll);

				const onClickCapture = (event: MouseEvent) => {
					if (dragState.moved) {
						event.preventDefault();
						event.stopPropagation();
						dragState.moved = false;
						return;
					}
					const eventTarget = event.target instanceof Element ? event.target : null;
					const pointTarget = document.elementFromPoint(event.clientX, event.clientY);
					const media =
						eventTarget?.closest<HTMLElement>("[data-kitty-feature-media]") ??
						pointTarget?.closest<HTMLElement>("[data-kitty-feature-media]");
					const clicked = media?.closest<HTMLElement>("[data-kitty-feature]");
					if (!clicked) return;
					const cards = Array.from(carousel.querySelectorAll<HTMLElement>("[data-kitty-feature]"));
					const index = cards.indexOf(clicked);
					if (index < 0) return;
					event.stopPropagation();
					animateToIndex(index, true);
				};
				carousel.addEventListener("click", onClickCapture, true);

				const onPointerDown = (event: PointerEvent) => {
					if (!event.isPrimary || event.pointerType !== "mouse") return;
					if (event.button !== 0) return;
					dragState.moved = false;
					carouselAnimation?.stop();
					dragOrigin =
						event.target instanceof HTMLElement
							? event.target.closest<HTMLElement>("[data-kitty-drag-interactive]")
							: null;
					dragState.pointerId = event.pointerId;
					dragState.startX = event.clientX;
					dragState.startScroll = carousel.scrollLeft;
					dragState.moved = false;
					carousel.setPointerCapture(event.pointerId);
				};

				const onPointerMove = (event: PointerEvent) => {
					if (dragState.pointerId !== event.pointerId) return;
					const delta = event.clientX - dragState.startX;
					if (Math.abs(delta) > 6 && !dragState.moved) {
						dragState.moved = true;
						isolateCarouselDrag(carousel, true, dragOrigin);
						emit(KittyLitterMessage.StartedCarouselDrag());
					}
					carousel.scrollLeft = dragState.startScroll - delta;
				};

				const onPointerUp = (event: PointerEvent) => {
					if (dragState.pointerId !== event.pointerId) return;
					const { moved, startX } = dragState;
					dragState.pointerId = -1;
					isolateCarouselDrag(carousel, false);
					emit(KittyLitterMessage.EndedCarouselDrag());
					carousel.releasePointerCapture(event.pointerId);
					const metrics = measureCarousel(carousel);
					if (!metrics) return;
					let nextIndex = nearestTargetIndex(metrics.targets, carousel.scrollLeft);
					const direction = Math.sign(startX - event.clientX);
					if (moved && direction > 0) {
						const forwardIndex = metrics.targets.findIndex(
							(target) => target >= carousel.scrollLeft,
						);
						nextIndex = forwardIndex === -1 ? metrics.targets.length - 1 : forwardIndex;
					} else if (moved && direction < 0) {
						for (let index = metrics.targets.length - 1; index >= 0; index -= 1) {
							if ((metrics.targets[index] ?? 0) <= carousel.scrollLeft) {
								nextIndex = index;
								break;
							}
						}
					}
					animateToIndex(nextIndex);
				};

				const onPointerCancel = (event: PointerEvent) => {
					if (dragState.pointerId !== event.pointerId) return;
					dragState.pointerId = -1;
					dragState.moved = false;
					isolateCarouselDrag(carousel, false);
					emit(KittyLitterMessage.EndedCarouselDrag());
					const metrics = measureCarousel(carousel);
					if (!metrics) return;
					animateToIndex(nearestTargetIndex(metrics.targets, carousel.scrollLeft));
				};

				const onLostPointerCapture = () => {
					dragState.pointerId = -1;
					isolateCarouselDrag(carousel, false);
					emit(KittyLitterMessage.EndedCarouselDrag());
				};

				carousel.addEventListener("pointerdown", onPointerDown);
				carousel.addEventListener("pointermove", onPointerMove);
				carousel.addEventListener("pointerup", onPointerUp);
				carousel.addEventListener("pointercancel", onPointerCancel);
				carousel.addEventListener("lostpointercapture", onLostPointerCapture);

				syncCarousel();

				// Each new jump arg animates once; the nonce skips repeats.
				let lastNonce = args.jump.nonce;
				yield* Stream.runForEach(changes, (next) =>
					Effect.sync(() => {
						if (next.jump.nonce !== lastNonce) {
							lastNonce = next.jump.nonce;
							animateToIndex(next.jump.index, next.jump.center, next.reducedMotion);
						}
					}),
				);

				yield* Effect.addFinalizer(() =>
					Effect.sync(() => {
						carouselAnimation?.stop();
						observer.disconnect();
						carousel.removeEventListener("scroll", onScroll);
						carousel.removeEventListener("click", onClickCapture, true);
						carousel.removeEventListener("pointerdown", onPointerDown);
						carousel.removeEventListener("pointermove", onPointerMove);
						carousel.removeEventListener("pointerup", onPointerUp);
						carousel.removeEventListener("pointercancel", onPointerCancel);
						carousel.removeEventListener("lostpointercapture", onLostPointerCapture);
					}),
				);
			}),
		),
);

function featureCard(
	h: Html.H<KittyMessageType>,
	feature: KittyFeature,
	index: number,
	active: boolean,
) {
	return h.article
		.class(classes(baseStyles.element, styles.kittyFeature))
		.attrs({
			"data-kitty-feature": "",
			"data-active": active ? "true" : "false",
		})
		.on("mouseenter", () => KittyLitterMessage.HoveredFeature({ index }))
		.on("mouseleave", () => KittyLitterMessage.LeftFeature())
		.children(
			h.div
				.class(classes(baseStyles.element, baseStyles.focusable, styles.kittyFeatureMedia))
				.attrs({
					"data-kitty-feature-media": "",
					"data-kitty-drag-interactive": "",
					role: "region",
					tabindex: "0",
					"aria-label": `Show ${feature.title}`,
				})
				.on(
					"keydown",
					({ key }) =>
						key === "Enter" || key === " "
							? KittyLitterMessage.RequestedVisibleFeature({ index })
							: undefined,
					{ preventDefault: true },
				)
				.children(
					h.img
						.class(classes(baseStyles.element, baseStyles.image, styles.kittyFeatureImage))
						.attrs({
							src: feature.image,
							srcSet: `${feature.image} 660w, ${feature.image2x} 1320w`,
							sizes:
								"(max-width: 620px) min(78vw, 320px), (max-width: 900px) min(620px, calc(100vw - 48px)), 620px",
							alt: feature.alt,
							width: "1320",
							height: "1320",
							loading: "lazy",
							fetchpriority: "low",
							decoding: "async",
							draggable: "false",
						}),
				),
			h.div
				.class(classes(baseStyles.element, styles.kittyFeatureBody))
				.attr("data-kitty-drag-interactive", "")
				.children(
					h.span
						.attr("data-kitty-feature-trigger", "")
						.class(classes(baseStyles.element, styles.kittyFeatureTrigger))
						.children(feature.title),
					h.div
						.attr("data-kitty-feature-description", "")
						.class(classes(baseStyles.element, styles.kittyFeatureDescription))
						.children(
							h.p
								.class(
									classes(
										baseStyles.element,
										baseStyles.paragraph,
										styles.kittyFeatureDescriptionText,
									),
								)
								.children(feature.text),
						),
				),
		);
}

export const KittyLitter = Html.component({
	name: "KittyLitter",
	model: Schema.Struct({
		active: Schema.NullOr(Schema.Number),
		dragging: Schema.Boolean,
		carouselIndex: Schema.Number,
		reducedMotion: Schema.Boolean,
		jump: Schema.Struct({ index: Schema.Number, center: Schema.Boolean, nonce: Schema.Number }),
	}),
	message: KittyLitterMessage,
}).make({
	init: () => ({
		active: null,
		dragging: false,
		carouselIndex: 0,
		reducedMotion: false,
		jump: { index: 0, center: false, nonce: 0 },
	}),
	update: {
		HoveredFeature: ($, { index }) => $.evolve({ active: index }),
		LeftFeature: ($) => $.evolve({ active: null }),
		StartedCarouselDrag: ($) => $.evolve({ dragging: true, active: null }),
		EndedCarouselDrag: ($) => $.evolve({ dragging: false }),
		SyncedCarouselIndex: ($, { index }) => $.evolve({ carouselIndex: index }),
		ChangedReducedMotion: ($, { reduce }) => $.evolve({ reducedMotion: reduce }),
		RequestedVisibleFeature: ($, { index }) =>
			$.evolve({ jump: { index, center: true, nonce: $.model.jump.nonce + 1 } }),
		PressedCarouselArrow: ($, { forward }) =>
			$.evolve({
				jump: {
					index: $.model.carouselIndex + (forward ? 1 : -1),
					center: false,
					nonce: $.model.jump.nonce + 1,
				},
			}),
	},
	subscriptions: () => [
		HtmlSubscription.onMediaQuery("(prefers-reduced-motion: reduce)", (reduce) =>
			KittyLitterMessage.ChangedReducedMotion({ reduce }),
		),
	],
	view: (h, model) =>
		h.section
			.class(classes(baseStyles.element, baseStyles.sectionAnchor, styles.kitty))
			.id("mobile")
			.attr("aria-labelledby", "kittylitter-title")
			.children(
				h.div
					.key("intro")
					.attr("data-kitty-intro", "")
					.class(classes(baseStyles.element, styles.sectionWidth, styles.kittyIntro))
					.children(
						h.h2
							.class(
								classes(
									baseStyles.element,
									baseStyles.heading,
									baseStyles.headingTwo,
									styles.kittyHeading,
								),
							)
							.id("kittylitter-title")
							.children("Your Session, Anywhere"),
					),
				h.div
					.key("carousel")
					.class(
						classes(
							baseStyles.element,
							baseStyles.focusable,
							styles.kittyCarousel,
							model.dragging && styles.kittyCarouselDragging,
						),
					)
					.attrs({
						"data-carousel-index": String(model.carouselIndex),
						role: "region",
						"aria-label": "KittyLitter features",
						tabindex: "0",
					})
					.on(
						"keydown",
						({ key }) =>
							key === "ArrowLeft" || key === "ArrowRight"
								? KittyLitterMessage.PressedCarouselArrow({ forward: key === "ArrowRight" })
								: undefined,
						{ preventDefault: true },
					)
					.onMount(TrackKittyCarousel({ reducedMotion: model.reducedMotion, jump: model.jump }))
					.children(
						h.div
							.class(classes(baseStyles.element, styles.kittyItems))
							.attr("data-kitty-items", "")
							.children(
								features.map((feature, index) =>
									featureCard(h, feature, index, model.active === index).key(feature.title),
								),
							),
					),
			),
});
