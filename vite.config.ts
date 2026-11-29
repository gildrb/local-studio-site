import { defineConfig, lazyPlugins } from "vite-plus";
import { wgslVitePlugin } from "@vgpu/wgsl/loader-vite";

const root = import.meta.dirname;

export default defineConfig(({ command }) => ({
	appType: "mpa",
	// Resolve public raw SVGs through their served URL, not the /public filesystem path.
	resolve: {
		alias: {
			"#sponsor-svg": "/images/sponsors",
		},
	},
	plugins:
		lazyPlugins(async () => {
			if (process.env["VITEST"]) return [wgslVitePlugin()];
			const [{ default: stylex }, { sitePlugin }, { plugin: htmlServer }] = await Promise.all([
				import("@stylexjs/unplugin/vite"),
				import("./scripts/site-plugin"),
				import("@effect/ui/html/HtmlServerVite"),
			]);
			return [
				stylex({
					dev: command === "serve",
					runtimeInjection: false,
					useCSSLayers: true,
					unstable_moduleResolution: { type: "commonJS", rootDir: root },
				}),
				wgslVitePlugin(),
				// htmlServer first: its SSR middleware must run before the site
				// plugin's 404 fallback in the post-middleware phase.
				htmlServer({ entry: "/src/entry.server.ts", origin: "https://localstudio.ai" }),
				sitePlugin(),
			];
		}) ?? [],
	server: { host: "127.0.0.1", port: 5173 },
	preview: { host: "127.0.0.1", port: 4173 },
	builder: {},
	build: {
		target: "esnext",
		cssCodeSplit: false,
		manifest: true,
	},
	pack: {
		entry: [
			"packages/logo-renderer/scripts/render-snapshot.ts",
			"packages/logo-renderer/scripts/render-atmosphere.ts",
		],
		outDir: "packages/logo-renderer/node_modules/.cache/render",
		format: ["esm"],
		platform: "node",
		dts: false,
		deps: { neverBundle: [/^vgpu(?:\/|$)/, "pngjs"] },
		plugins: [wgslVitePlugin({ minify: false })],
	},
	test: {
		// Vitest v4 compatibility: preserve mock call history.
		// Remove after tests no longer rely on calls from setup or earlier tests.
		// https://viteplus.dev/guide/vitest-v5#remove-unneeded-compatibility-settings
		// https://vitest.dev/guide/migration/#clearmocks-is-enabled-by-default
		clearMocks: false,
		include: ["tests/unit/**/*.spec.{ts,js}"],
		environment: "node",
	},
	fmt: {
		useTabs: true,
		ignorePatterns: [
			".agents/**",
			".playwright-mcp/**",
			"index.html",
			"wrangler.jsonc",
			"worker/routes.ts",
			"asset-manifest.json",
			"design-manifest.json",
			"public/**",
			"pnpm-lock.yaml",
		],
	},
	lint: {
		categories: { correctness: "error", suspicious: "error", pedantic: "off" },
		plugins: ["typescript", "unicorn", "oxc", "import"],
		options: {
			typeAware: true,
			typeCheck: true,
			reportUnusedDisableDirectives: "error",
		},
		ignorePatterns: [
			"node_modules/**",
			"dist/**",
			".agent/**",
			".agents/**",
			".claude/**",
			".codex/**",
			".continue/**",
			".cursor/**",
			".gemini/**",
			".opencode/**",
			".pi/**",
			".roo/**",
			".windsurf/**",
		],
		rules: {
			// Preserve valid coercions, calibrated numeric constants and intentional scope.
			"typescript/consistent-return": "off",
			"typescript/no-base-to-string": "off",
			"typescript/no-unnecessary-type-conversion": "off",
			"typescript/no-unnecessary-boolean-literal-compare": "off",
			"typescript/restrict-template-expressions": "off",
			"unicorn/consistent-function-scoping": "off",
			"oxc/approx-constant": "off",
			"typescript/no-explicit-any": "error",
			"typescript/no-unsafe-assignment": "error",
			"typescript/no-unsafe-call": "error",
			"typescript/no-unsafe-member-access": "error",
			"typescript/no-unsafe-argument": "error",
			"typescript/no-unsafe-return": "error",
			"typescript/no-floating-promises": "error",
			"typescript/no-misused-promises": "warn",
			"import/no-unassigned-import": "off",
		},
		overrides: [
			{
				files: ["src/env.d.ts"],
				rules: { "typescript/triple-slash-reference": "off" },
			},
		],
	},
}));
