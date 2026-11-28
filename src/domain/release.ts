import { downloadPath } from "./route.ts";
import { site } from "./site.ts";

/**
 * Local Studio is built from source; the repository has no downloadable
 * releases yet. Everything marketing pages say about "the download" flows
 * through this module.
 */
export const release = {
	platform: "macOS 26+ (Apple Silicon) and Linux",
	license: "MIT",
	repository: site.products.localStudio.repository,
	releases: `${site.products.localStudio.repository}/releases`,
	clone: `${site.products.localStudio.repository}.git`,
	install: "nu macos/build.nu --configuration Release",
	requirements: ["Xcode 26+", "Rust 1.98", "Nushell"],
	linuxNotes: "linux/AGENTS.md",
	sitePath: downloadPath,
} as const;
