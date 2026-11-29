import { Mount, UiSchema } from "@effect/ui";
import { Html, HtmlSubscription } from "@effect/ui/html";
import { Effect, Queue, Schema, Stream } from "effect";
import { setCustomProperty, setStyles } from "../ui/animation.ts";
import { animate, type AnimationPlaybackControls } from "motion";
import { FeatureDemo } from "@local-studio/demo-ui/story";
import { productFeatures } from "../content/product.ts";
import { site } from "../domain/site.ts";
import { motion } from "../domain/motion.ts";
import { baseStyles } from "../styles/base-styles.ts";
import { styles } from "../styles/sections-styles.ts";
import { renderInlineProse } from "../ui/prose.ts";
import { storyIndex, storyOptionsTime, storyPosition } from "./product-story-motion.ts";
import { classes } from "../ui/sx.ts";

const MOBILE_STORY_QUERY = "(max-width: 900px)";
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

type ProductStoryMessageType = (typeof ProductStoryMessage)["Type"];

export const ProductStoryMessage = UiSchema.TaggedEnum({
	SyncedStoryIndex: { index: Schema.Number },
	SyncedStoryMobile: { mobile: Schema.NullOr(Schema.Boolean) },
	ChangedReducedMotion: { reduce: Schema.Boolean },
});

// The animation mounts replay on every new args (`changes` starts with the
// current args) and cancel the previous run, matching the `m.*` elements'
// `initial={false}` behaviour.
const AnimateOptionEntry = Mount.makeStream(
	"AnimateOptionEntry",
	{ args: Schema.Struct({ opacity: Schema.Number, y: Schema.Number, duration: Schema.Number }) },
	(node: HTMLElement, _args, changes) =>
		Stream.callback<ProductStoryMessageType>(
			Effect.fnUntraced(function* () {
				let controls: AnimationPlaybackControls | undefined;
				const run = (next: {
					readonly opacity: number;
					readonly y: number;
					readonly duration: number;
				}) =>
					Effect.sync(() => {
						controls?.cancel();
						if (next.duration < 0) return;
						if (next.duration === 0) {
							setStyles(node, { opacity: String(next.opacity) });
							setStyles(node, { transform: `translateY(${next.y}px)` });
							return;
						}
						controls = animate(
							node,
							{ opacity: next.opacity, transform: `translateY(${next.y}px)` },
							{ duration: next.duration, ease: motion.ease },
						);
					});
				yield* Stream.runForEach(changes, run);
				yield* Effect.addFinalizer(() => Effect.sync(() => controls?.cancel()));
			}),
		),
);

const AnimateOptionTitle = Mount.makeStream(
	"AnimateOptionTitle",
	{ args: Schema.Struct({ opacity: Schema.Number, duration: Schema.Number }) },
	(node: HTMLElement, _args, changes) =>
		Stream.callback<ProductStoryMessageType>(
			Effect.fnUntraced(function* () {
				let controls: AnimationPlaybackControls | undefined;
				const run = (next: { readonly opacity: number; readonly duration: number }) =>
					Effect.sync(() => {
						controls?.cancel();
						if (next.duration < 0) return;
						if (next.duration === 0) {
							setStyles(node, { opacity: String(next.opacity) });
							return;
						}
						controls = animate(
							node,
							{ opacity: next.opacity },
							{ duration: next.duration, ease: motion.ease },
						);
					});
				yield* Stream.runForEach(changes, run);
				yield* Effect.addFinalizer(() => Effect.sync(() => controls?.cancel()));
			}),
		),
);

const AnimateOptionDescription = Mount.makeStream(
	"AnimateOptionDescription",
	{
		args: Schema.Struct({
			opacity: Schema.Number,
			y: Schema.Number,
			blur: Schema.String,
			duration: Schema.Number,
		}),
	},
	(node: HTMLElement, _args, changes) =>
		Stream.callback<ProductStoryMessageType>(
			Effect.fnUntraced(function* () {
				let controls: AnimationPlaybackControls | undefined;
				const run = (next: {
					readonly opacity: number;
					readonly y: number;
					readonly blur: string;
					readonly duration: number;
				}) =>
					Effect.sync(() => {
						controls?.cancel();
						if (next.duration < 0) return;
						if (next.duration === 0) {
							setStyles(node, { opacity: String(next.opacity) });
							setStyles(node, { transform: `translateY(${next.y}px)` });
							setStyles(node, { filter: next.blur });
							return;
						}
						controls = animate(
							node,
							{ opacity: next.opacity, transform: `translateY(${next.y}px)`, filter: next.blur },
							{ duration: next.duration, ease: motion.ease },
						);
					});
				yield* Stream.runForEach(changes, run);
				yield* Effect.addFinalizer(() => Effect.sync(() => controls?.cancel()));
			}),
		),
);

// Visibility swaps instantly (the motion transition gave it duration 0);
// opacity and the content-blur variable animate over the swap duration.
const AnimateStoryScene = Mount.makeStream(
	"AnimateStoryScene",
	{
		args: Schema.Struct({ visible: Schema.Boolean, blur: Schema.String, duration: Schema.Number }),
	},
	(node: HTMLElement, _args, changes) =>
		Stream.callback<ProductStoryMessageType>(
			Effect.fnUntraced(function* () {
				let controls: AnimationPlaybackControls | undefined;
				const run = (next: {
					readonly visible: boolean;
					readonly blur: string;
					readonly duration: number;
				}) =>
					Effect.sync(() => {
						if (next.duration < 0) return;
						setStyles(node, { visibility: next.visible ? "visible" : "hidden" });
						controls?.cancel();
						if (next.duration === 0) {
							setStyles(node, { opacity: "1" });
							setCustomProperty(node, "--story-content-blur", next.blur);
							return;
						}
						controls = animate(
							node,
							{ opacity: 1, "--story-content-blur": next.blur },
							{ duration: next.duration, ease: motion.ease },
						);
					});
				yield* Stream.runForEach(changes, run);
				yield* Effect.addFinalizer(() => Effect.sync(() => controls?.cancel()));
			}),
		),
);

// The scroll-driven story engine from use-product-story-motion: measures the
// stage, follows the window scroll, drives the options timeline and reports
// the active scene and the viewport mode.
const TrackStoryScroll = Mount.makeStream(
	"TrackStoryScroll",
	{ args: Schema.Struct({ reducedMotion: Schema.Boolean }) },
	(showcase: HTMLDivElement, args, changes) =>
		Stream.callback<ProductStoryMessageType>(
			Effect.fnUntraced(function* (queue) {
				const emit = (message: ProductStoryMessageType) => {
					Queue.offerUnsafe(queue, message);
				};
				const sceneCount = productFeatures.length;
				const sticky = showcase.querySelector<HTMLElement>("[data-story-sticky]");
				const options = showcase.querySelector<HTMLElement>("[data-story-options]");
				if (!sticky || !options) return;

				let reducedMotion = args.reducedMotion;
				let updateFrame = 0;
				let measureFrame = 0;
				let showcaseTop = 0;
				let navHeight = 72;
				let scrollRange = 1;
				let currentIndex = 0;
				let position = 0;
				let scrollActive = false;
				let optionsAnimation: AnimationPlaybackControls | null = null;
				const mobileQuery = window.matchMedia(MOBILE_STORY_QUERY);

				const syncMotion = (nextPosition: number) => {
					position = nextPosition;
					if (optionsAnimation) {
						optionsAnimation.time = storyOptionsTime(position, sceneCount);
					}
				};

				const rebuildResponsiveMotion = (mobile: boolean) => {
					emit(ProductStoryMessage.SyncedStoryMobile({ mobile }));
					optionsAnimation?.cancel();
					optionsAnimation = null;
					if (!mobile) {
						optionsAnimation = animate(
							options,
							{ transform: ["translateY(20%)", "translateY(-60%)"] },
							{ autoplay: false, duration: 1, ease: "linear" },
						);
					}
					syncMotion(reducedMotion ? currentIndex : position);
				};

				const update = () => {
					updateFrame = 0;
					const nextPosition = storyPosition({
						scrollY: window.scrollY,
						navHeight,
						showcaseTop,
						scrollRange,
						sceneCount,
					});
					const nextIndex = storyIndex(nextPosition, currentIndex, sceneCount);
					if (nextIndex !== currentIndex) {
						currentIndex = nextIndex;
						emit(ProductStoryMessage.SyncedStoryIndex({ index: nextIndex }));
					}
					syncMotion(reducedMotion ? currentIndex : nextPosition);
				};

				const measure = () => {
					measureFrame = 0;
					const header = document.querySelector("header");
					navHeight = header?.getBoundingClientRect().height || 72;
					const stageHeight = Math.max(1, sticky.offsetHeight);
					scrollRange = Math.max(1, showcase.offsetHeight - stageHeight);
					showcaseTop = window.scrollY + showcase.getBoundingClientRect().top;
					if (updateFrame !== 0) window.cancelAnimationFrame(updateFrame);
					update();
				};

				const scheduleUpdate = () => {
					if (updateFrame === 0) updateFrame = window.requestAnimationFrame(update);
				};
				const scheduleMeasure = () => {
					if (measureFrame === 0) measureFrame = window.requestAnimationFrame(measure);
				};
				const scheduleViewportMeasure = () => {
					const focused = document.activeElement;
					if (focused instanceof HTMLElement && showcase.contains(focused)) return;
					scheduleMeasure();
				};
				const restoreAfterPageShow = () => scheduleMeasure();
				const syncAfterVisibility = () => {
					if (document.visibilityState === "visible") scheduleMeasure();
				};
				const setScrollActive = (active: boolean) => {
					if (scrollActive === active) return;
					scrollActive = active;
					if (active) {
						window.addEventListener("scroll", scheduleUpdate, { passive: true });
						scheduleUpdate();
					} else {
						window.removeEventListener("scroll", scheduleUpdate);
					}
				};

				const sizeObserver = new ResizeObserver(scheduleMeasure);
				const visibilityObserver = new IntersectionObserver(
					(entries) => {
						const visible = entries.at(-1)?.isIntersecting ?? false;
						setScrollActive(visible);
						if (visible) scheduleMeasure();
					},
					{ rootMargin: "500px 0px" },
				);
				sizeObserver.observe(showcase);
				sizeObserver.observe(sticky);
				visibilityObserver.observe(showcase);
				const onResize = () => scheduleMeasure();
				const onMobileChange = () => rebuildResponsiveMotion(mobileQuery.matches);
				window.addEventListener("resize", onResize);
				window.visualViewport?.addEventListener("resize", scheduleViewportMeasure);
				window.addEventListener("pageshow", restoreAfterPageShow);
				document.addEventListener("visibilitychange", syncAfterVisibility);
				mobileQuery.addEventListener("change", onMobileChange);
				void document.fonts.ready.then(() => {
					scheduleMeasure();
				});

				rebuildResponsiveMotion(mobileQuery.matches);
				scheduleMeasure();

				// A reduced-motion change only replays the responsive rebuild.
				yield* Stream.runForEach(changes, (next) =>
					Effect.sync(() => {
						if (next.reducedMotion === reducedMotion) return;
						reducedMotion = next.reducedMotion;
						syncMotion(reducedMotion ? currentIndex : position);
					}),
				);

				yield* Effect.addFinalizer(() =>
					Effect.sync(() => {
						sizeObserver.disconnect();
						visibilityObserver.disconnect();
						window.removeEventListener("scroll", scheduleUpdate);
						window.removeEventListener("resize", onResize);
						window.visualViewport?.removeEventListener("resize", scheduleViewportMeasure);
						window.removeEventListener("pageshow", restoreAfterPageShow);
						document.removeEventListener("visibilitychange", syncAfterVisibility);
						mobileQuery.removeEventListener("change", onMobileChange);
						optionsAnimation?.cancel();
						optionsAnimation = null;
						if (updateFrame !== 0) window.cancelAnimationFrame(updateFrame);
						if (measureFrame !== 0) window.cancelAnimationFrame(measureFrame);
					}),
				);
			}),
		),
);

export const ProductStory = Html.component({
	name: "ProductStory",
	model: Schema.Struct({
		activeIndex: Schema.Number,
		mobile: Schema.NullOr(Schema.Boolean),
		reducedMotion: Schema.Boolean,
	}),
	message: ProductStoryMessage,
}).make({
	init: () => ({ activeIndex: 0, mobile: null, reducedMotion: false }),
	update: {
		SyncedStoryIndex: ($, { index }) => $.evolve({ activeIndex: index }),
		SyncedStoryMobile: ($, { mobile }) => $.evolve({ mobile }),
		ChangedReducedMotion: ($, { reduce }) => $.evolve({ reducedMotion: reduce }),
	},
	subscriptions: () => [
		HtmlSubscription.onMediaQuery(REDUCED_MOTION_QUERY, (reduce) =>
			ProductStoryMessage.ChangedReducedMotion({ reduce }),
		),
	],
	view: (h, model) => {
		const activeIndex = model.activeIndex;
		const reducedMotion = model.reducedMotion;
		const mobile = model.mobile;
		const sceneCount = productFeatures.length;
		const optionsOffset = `${(1 - activeIndex) * 20}%`;
		const sceneStates = Array.from({ length: sceneCount }, (_, index) => ({
			index,
			selected: index === Math.round(activeIndex),
		}));
		const entryDuration = reducedMotion ? 0 : motion.featureEntry.duration;
		const swapDuration = reducedMotion ? 0 : motion.featureSwap.duration;

		// While the viewport mode is unknown (before the first sync) the
		// motion elements rendered without inline styles: duration -1 is the
		// mounts' no-op sentinel.
		const idle = -1;
		const entryMount = (index: number, selected: boolean) =>
			AnimateOptionEntry({
				opacity: !mobile || selected ? 1 : 0,
				y: !mobile || selected || reducedMotion ? 0 : index < activeIndex ? -10 : 10,
				duration: mobile === null ? idle : entryDuration,
			});
		const titleMount = (selected: boolean) =>
			AnimateOptionTitle({
				opacity: selected ? 1 : 0.55,
				duration: mobile === null ? idle : entryDuration,
			});
		const descriptionMount = (selected: boolean) =>
			AnimateOptionDescription({
				opacity: selected ? 1 : 0,
				y: selected || reducedMotion ? 0 : 6,
				blur: selected || reducedMotion ? "blur(0px)" : "blur(8px)",
				duration: mobile === null ? idle : swapDuration,
			});
		const sceneMount = (selected: boolean) =>
			AnimateStoryScene({
				visible: selected,
				blur: selected || reducedMotion ? "0px" : "8px",
				duration: mobile === null ? idle : swapDuration,
			});

		return h.section
			.class(
				classes(baseStyles.element, baseStyles.sectionAnchor, styles.sectionWidth, styles.story),
			)
			.id("media")
			.attr("aria-label", `${site.products.localStudio.name} product story`)
			.children(
				h.div
					.key("showcase")
					.class(classes(baseStyles.element, styles.storyShowcase))
					.onMount(TrackStoryScroll({ reducedMotion }))
					.children(
						h.div
							.key("sticky")
							.class(classes(baseStyles.element, styles.storySticky))
							.attr("data-story-sticky", "")
							.children(
								h.div
									.key("options-window")
									.class(classes(baseStyles.element, styles.storyOptionsWindow))
									.children(
										h.ol
											.key("options")
											.class(
												classes(
													baseStyles.list,
													baseStyles.element,
													styles.storyOptions,
													styles.storyOptionsOffsetReset,
												),
											)
											.style(mobile === false ? { transform: `translateY(${optionsOffset})` } : {})
											.attr("data-story-options", "")
											.attrs({
												"aria-label": `${site.products.localStudio.name} capabilities`,
												"data-active-index": String(activeIndex),
											})
											.children(
												productFeatures.map((feature, index) => {
													const selected = sceneStates[index]?.selected === true;
													return h.li
														.key(feature.storyTitle)
														.class(
															classes(
																baseStyles.element,
																styles.storyOption,
																styles.storyOptionPositionMobile,
																index === 0 && styles.storyFirstOption,
																selected && styles.storySelectedOption,
															),
														)
														.style(
															mobile === true
																? {
																		transform: `translate3d(0, ${index < activeIndex ? "-10px" : "10px"}, 0)`,
																	}
																: {},
														)
														.onMount(entryMount(index, selected))
														.children(
															h.div
																.class(classes(baseStyles.element, styles.storyOptionControl))
																.children(
																	h.span
																		.class(classes(baseStyles.element, styles.storyOptionTitle))
																		.onMount(titleMount(selected))
																		.children(feature.storyTitle),
																),
															h.div
																.class(
																	classes(
																		baseStyles.element,
																		styles.storyDescriptionMotion,
																		selected && styles.storySelectedDescription,
																	),
																)
																.onMount(descriptionMount(selected))
																.children(
																	h.p
																		.class(
																			classes(
																				baseStyles.element,
																				baseStyles.paragraph,
																				styles.storyDescription,
																			),
																		)
																		.children(renderInlineProse(h, feature.storyDescription)),
																),
														);
												}),
											),
									),
								h.div
									.key("visual-home")
									.class(classes(baseStyles.element, styles.storyVisualHome))
									.children(
										h.figure
											.key("visual")
											.class(classes(baseStyles.element, styles.storyVisual))
											.attr(
												"data-active-feature",
												productFeatures[Math.round(activeIndex)]?.storyTitle ?? "",
											)
											.children(
												productFeatures.map((feature, index) => {
													const selected = sceneStates[index]?.selected === true;
													return h.div
														.key(feature.slug)
														.class(
															classes(
																baseStyles.element,
																styles.storyDemoTransition,

																selected && styles.storySelectedDemo,
															),
														)
														.onMount(sceneMount(selected))
														.attrs({
															"data-story-scene": feature.slug,
															"data-story-scene-index": String(index),
															"aria-hidden": String(!selected),
															inert: selected ? undefined : "",
														})
														.children(FeatureDemo(h, { scene: feature.demoScene }));
												}),
											),
									),
							),
						h.div
							.key("scroll-track")
							.class(classes(baseStyles.element, styles.storyScrollTrack))
							.style({ height: `calc(${sceneCount + 1} * clamp(300px, 42svh, 420px))` })
							.attr("aria-hidden", "true"),
					),
			);
	},
});
