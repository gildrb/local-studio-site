// The one sanctioned surface for runtime style writes: measured animation
// state that StyleX cannot express statically (see scripts/check-styles.ts).

type StyleWrites = Record<string, string>;
type WritableStyle = CSSStyleDeclaration & Record<string, string>;

/** Writes inline animation state onto an element. */
export function setStyles(node: HTMLElement, writes: StyleWrites): void {
	// oxlint-disable-next-line typescript/no-unsafe-type-assertion -- CSSStyleDeclaration carries arbitrary camelCase keys
	const style = node.style as WritableStyle;
	for (const [property, value] of Object.entries(writes)) {
		style[property] = value;
	}
}

/** Writes a typed CSS custom property used by a StyleX rule. */
export function setCustomProperty(node: HTMLElement, property: string, value: string): void {
	node.style.setProperty(property, value);
}
