import { DomInteraction } from "./dom-controller";

export const dom = DomInteraction({ prefix: "dom-hook", timeout: 8000 });
export { DomInteraction } from "./dom-controller";
export type { DomController, DomConfig, FindOptions, GuideOptions, Hooks } from "./dom-controller";
