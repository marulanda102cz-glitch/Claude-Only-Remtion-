import { Composition } from "remotion";
import { MyComposition } from "./Composition";
import { FPS, HEIGHT, WIDTH } from "./promo/config";
import { PROMO_FRAMES, Promo } from "./promo/Promo";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="Promo"
        component={Promo}
        durationInFrames={PROMO_FRAMES}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
      />
      <MyComposition />
    </>
  );
};
