import { defineVisuals } from "@docframes/flow/validate"
import { dpForAiOverview } from "./dp-for-ai/overview.diagram"
import { shopData } from "./labs/data.diagram"
import { shopEnv } from "./labs/env.diagram"
import { shopLabs } from "./labs/shop.diagram"
import { vertexComponents } from "./vertex/components.diagram"
import { vertexEcom } from "./vertex/ecom.diagram"

/** Every diagram, flow and version file of this site. Cross-checked at startup; MDX refers to them by id. */
export const visuals = defineVisuals({
  diagrams: [dpForAiOverview, vertexComponents, vertexEcom, shopData, shopEnv, shopLabs],
})
