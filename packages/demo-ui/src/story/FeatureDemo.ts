import { scenes, type FeatureScene } from "./scenes.ts";
import type { Html } from "@effect/ui/html";

export type { FeatureScene } from "./scenes.ts";

export const FeatureDemo = <M>(h: Html.H<M>, props: { readonly scene: FeatureScene }) =>
	scenes[props.scene](h);

export default FeatureDemo;
