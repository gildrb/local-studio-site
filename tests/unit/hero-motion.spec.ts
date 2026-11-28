import { expect, test } from "vite-plus/test";
import { readFileSync } from "node:fs";

const hero = readFileSync("src/sections/Hero.ts", "utf8");
const styles = readFileSync("src/styles/sections-styles.ts", "utf8");
const renderer = readFileSync("packages/logo-renderer/src/renderer/index.tsx", "utf8");

test("hero copy and demo mount fully visible without entrance effects", () => {
	for (const token of [
		"HeroEntrance",
		"useAnimationControls",
		"useLayoutEffect",
		"motion/react",
		"Suspense",
		"lazy(",
	]) {
		expect(hero).not.toContain(token);
	}
	expect(hero).toContain('import { HeroDemo } from "@local-studio/demo-ui/hero"');
	expect(hero).toContain('.id("product")');
});

test("reload shows covered atmosphere and framed logo until the first GPU frame", () => {
	const logo = readFileSync("src/logo/LocalAiLogo.ts", "utf8");
	expect(logo).toContain("RevealedFirstFrame: ($) => $.evolve({ ready: true })");
	expect(logo.match(/!model\.ready && styles\.heroAtmospherePending/g)).toHaveLength(2);
	expect(logo).toContain("heroAtmospherePending");
	expect(logo).toContain("posterImage");
	expect(logo).toContain("heroAtmosphereDay");
	expect(styles).toContain('objectFit: "cover"');
	expect(logo).toContain("ReportedPending: ($) => $.evolve({ ready: false })");
	expect(logo).toContain("ReportedFallback: ($) => $.evolve({ ready: false })");
	expect(renderer).not.toContain("fallbackPlaceholderTimerRef");
	expect(renderer).toContain("if (!state.cancelled) handleFallback()");
	const backdrop = styles.split("heroBackdrop: {")[1]?.split("heroAtmosphere:")[0] ?? "";
	expect(backdrop).not.toContain("animationName");
});

test("live logo stays hidden until the poster handoff and starts without depth deformation", () => {
	expect(renderer).toContain("const [fallbackVisible, setFallbackVisible] = useState(true)");
	expect(renderer).toContain("fallbackVisible && rendererStyles.canvasPending");
	expect(renderer).toContain("depthOpening: 0,");
	expect(renderer).not.toContain("depthOpening: depthReveal ? 1 : 0");
});

test("intro material clears empty apertures transparently", () => {
	const material = readFileSync(
		"packages/logo-renderer/src/renderer/render/intro-material.ts",
		"utf8",
	);
	expect(material).toContain("clearColor: [0, 0, 0, 0]");
});
