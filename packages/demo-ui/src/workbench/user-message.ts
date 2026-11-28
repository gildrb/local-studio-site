import type { Html } from "@effect/ui/html";
import { demoStyles } from "../styles/demo-root.styles.ts";
import { classes } from "../ui/sx.ts";
import { styles } from "./user-message.styles.ts";

export function UserMessage<M>(
	h: Html.H<M>,
	props: { readonly message: { readonly text: string } },
) {
	return h.article
		.class(classes(demoStyles.reset, styles.article7))
		.children(
			h.div
				.class(classes(demoStyles.reset, demoStyles.chatMarkdown, styles.chatMarkdown))
				.children(props.message.text),
		);
}
