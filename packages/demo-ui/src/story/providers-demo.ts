import { Html } from "@effect/ui/html";
import { classes } from "../ui/sx.ts";
import { demoStyles } from "../styles/demo-root.styles.ts";
import { styles } from "./providers-demo.styles.ts";
import { STORY_CROP } from "./demo-frame.ts";
import { DemoShell } from "./demo-shell.ts";

const ProviderRow = <M>(
	h: Html.H<M>,
	options: { readonly name: string; readonly kind: string; readonly connected: boolean },
) =>
	h.div
		.class(classes(demoStyles.reset, styles.providerRow))
		.children(
			h.div
				.class(classes(demoStyles.reset))
				.children(
					h.div.class(classes(demoStyles.reset, styles.providerName)).children(options.name),
					h.div.class(classes(demoStyles.reset, styles.providerKind)).children(options.kind),
				),
			options.connected
				? h.span.class(classes(demoStyles.reset, styles.connected)).children("Connected")
				: h.span.class(classes(demoStyles.reset, styles.button)).children("Test Connection"),
		);

export const ProvidersDemo = <M>(h: Html.H<M>) =>
	DemoShell(h, {
		props: { label: "Providers", scene: "providers", crop: STORY_CROP },
		slots: {
			content: [
				h.div.class(classes(demoStyles.reset, styles.page)).children(
					h.h3.class(classes(demoStyles.reset, styles.pageTitle)).children("Settings → Providers"),
					h.p
						.class(classes(demoStyles.reset, styles.pageSubtitle))
						.children(
							"Keys go to Eukhe's auth.json (mode 0600); endpoints go to models.json. New models show up in the thread model picker right away.",
						),
					ProviderRow(h, {
						name: "Anthropic",
						kind: "Built-in provider · API key",
						connected: true,
					}),
					ProviderRow(h, {
						name: "OpenAI",
						kind: "Built-in provider · API key",
						connected: true,
					}),
					ProviderRow(h, {
						name: "gpu-box.internal:8000",
						kind: "OpenAI-compatible endpoint · /v1",
						connected: false,
					}),
					h.div
						.class(classes(demoStyles.reset))
						.children(
							h.span
								.class(classes(demoStyles.reset, styles.buttonAccent))
								.children("Add Provider…"),
							h.span
								.class(classes(demoStyles.reset, styles.footnote))
								.children(
									"  OpenAI-compatible, OpenAI Responses, or Anthropic. Test Connection lists its models.",
								),
						),
					h.p
						.class(classes(demoStyles.reset, styles.footnote))
						.children(
							"Engines running on the Local fleet appear in the thread model picker with one click.",
						),
				),
			],
		},
	});
