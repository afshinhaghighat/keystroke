import { Composition } from "remotion";
import { Intro } from "./Intro";
import { DURATION, FPS } from "./script";

export function Root() {
  return <Composition component={Intro} durationInFrames={DURATION} fps={FPS} height={1080} id="Intro" width={1920} />;
}
