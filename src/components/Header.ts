import { Command, Component, Mount, UiSchema } from "@effect/ui";
import { Html } from "@effect/ui/html";
import { Effect, Queue, Schema, Stream } from "effect";
import { baseStyles, type PublicStyle } from "../styles/base-styles.ts";
import * as stylex from "@stylexjs/stylex";
import { site } from "../domain/site.ts";
import { downloadLabel, downloadPath, homePath, productNav, resourceNav } from "../domain/route.ts";
import {
	closedNav,
	desktopMenu,
	isMobileOpen,
	reduceNav,
	type MenuId,
	type NavSurface,
} from "../domain/nav.ts";
import { headerStyles } from "../styles/header-styles.ts";
import { shellStyles } from "../styles/shell-styles.ts";
import { classes } from "../ui/sx.ts";
import { ArrowLeftIcon, ChevronDownIcon, EqualIcon, XIcon } from "../ui/icons.ts";
import { BrandLogo } from "./BrandLogo.ts";
import { DownloadButton, Link } from "./Links.ts";
import { Footer } from "./Footer.ts";
import { SkySelection } from "../hooks/SkySelection.ts";

type NavLink = {
	readonly label: string;
	readonly href: string;
	readonly external?: true;
};

const products = productNav();

const resources = resourceNav().map((item) => ({
	label: item.label,
	href: item.href,
})) satisfies readonly NavLink[];

const menuColumns: Record<MenuId, readonly (readonly NavLink[])[]> = {
	products: [products],
	resources: [resources],
};
const githubUrl = site.products.localStudio.repository;
const mobileQuery = "(max-width: 900px)";
const sheetId = "nav-sheet";

// The encoded form of `NavSurface` for the Model.
const Surface = Schema.Literals(["closed", "desktop-products", "desktop-resources", "mobile"]);
type EncodedSurface = typeof Surface.Type;

const toSurface = (encoded: EncodedSurface): NavSurface =>
	encoded === "closed"
		? closedNav
		: encoded === "mobile"
			? { kind: "mobile" }
			: { kind: "desktop", menu: encoded === "desktop-products" ? "products" : "resources" };

const fromSurface = (surface: NavSurface): EncodedSurface =>
	surface.kind === "closed"
		? "closed"
		: surface.kind === "mobile"
			? "mobile"
			: surface.menu === "products"
				? "desktop-products"
				: "desktop-resources";

const MenuIdSchema = Schema.Literals(["products", "resources"]);

export const HeaderMessage = UiSchema.TaggedEnum({
	PressedTrigger: { menu: MenuIdSchema, keyboard: Schema.Boolean },
	HoveredTrigger: { menu: MenuIdSchema },
	EnteredHeader: {},
	LeftHeader: {},
	ClickedNavLink: {},
	CompletedMenuCloseWait: {},
	DismissedPopover: { menu: MenuIdSchema, open: Schema.Boolean },
	PressedMenuKey: { key: Schema.String },
	PressedTriggerArrow: { menu: MenuIdSchema, last: Schema.Boolean },
	ToggledSheet: { open: Schema.Boolean },
	PressedEscapeInSheet: {},
	ToggledMobileGroup: { group: MenuIdSchema, open: Schema.Boolean },
	ChangedViewport: { mobile: Schema.Boolean },
	UpdatedMegaOffset: { offset: Schema.Number },
});

type HeaderMessage = typeof HeaderMessage.Type;

// Measures the mega menu's grid offset from its trigger, again on resize.
const MeasureMenuOffset = Mount.makeStream(
	"MeasureMenuOffset",
	{ args: Schema.Struct({ menu: MenuIdSchema }) },
	(node: HTMLElement, { menu }) =>
		Stream.callback<number>((queue) =>
			Effect.acquireRelease(
				Effect.sync(() => {
					const trigger = document.querySelector<HTMLElement>(`[aria-controls="nav-menu-${menu}"]`);
					const measure = () => {
						if (trigger === null) return;
						const triggerText =
							trigger.getBoundingClientRect().left -
							node.getBoundingClientRect().left +
							Number.parseFloat(getComputedStyle(trigger).paddingLeft);
						Queue.offerUnsafe(queue, triggerText);
					};
					measure();
					window.addEventListener("resize", measure);
					return () => window.removeEventListener("resize", measure);
				}),
				(remove) => Effect.sync(remove),
			),
		),
);

// Keeps `#content` and the footer inert while the mobile sheet is open, and
// reports viewport crossings between the mobile and desktop layouts.
const SyncSheet = Mount.makeStream(
	"SyncSheet",
	{ args: Schema.Struct({ open: Schema.Boolean }) },
	(_node: HTMLElement, _args, changes) =>
		Stream.merge(
			changes.pipe(
				Stream.mapEffect(({ open }) =>
					Effect.sync(() => {
						const content = document.getElementById("content");
						if (content !== null) {
							if (open) content.setAttribute("inert", "");
							else content.removeAttribute("inert");
						}
						const footer = document.querySelector("footer");
						if (footer !== null) {
							if (open) footer.setAttribute("inert", "");
							else footer.removeAttribute("inert");
						}
						return true;
					}),
				),
				Stream.drain,
			),
			Stream.callback<boolean>((queue) =>
				Effect.acquireRelease(
					Effect.sync(() => {
						const media = window.matchMedia(mobileQuery);
						const report = () => Queue.offerUnsafe(queue, media.matches);
						report();
						media.addEventListener("change", report);
						return () => media.removeEventListener("change", report);
					}),
					(remove) => Effect.sync(remove),
				),
			),
		),
);

const FocusMenuItem = Command.make(
	"FocusMenuItem",
	{ args: Schema.Struct({ menu: MenuIdSchema, key: Schema.String }) },
	({ menu, key }) =>
		Effect.sync(() => {
			const menuElement = document.getElementById(`nav-menu-${menu}`);
			if (menuElement === null) return;
			const items = [...menuElement.querySelectorAll<HTMLElement>('[role="menuitem"]')];
			if (items.length === 0) return;
			const current = items.findIndex((item) => item === document.activeElement);
			const next =
				key === "Home"
					? 0
					: key === "End"
						? items.length - 1
						: (current + (key === "ArrowDown" ? 1 : -1) + items.length) % items.length;
			items[next]?.focus();
		}),
);

const FocusMenuEdge = Command.make(
	"FocusMenuEdge",
	{ args: Schema.Struct({ menu: MenuIdSchema, last: Schema.Boolean }) },
	({ menu, last }) =>
		// One frame: the update that opened the menu renders before focus lands.
		Effect.sleep("16 millis").pipe(
			Effect.flatMap(() =>
				Effect.sync(() => {
					const items = document.querySelectorAll<HTMLElement>(
						`#nav-menu-${menu} [role="menuitem"]`,
					);
					const index = last ? items.length - 1 : 0;
					items[index]?.focus();
				}),
			),
		),
);

const WaitBeforeMenuClose = Command.make("WaitBeforeMenuClose", {}, () =>
	Effect.sleep("100 millis").pipe(Effect.as(HeaderMessage.CompletedMenuCloseWait())),
);

const FocusMenuTrigger = Command.make(
	"FocusMenuTrigger",
	{ args: Schema.Struct({ menu: MenuIdSchema }) },
	({ menu }) =>
		Effect.sync(() => {
			const trigger = document.querySelector<HTMLElement>(`[aria-controls="nav-menu-${menu}"]`);
			trigger?.focus();
		}),
);

const FocusSheetToggle = Command.make("FocusSheetToggle", {}, () =>
	Effect.sync(() => {
		const toggle = document.querySelector<HTMLElement>(`[aria-controls="${sheetId}"]`);
		toggle?.focus();
	}),
);

function menuItems(
	h: Html.H<HeaderMessage>,
	items: readonly NavLink[],
	options: {
		readonly sx?: PublicStyle;
		readonly itemSx?: PublicStyle;
		readonly desktop?: boolean;
	},
) {
	return h.ul
		.class(classes(baseStyles.list, baseStyles.element, options.sx))
		.attrs(options.desktop ? { role: "none" } : {})
		.children(
			items.map((item) =>
				h.li
					.key(item.label)
					.class(classes(baseStyles.element))
					.attrs(options.desktop ? { role: "none" } : {})
					.children(
						item.external
							? h.a
									.class(
										classes(
											baseStyles.element,
											baseStyles.interactive,
											baseStyles.focusable,
											options.itemSx,
										),
									)
									.attrs({
										href: item.href,
										target: "_blank",
										rel: "noreferrer",
										...(options.desktop ? { role: "menuitem" } : {}),
									})
									.on("click", () => HeaderMessage.ClickedNavLink())
									.children(item.label)
							: Link(h, { href: item.href, sx: options.itemSx, children: item.label }).on(
									"click",
									() => HeaderMessage.ClickedNavLink(),
								),
					),
			),
		);
}

export const Shell = Html.component({
	name: "Shell",
	props: Schema.Struct({
		backHref: Schema.optional(Schema.String),
		className: Schema.optional(Schema.String),
	}),
	slots: ["content"],
	model: Schema.Struct({
		surface: Surface,
		hoverLeft: Schema.Boolean,
		productsOpen: Schema.Boolean,
		resourcesOpen: Schema.Boolean,
		megaOffset: Schema.Number,
	}),
	message: HeaderMessage,
}).make({
	init: () => ({
		surface: "closed",
		hoverLeft: false,
		productsOpen: false,
		resourcesOpen: false,
		megaOffset: 0,
	}),
	update: {
		PressedTrigger: ($, { menu, keyboard }) =>
			desktopMenu(toSurface($.model.surface)) === menu && keyboard
				? $.evolve({ surface: "closed" }).run(FocusMenuTrigger.make({ menu }).pipe(Command.asNoop))
				: $.evolve({
						surface: fromSurface(
							reduceNav(toSurface($.model.surface), { type: "openDesktop", menu }),
						),
					}),
		HoveredTrigger: ($, { menu }) =>
			$.evolve({ hoverLeft: false, surface: `desktop-${menu}` as EncodedSurface }),
		EnteredHeader: ($) => $.evolve({ hoverLeft: false }),
		ClickedNavLink: ($) => $.evolve({ surface: "closed", hoverLeft: false }),
		LeftHeader: ($) =>
			desktopMenu(toSurface($.model.surface)) === null
				? $.model
				: $.evolve({ hoverLeft: true }).run(WaitBeforeMenuClose.make()),
		CompletedMenuCloseWait: ($) =>
			$.model.hoverLeft ? $.evolve({ surface: "closed", hoverLeft: false }) : $.model,
		DismissedPopover: ($, { open }) => (open ? $.model : $.evolve({ surface: "closed" })),
		PressedMenuKey: ($, { key }) => {
			const menu = desktopMenu(toSurface($.model.surface)) ?? "products";
			return $.run(FocusMenuItem.make({ menu, key }).pipe(Command.asNoop));
		},
		PressedTriggerArrow: ($, { menu, last }) =>
			$.evolve({ surface: `desktop-${menu}` as EncodedSurface }).run(
				FocusMenuEdge.make({ menu, last }).pipe(Command.asNoop),
			),
		ToggledSheet: ($, { open }) =>
			$.evolve({
				surface: fromSurface(
					reduceNav(
						toSurface($.model.surface),
						open ? { type: "openMobile" } : { type: "closeMobile" },
					),
				),
			}),
		PressedEscapeInSheet: ($) =>
			$.evolve({ surface: "closed" }).run(FocusSheetToggle.make().pipe(Command.asNoop)),
		ToggledMobileGroup: ($, { group, open }) =>
			// The `name` attribute gives the details elements native exclusivity;
			// the Model follows so the chevrons rotate.
			$.evolve(
				group === "products"
					? { productsOpen: open, resourcesOpen: open ? false : $.model.resourcesOpen }
					: { resourcesOpen: open, productsOpen: open ? false : $.model.productsOpen },
			),
		ChangedViewport: ($, { mobile }) =>
			$.evolve({
				surface: fromSurface(
					reduceNav(
						toSurface($.model.surface),
						mobile ? { type: "viewportMobile" } : { type: "viewportDesktop" },
					),
				),
			}),
		UpdatedMegaOffset: ($, { offset }) => $.evolve({ megaOffset: offset }),
	},
	view: (h, model) => {
		const nav = toSurface(model.surface);
		const openMenu = desktopMenu(nav);
		const mobileOpen = isMobileOpen(nav);
		const chevron = (open: boolean, size: number) =>
			ChevronDownIcon(h, { size, strokeWidth: 1.25 }).class(
				classes(headerStyles.chevron, open && headerStyles.chevronOpen),
			);

		const menu = (id: MenuId, label: string) => {
			const open = openMenu === id;
			return h.div.class(classes(baseStyles.element, headerStyles.menu)).children(
				h.button
					.class(
						classes(
							baseStyles.element,
							baseStyles.interactive,
							baseStyles.focusable,
							baseStyles.button,
							headerStyles.menuTrigger,
							stylex.defaultMarker(),
							open && headerStyles.menuTriggerOpen,
						),
					)
					.attrs({
						type: "button",
						"aria-haspopup": "menu",
						"aria-expanded": String(open),
						"aria-controls": `nav-menu-${id}`,
					})
					.on("click", ({ pointerId }) =>
						HeaderMessage.PressedTrigger({ menu: id, keyboard: pointerId === -1 }),
					)
					.on("mouseenter", HeaderMessage.HoveredTrigger({ menu: id }))
					.on(
						"keydown",
						({ key }) =>
							key === "ArrowDown" || key === "ArrowUp"
								? HeaderMessage.PressedTriggerArrow({ menu: id, last: key === "ArrowUp" })
								: undefined,
						{ preventDefault: true },
					)
					.children(
						h.span
							.class(classes(baseStyles.element, headerStyles.triggerSurface))
							.attr("aria-hidden", "true"),
						label,
						chevron(open, 14),
					),
			);
		};

		const mobileGroup = (group: MenuId, label: string, items: readonly NavLink[]) => {
			const open = group === "products" ? model.productsOpen : model.resourcesOpen;
			return h.details
				.class(classes(baseStyles.element, headerStyles.sheetGroup))
				.attr("name", "mobile-nav")
				.open(open)
				.on("toggle", ({ open: nowOpen }) =>
					HeaderMessage.ToggledMobileGroup({ group, open: nowOpen }),
				)
				.children(
					h.summary
						.class(
							classes(
								baseStyles.element,
								baseStyles.interactive,
								baseStyles.focusable,
								headerStyles.sheetSummary,
							),
						)
						.children(
							label,
							chevron(open, 20).class(
								classes(headerStyles.sheetChevron, open && headerStyles.chevronOpen),
							),
						),
					menuItems(h, items, { sx: headerStyles.sheetItems, itemSx: headerStyles.sheetItem }),
				);
		};

		const back = h.props.backHref !== undefined;
		return h.div
			.class(classes(baseStyles.element, shellStyles.shell, back && shellStyles.backShell))
			.class(h.props.className ?? "")
			.children([
				SkySelection(h, { key: "sky", view: () => h.slot }),
				Link(h, { href: "#content", sx: shellStyles.skipLink, children: "Skip to content" }),
				...(back
					? [
							h.header
								.key("back-nav")
								.class(classes(baseStyles.element, shellStyles.backNav))
								.children(
									Link(h, {
										href: h.props.backHref ?? "/",
										sx: shellStyles.brand,
										ariaLabel: site.products.localStudio.name,
										children: BrandLogo(h),
									}),
									Link(h, {
										href: h.props.backHref ?? "/",
										sx: shellStyles.backLink,
										children: [ArrowLeftIcon(h, { size: 16, strokeWidth: 1.5 }), "Back"],
									}),
								),
						]
					: [
							...(mobileOpen
								? [h.div.key("spacer").class(classes(baseStyles.element, headerStyles.spacer))]
								: []),
							h.header
								.class(
									classes(baseStyles.element, headerStyles.nav, mobileOpen && headerStyles.navOpen),
								)
								.onMount(SyncSheet({ open: mobileOpen }).pipe(Mount.map(() => Component.noop)))
								.on("mouseenter", HeaderMessage.EnteredHeader())
								.on("mouseleave", HeaderMessage.LeftHeader())
								.on("keydown", ({ key }) =>
									key === "Escape" && mobileOpen ? HeaderMessage.PressedEscapeInSheet() : undefined,
								)
								.children(
									h.span
										.key("backdrop")
										.class(
											classes(
												baseStyles.element,
												headerStyles.navBackdrop,
												mobileOpen && headerStyles.navBackdropOpen,
												openMenu === "products" && headerStyles.navBackdropProducts,
												openMenu === "resources" && headerStyles.navBackdropResources,
											),
										),
									h.div
										.key("primary")
										.class(classes(baseStyles.element, headerStyles.primary))
										.children(
											Link(h, {
												href: homePath,
												sx: headerStyles.brand,
												children: BrandLogo(h),
											}).on("mouseenter", HeaderMessage.ClickedNavLink()),
											h.nav
												.class(classes(baseStyles.element, headerStyles.links))
												.attr("aria-label", "Landing navigation")
												.children(
													menu("products", "Products"),
													menu("resources", "Resources"),
													h.a
														.class(
															classes(
																baseStyles.element,
																baseStyles.interactive,
																baseStyles.focusable,
																headerStyles.topLink,
																stylex.defaultMarker(),
															),
														)
														.attrs({ "data-nav-company": "", href: site.company.url })
														.on("mouseenter", HeaderMessage.ClickedNavLink())
														.children(
															h.span
																.class(classes(baseStyles.element, headerStyles.triggerSurface))
																.attr("aria-hidden", "true"),
															"Company",
														),
												),
										),
									h.div
										.key("actions")
										.class(classes(baseStyles.element, headerStyles.actions))
										.children(
											Link(h, { href: githubUrl, sx: headerStyles.github, children: "GitHub" }),
											DownloadButton(h, { sx: headerStyles.button }),
										),
									openMenu === null ? [] : megaMenu(h, openMenu, model.megaOffset),
									h.button
										.key("toggle")
										.class(
											classes(
												baseStyles.element,
												baseStyles.interactive,
												baseStyles.focusable,
												baseStyles.button,
												headerStyles.toggle,
											),
										)
										.attrs({
											type: "button",
											"aria-label": mobileOpen ? "Close menu" : "Open menu",
											"aria-expanded": String(mobileOpen),
											"aria-controls": sheetId,
										})
										.on("click", HeaderMessage.ToggledSheet({ open: !mobileOpen }))
										.children(
											mobileOpen
												? XIcon(h, { size: 22, strokeWidth: 1.5 })
												: EqualIcon(h, { size: 22, strokeWidth: 1.5 }),
										),
									h.dialog
										.key("sheet")
										.class(
											classes(
												baseStyles.dialog,
												baseStyles.element,
												headerStyles.sheet,
												mobileOpen && headerStyles.sheetOpen,
											),
										)
										.id(sheetId)
										.open(mobileOpen)
										.attrs({
											"aria-label": "Navigation menu",
											"aria-hidden": mobileOpen ? undefined : "true",
											inert: mobileOpen ? undefined : "",
										})
										.children(
											h.nav
												.class(classes(baseStyles.element, headerStyles.sheetNav))
												.attr("aria-label", "Mobile navigation")
												.children(
													mobileGroup("products", "Products", products),
													mobileGroup("resources", "Resources", resources),
													h.a
														.class(
															classes(
																baseStyles.element,
																baseStyles.interactive,
																baseStyles.focusable,
																headerStyles.sheetItem,
																headerStyles.sheetLink,
															),
														)
														.attrs({ href: site.company.url })
														.on("click", () => HeaderMessage.ClickedNavLink())
														.children(
															h.span
																.class(classes(baseStyles.element, headerStyles.triggerSurface))
																.attr("aria-hidden", "true"),
															"Company",
														),
												),
											h.div.class(classes(baseStyles.element, headerStyles.sheetActions)).children(
												Link(h, {
													href: downloadPath,
													sx: [headerStyles.button, headerStyles.sheetAction],
													children: downloadLabel(),
												}).on("click", () => HeaderMessage.ClickedNavLink()),
												h.a
													.class(
														classes(
															baseStyles.element,
															baseStyles.interactive,
															baseStyles.focusable,
															headerStyles.button,
															headerStyles.sheetAction,
														),
													)
													.attrs({ href: githubUrl, target: "_blank", rel: "noreferrer" })
													.on("click", () => HeaderMessage.ClickedNavLink())
													.children("GitHub"),
											),
										),
								),
						]),
				h.main
					.key("content")
					.class(classes(baseStyles.element, shellStyles.main, back && shellStyles.backMain))
					.id("content")
					.attr("tabindex", "-1")
					.children(h.slots.content),
				Footer(h, { sx: back ? shellStyles.backFooter : undefined }),
			]);
	},
});

function megaMenu(h: Html.H<HeaderMessage>, menu: MenuId, offset: number) {
	const label = menu === "products" ? "Products" : "Resources";
	return h.div
		.key(`nav-menu-${menu}`)
		.class(
			classes(
				baseStyles.element,
				headerStyles.mega,
				menu === "resources" && headerStyles.megaResources,
			),
		)
		.id(`nav-menu-${menu}`)
		.attrs({
			"aria-label": `${label} menu`,
			role: "menu",
		})
		.popover("auto", true)
		.on("toggle", ({ open }) => HeaderMessage.DismissedPopover({ menu, open }))
		.on(
			"keydown",
			({ key }) =>
				["ArrowDown", "ArrowUp", "Home", "End"].includes(key)
					? HeaderMessage.PressedMenuKey({ key })
					: undefined,
			{ preventDefault: true },
		)
		.children(
			h.div
				.class(classes(baseStyles.element, headerStyles.megaInner))
				.onMount(
					MeasureMenuOffset({ menu }).pipe(
						Mount.map((value) => HeaderMessage.UpdatedMegaOffset({ offset: value })),
					),
				)
				.children(
					h.div
						.class(classes(baseStyles.element))
						.style({
							display: "grid",
							gridTemplateColumns: "repeat(2, minmax(0, max-content))",
							columnGap: "64px",
							paddingLeft: `${offset}px`,
						})
						.children(
							(menuColumns[menu] ?? []).map((column) =>
								h.section
									.key(column[0]?.label ?? menu)
									.class(classes(baseStyles.element, headerStyles.megaSection))
									.children(
										menuItems(h, column, {
											desktop: true,
											sx: headerStyles.menuItems,
											itemSx: headerStyles.menuItem,
										}),
									),
							),
						),
				),
		);
}
