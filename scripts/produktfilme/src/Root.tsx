import { Composition } from "remotion";

import { FPS, PLANS, timing } from "./cuts";
import { Film } from "./Film";

/** Je Produkt eine Komposition „film-<id>“ (576 × 1024, 30 fps, ohne Ton). */
export function RemotionRoot() {
  return (
    <>
      {PLANS.map((plan) => (
        <Composition
          component={Film}
          defaultProps={{ plan }}
          durationInFrames={timing(plan).total}
          fps={FPS}
          height={1024}
          id={`film-${plan.id}`}
          key={plan.id}
          width={576}
        />
      ))}
    </>
  );
}
