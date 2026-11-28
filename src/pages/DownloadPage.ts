import { Head } from "@effect/ui";
import { Html } from "@effect/ui/html";
import { Schema } from "effect";
import { baseStyles } from "../styles/base-styles";
import { CtaPair } from "../components/Links";
import { PageIntro } from "../components/PageIntro";
import { PageShell } from "../components/PageShell";
import { docsPath, downloadLabel } from "../domain/route";
import { release } from "../domain/release";
import { styles } from "../styles/pages-styles";
import { classes } from "../ui/sx";

export const DownloadPage = Html.component({
	name: "DownloadPage",
	model: Schema.Struct({}),
	message: Schema.Never,
}).make({
	init: () => ({}),
	update: ($) => $.model,
	head: () => [Head.title(downloadLabel())],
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
