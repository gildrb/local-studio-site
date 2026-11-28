import { AutomateDemo } from "./automate-demo.ts";
import { ConfigureDemo } from "./configure-demo.ts";
import { ControlDemo } from "./control-demo.ts";
import { ServeDemo } from "./serve-demo.ts";
import { WorkDemo } from "./work-demo.ts";

export const scenes = {
	control: ControlDemo,
	serve: ServeDemo,
	work: WorkDemo,
	automate: AutomateDemo,
	configure: ConfigureDemo,
} as const;

export type FeatureScene = keyof typeof scenes;
