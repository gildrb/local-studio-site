import { pageHead } from "../ui/head.ts";
import { Html } from "@effect/ui/html";
import { Schema } from "effect";
import { baseStyles } from "../styles/base-styles.ts";
import { CtaPair } from "../components/Links.ts";
import { PageIntro } from "../components/PageIntro.ts";
import { PageShell } from "../components/PageShell.ts";
import { docsPath, downloadLabel, downloadPath } from "../domain/route.ts";
import { release } from "../domain/release.ts";
import { styles } from "../styles/pages-styles.ts";
import { classes } from "../ui/sx.ts";

export const DownloadPage = Html.component({
	name: "DownloadPage",
	model: Schema.Struct({}),
	message: Schema.Never,
}).make({
	init: () => ({}),
	update: ($) => $.model,
	head: () => pageHead(downloadLabel(), downloadPath),
	view: (h) =>
		PageShell(h, {
			backHref: "/",
			children: [
				PageIntro(h, {
					sx: styles.downloadIntro,
					id: "download-page-title",
					title: downloadLabel(),
					description: [
						"The desktop app for running local controllers, models, providers, and coding agents on Apple Silicon.",
						h.small
							.class(classes(baseStyles.element, styles.downloadMeta))
							.children([
								h.span
									.class(classes(baseStyles.element))
									.children(release.label.replace(" ", "\u00A0")),
								h.span.class(classes(baseStyles.element)).children(release.arch),
								h.span.class(classes(baseStyles.element)).children("macOS"),
								h.span.class(classes(baseStyles.element)).children("hosted on GitHub Releases"),
							]),
					],
					actions: CtaPair(h, {
						sx: styles.downloadCta,
						primary: { href: release.url, label: "Download DMG" },
						secondary: {
							href: `${docsPath}#prerequisites`,
							label: "Read Prerequisites",
						},
					}),
				}),
			],
		}),
});
