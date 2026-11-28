import type { Html } from "@effect/ui/html";
import { demoStyles } from "../styles/demo-root.styles.ts";
import type { IconComponent } from "../ui/icon-registry.ts";
import { classes } from "../ui/sx.ts";
import { styles } from "./left-sidebar-nav.styles.ts";

export function NavItemDesktop<M>(
	h: Html.H<M>,
	props: {
		readonly href: string;
		readonly label: string;
		readonly Icon: IconComponent;
		readonly active: boolean;
	},
) {
	return h.a
		.class(classes(demoStyles.reset, styles.link, props.active ? styles.active : styles.idle))
		.attrs({ href: props.href, title: props.label })
		.children(
			props.Icon(h, {
				strokeWidth: 1.6,
				className: classes(
					demoStyles.reset,
					styles.icon,
					props.active ? styles.iconActive : styles.iconIdle,
				),
			}),
			h.span.class(classes(demoStyles.reset, styles.span29)).children(props.label),
		);
}
