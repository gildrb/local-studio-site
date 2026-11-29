import { Mount, UiSchema } from "@effect/ui";
import { Html } from "@effect/ui/html";
import { Effect, Queue, Schema, Stream } from "effect";
import * as stylex from "@stylexjs/stylex";
import { init, surface } from "vgpu";
import {
	DEFAULT_CAMERA_FOV,
	DEFAULT_OBJECT_YAW,
	DEFAULT_IMPRINT_GRID_SCALE_MULTIPLIER,
	cameraRadiusForBounds,
	cameraRadiusForFov,
	createEve5Renderer,
	type RenderControls,
} from "../../packages/logo-renderer/src/renderer/render.ts";
import {
	resizeCanvas,
	type CanvasLayout,
} from "../../packages/logo-renderer/src/renderer/runtime/canvas-sizing.ts";
import {
	createDrawLoop,
	type DrawLoop,
} from "../../packages/logo-renderer/src/renderer/runtime/frame-loop.ts";
import { loadMesh } from "../../packages/logo-renderer/src/renderer/runtime/load-mesh.ts";
import { createAtmosphereSurface } from "../../packages/logo-renderer/src/renderer/runtime/atmosphere-surface.ts";
import {
	createPointerController,
	syncPointerInteractionMode,
} from "../../packages/logo-renderer/src/renderer/runtime/pointer-input.ts";
import type { HeroRuntimeState } from "../../packages/logo-renderer/src/renderer/runtime/state.ts";
import { assets } from "../domain/asset.ts";
import { styles } from "../styles/sections-styles.ts";
import { classes } from "../ui/sx.ts";

// The renderer package keeps these internal; copied verbatim for DOM parity.
const shaderStyles = stylex.create({
	element: {
		boxSizing: "border-box",
		"::before": { boxSizing: "border-box" },
		"::after": { boxSizing: "border-box" },
	},
	container: {
		position: "absolute",
		zIndex: 1,
		top: {
			default: "clamp(72px, 11svh, 120px)",
			"@media (max-width: 900px)": "24px",
		},
		left: "50%",
		width: {
			default: "clamp(720px, 58vw, 940px)",
			"@media (max-width: 900px)": "min(96vw, 620px)",
		},
		aspectRatio: "1.52",
		transform: "translateX(-50%)",
		pointerEvents: "none",
		contain: "layout paint",
	},
	layer: {
		position: "absolute",
		top: 0,
		right: 0,
		bottom: 0,
		left: 0,
		display: "block",
		width: "100%",
		height: "100%",
	},
	canvas: {
		opacity: 1,
	},
	canvasPending: { visibility: "hidden" },
	posterImage: {
		display: "block",
		width: "100%",
		height: "100%",
	},
});

const LOGO_VIEWPORT_ASPECT = 1.52;

const DEFAULT_CONTROLS: RenderControls = {
	yaw: DEFAULT_OBJECT_YAW,
	pitch: 0,
	radius: cameraRadiusForFov(DEFAULT_CAMERA_FOV),
	fov: DEFAULT_CAMERA_FOV,
	envYaw: 0,
	envPitch: 0,
	insideRendering: true,
	outsideRendering: true,
	material: "glass",
	wireframe: false,
	showEnv: false,
};

const INITIAL_CANVAS_LAYOUT: CanvasLayout = { width: 1, height: 1 };

function prefersReducedMotionSync(): boolean {
	return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

// Watches the display's resolution change, as the phase helper did.
function watchDevicePixelRatio(onChange: (dpr: number) => void) {
	let dpr = window.devicePixelRatio;
	let query = window.matchMedia(`(resolution: ${dpr}dppx)`);
	const listener = () => {
		dpr = window.devicePixelRatio;
		query.removeEventListener("change", listener);
		query = window.matchMedia(`(resolution: ${dpr}dppx)`);
		query.addEventListener("change", listener);
		onChange(dpr);
	};
	query.addEventListener("change", listener);
	return {
		dpr,
		stop: () => {
			query.removeEventListener("change", listener);
		},
	};
}

type LocalAiLogoMessageRef = (typeof LocalAiLogoMessage)["Type"];

export const LocalAiLogoMessage = UiSchema.TaggedEnum({
	ReportedPending: {},
	RevealedFirstFrame: {},
	ReportedFallback: {},
});

// The vgpu render loop the React `<LocalAiLogoShader>` used to own, hosted by
// the mount on the renderer container. One stream value per lifecycle fact.
const RunLogoShader = Mount.makeStream("RunLogoShader", {}, (container: HTMLDivElement) =>
	Stream.callback<LocalAiLogoMessageRef>(
		Effect.fnUntraced(function* (queue) {
			const emit = (message: LocalAiLogoMessageRef) => {
				Queue.offerUnsafe(queue, message);
			};
			const atmosphereCanvas = container.previousElementSibling;
			const foregroundCanvas = container.nextElementSibling;
			const mainCanvas = container.querySelector("canvas");
			if (
				!(atmosphereCanvas instanceof HTMLCanvasElement) ||
				!(foregroundCanvas instanceof HTMLCanvasElement) ||
				!(mainCanvas instanceof HTMLCanvasElement)
			) {
				return;
			}

			const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
			const darkSchemeQuery = window.matchMedia("(prefers-color-scheme: dark)");
			const coarsePointerQuery = window.matchMedia("(pointer: coarse)");

			const controlsRef = {
				current: { ...DEFAULT_CONTROLS, material: "metallic" } as RenderControls,
			};
			const canvasLayoutRef = { current: INITIAL_CANVAS_LAYOUT };
			const devicePixelRatioRef = { current: 1 };
			const coarsePointerRef = { current: coarsePointerQuery.matches };

			let state: HeroRuntimeState | null = null;
			let drawLoop: DrawLoop | null = null;
			let invalidatePointerCanvasRect: () => void = () => {};
			let dprWatcher: ReturnType<typeof watchDevicePixelRatio> | undefined;
			let runFrame = 0;
			let runLoop: () => void = () => {};
			let disposeRuntime: (() => void) | undefined;
			let teardownRuntime: (() => void) | undefined;
			let disposed = false;

			const report = (message: LocalAiLogoMessageRef) => {
				if (!disposed) emit(message);
			};
			const resetLayers = () => report(LocalAiLogoMessage.ReportedPending());
			const reportFallback = () => report(LocalAiLogoMessage.ReportedFallback());
			const reportFirstFrame = () => report(LocalAiLogoMessage.RevealedFirstFrame());

			const requestRender = () => {
				if (state) state.renderRequested = true;
				runLoop();
			};

			// Pause the loop while the hero is offscreen or motion is reduced.
			let active = false;
			let visible = false;
			const updateActive = () => {
				const next = visible && !reducedMotionQuery.matches;
				if (next === active) return;
				active = next;
				runLoop();
			};
			const visibilityObserver = new IntersectionObserver(
				(entries) => {
					visible = (entries.at(-1)?.isIntersecting ?? false) || visible;
					updateActive();
				},
				{ threshold: 0 },
			);
			visibilityObserver.observe(atmosphereCanvas);

			const tick = (time: number) => {
				runFrame = 0;
				if (drawLoop?.step(time)) runFrame = requestAnimationFrame(tick);
				else drawLoop?.stop();
			};
			runLoop = () => {
				if (!active || runFrame || !drawLoop) return;
				drawLoop.start();
				runFrame = requestAnimationFrame(tick);
			};

			const sizeObserver = new ResizeObserver((entries) => {
				const entry = entries.at(-1);
				if (!entry) return;
				canvasLayoutRef.current = {
					width: entry.contentRect.width,
					height: entry.contentRect.height,
				};
				requestRender();
				invalidatePointerCanvasRect();
			});
			sizeObserver.observe(container);

			const coarseListener = () => {
				coarsePointerRef.current = coarsePointerQuery.matches;
				if (state) syncPointerInteractionMode(state, coarsePointerRef.current);
				requestRender();
			};
			coarsePointerQuery.addEventListener("change", coarseListener);

			const begin = () => {
				const freshState: HeroRuntimeState = {
					cancelled: false,
					renderRequested: true,
					cleanup: undefined,
					mouseEnvYaw: controlsRef.current.envYaw,
					targetMouseEnvYaw: controlsRef.current.envYaw,
					mouseEnvPitch: controlsRef.current.envPitch,
					targetMouseEnvPitch: controlsRef.current.envPitch,
					asciiMouseX: 0,
					asciiMouseY: 0,
					targetAsciiMouseX: 0,
					targetAsciiMouseY: 0,
					brushCellX: 0,
					brushCellY: 0,
					previousRenderedBrushCellX: 0,
					previousRenderedBrushCellY: 0,
					hasBrushCell: false,
					hasRenderedBrushCell: false,
					brushActive: false,
					paintGridScaleMultiplier: DEFAULT_IMPRINT_GRID_SCALE_MULTIPLIER,
					targetBrushActive: false,
					activeMesh: undefined,
					previousFrameTime: performance.now(),
					autoRotateStartTime: performance.now(),
					lastBrushMoveTime: Number.NEGATIVE_INFINITY,
					lastPointerClientX: undefined,
					lastPointerClientY: undefined,
					staticPose: false,
					rippleCellX: 0,
					rippleCellY: 0,
					rippleStartTime: Number.NEGATIVE_INFINITY,
					lastRippleSpawnTime: Number.NEGATIVE_INFINITY,
					pointerInsideCanvas: false,
					isCoarsePointer: coarsePointerRef.current,
					paintOnHover: false,
					depthReveal: true,
					depthOpening: 0,
					baseObjectYaw: 0,
				};
				controlsRef.current.insideRendering = false;
				controlsRef.current.yaw = freshState.baseObjectYaw;
				state = freshState;

				resetLayers();
				if (reducedMotionQuery.matches || prefersReducedMotionSync()) {
					reportFallback();
					return;
				}
				// On narrow viewports the padded bloom pass swallows the mesh and
				// the render degenerates into fog; the poster is the accurate visual.
				if (container.clientWidth < 560) {
					reportFallback();
					return;
				}

				const pointerController = createPointerController({
					state: freshState,
					controlsRef,
					canvasRef: { current: mainCanvas },
					coarsePointerRef,
					canvasLayoutRef,
					devicePixelRatioRef,
					requestRender,
				});
				invalidatePointerCanvasRect = pointerController.invalidateCanvasRect;

				const stopSetup = () => {
					freshState.cancelled = true;
					pointerController.detach();
					dprWatcher?.stop();
					invalidatePointerCanvasRect = () => {};
					freshState.cleanup = undefined;
					if (state === freshState) state = null;
					drawLoop = null;
				};

				void (async () => {
					try {
						if (!navigator.gpu) {
							reportFallback();
							return;
						}
						const [meshResult, gpuResult] = await Promise.allSettled([
							loadMesh(assets.logoMesh),
							init(),
						]);
						if (meshResult.status === "rejected") {
							if (gpuResult.status === "fulfilled") gpuResult.value.dispose();
							throw meshResult.reason;
						}
						if (gpuResult.status === "rejected") throw gpuResult.reason;
						const mesh = meshResult.value;
						const gpu = gpuResult.value;
						if (freshState.cancelled) {
							gpu.dispose();
							return;
						}
						controlsRef.current.radius = cameraRadiusForBounds(
							DEFAULT_CAMERA_FOV,
							mesh.bounds,
							LOGO_VIEWPORT_ASPECT,
						);
						const initialRect = container.getBoundingClientRect();
						if (initialRect.width > 0 && initialRect.height > 0) {
							canvasLayoutRef.current = { width: initialRect.width, height: initialRect.height };
						}
						resizeCanvas(mainCanvas, canvasLayoutRef, devicePixelRatioRef);

						const canvasSurface = surface(gpu, mainCanvas, {
							autoResize: false,
							size: [mainCanvas.width, mainCanvas.height],
							alphaMode: "premultiplied",
						});
						const atmosphere = createAtmosphereSurface(
							gpu,
							atmosphereCanvas,
							mainCanvas,
							requestRender,
							freshState.cancelled ? undefined : foregroundCanvas,
						);
						const renderer = createEve5Renderer(gpu, mesh, {
							theme: "dark",
							environmentTheme: darkSchemeQuery.matches ? "dark" : "light",
							bloom: true,
							backRefraction: false,
						});
						let gpuDisposed = false;
						let drawLoopDispose: ReturnType<typeof createDrawLoop> | undefined;
						let unsubscribeGpuError = () => {};
						const dispose = () => {
							if (gpuDisposed) return;
							gpuDisposed = true;
							drawLoop = null;
							drawLoopDispose?.dispose();
							unsubscribeGpuError();
							renderer.dispose();
							atmosphere.dispose();
							canvasSurface.dispose();
							gpu.dispose();
							disposeRuntime = undefined;
						};
						disposeRuntime = dispose;
						unsubscribeGpuError = gpu.onError(() => {
							if (freshState.cancelled || gpuDisposed) return;
							reportFallback();
							freshState.cancelled = true;
							dispose();
						});
						void gpu.gpu.lost.then((info) => {
							if (freshState.cancelled || gpuDisposed || info?.reason === "destroyed") return;
							reportFallback();
							freshState.cancelled = true;
							dispose();
						});
						freshState.previousFrameTime = performance.now();
						freshState.autoRotateStartTime = freshState.previousFrameTime;
						drawLoopDispose = createDrawLoop({
							state: freshState,
							canvas: mainCanvas,
							surface: canvasSurface,
							atmosphere,
							renderer,
							controlsRef,
							canvasLayoutRef,
							devicePixelRatioRef,
							onCanvasRevealed: () => {
								void gpu.device.queue
									.flush()
									.then(() => {
										if (!freshState.cancelled && !gpuDisposed) reportFirstFrame();
									})
									.catch(() => {
										if (freshState.cancelled || gpuDisposed) return;
										reportFallback();
										freshState.cancelled = true;
										dispose();
									});
							},
							onFallback: reportFallback,
							onFatalError: dispose,
						});
						drawLoop = drawLoopDispose;
						requestRender();
					} catch {
						disposeRuntime?.();
						disposeRuntime = undefined;
						if (!freshState.cancelled) reportFallback();
					}
				})();

				teardownRuntime = () => {
					freshState.cancelled = true;
					stopSetup();
					disposeRuntime?.();
				};
			};

			dprWatcher = watchDevicePixelRatio((dpr) => {
				devicePixelRatioRef.current = dpr;
				requestRender();
				invalidatePointerCanvasRect();
			});
			devicePixelRatioRef.current = dprWatcher.dpr;

			// A scheme or motion-preference change restarts the renderer, as
			// the React effect's dependency list did.
			const restart = () => {
				teardownRuntime?.();
				teardownRuntime = undefined;
				begin();
			};
			darkSchemeQuery.addEventListener("change", restart);
			reducedMotionQuery.addEventListener("change", restart);

			begin();
			updateActive();

			yield* Effect.addFinalizer(() =>
				Effect.sync(() => {
					disposed = true;
					runLoop = () => {};
					if (runFrame) cancelAnimationFrame(runFrame);
					drawLoop?.stop();
					visibilityObserver.disconnect();
					sizeObserver.disconnect();
					coarsePointerQuery.removeEventListener("change", coarseListener);
					darkSchemeQuery.removeEventListener("change", restart);
					reducedMotionQuery.removeEventListener("change", restart);
					dprWatcher.stop();
					teardownRuntime?.();
				}),
			);
		}),
	),
);

export const LocalAiLogo = Html.component({
	name: "LocalAiLogo",
	model: Schema.Struct({ ready: Schema.Boolean }),
	message: LocalAiLogoMessage,
}).make({
	init: () => ({ ready: false }),
	update: {
		ReportedPending: ($) => $.evolve({ ready: false }),
		RevealedFirstFrame: ($) => $.evolve({ ready: true }),
		ReportedFallback: ($) => $.evolve({ ready: false }),
	},
	view: (h, model) => {
		const pending = classes(styles.heroAtmosphere, !model.ready && styles.heroAtmospherePending);
		const foregroundPending = classes(
			styles.heroAtmosphere,
			styles.heroAtmosphereForeground,
			!model.ready && styles.heroAtmospherePending,
		);
		// The backdrop belongs to the logo so the component's view has one
		// root, as Effect UI views do; the DOM is the same as the React
		// version's.
		return h.div
			.class(classes(styles.heroBackdrop))
			.attr("aria-hidden", "true")
			.children(
				model.ready
					? []
					: h.div
							.key("placeholder")
							.class(classes(styles.heroAtmosphere, styles.heroAtmospherePlaceholder))
							.attr("aria-hidden", "true")
							.children(
								h.picture.class(classes(styles.heroAtmosphereBackgroundPoster)).children(
									h.source
										.attr("media", "(prefers-color-scheme: light)")
										.attr("srcSet", assets.heroAtmosphereDay),
									h.img
										.class(classes(styles.heroAtmosphereImage))
										.attrs({
											src: assets.heroAtmosphereNight,
											alt: "",
											draggable: "false",
											decoding: "sync",
										})
										.attr("fetchpriority", "high"),
								),
							),
				h.canvas.key("atmosphere").class(pending).attr("aria-hidden", "true"),
				h.div
					.key("shader")
					.class(classes(shaderStyles.element, shaderStyles.container, styles.heroRender))
					.attr("aria-hidden", "true")
					.onMount(RunLogoShader())
					.children(
						h.canvas.class(
							classes(
								shaderStyles.element,
								shaderStyles.layer,
								shaderStyles.canvas,
								!model.ready && shaderStyles.canvasPending,
							),
						),
					),
				h.canvas.key("foreground").class(foregroundPending).attr("aria-hidden", "true"),
				model.ready
					? []
					: [
							h.div
								.key("poster")
								.class(classes(shaderStyles.element, shaderStyles.container, styles.heroRender))
								.children(
									h.picture.class(classes(shaderStyles.element, shaderStyles.layer)).children(
										h.source
											.attr("media", "(prefers-color-scheme: dark)")
											.attr("srcSet", assets.heroRenderNight),
										h.img
											.class(classes(shaderStyles.element, shaderStyles.posterImage))
											.attrs({
												src: assets.heroRenderDay,
												alt: "",
												width: "1509",
												height: "993",
												draggable: "false",
												decoding: "sync",
											})
											.attr("fetchpriority", "high"),
									),
								),
							h.picture
								.key("foreground-poster")
								.class(
									classes(
										styles.heroAtmosphere,
										styles.heroAtmospherePlaceholder,
										styles.heroAtmosphereForeground,
									),
								)
								.attr("aria-hidden", "true")
								.children(
									h.source
										.attr("media", "(prefers-color-scheme: light)")
										.attr("srcSet", assets.heroAtmosphereForegroundDay),
									h.img
										.class(classes(styles.heroAtmosphereImage))
										.attrs({
											src: assets.heroAtmosphereForegroundNight,
											alt: "",
											draggable: "false",
											decoding: "sync",
										})
										.attr("fetchpriority", "high"),
								),
						],
			);
	},
});
