import { InboxDemo } from "./inbox-demo.ts";
import { LocalDemo } from "./local-demo.ts";
import { PaletteDemo } from "./palette-demo.ts";
import { ProvidersDemo } from "./providers-demo.ts";

export const scenes = {
	inbox: InboxDemo,
	providers: ProvidersDemo,
	local: LocalDemo,
	palette: PaletteDemo,
} as const;

export type FeatureScene = keyof typeof scenes;
