import { Composition } from "remotion";
import { MyComposition } from "./Composition";
import { Balde } from "./balde/Balde";
import { DURATION as BALDE_FRAMES } from "./balde/timing";
import { MSJPromo, calculateMSJMetadata } from "./msj-promo/MSJPromo";
import * as msj from "./msj-promo/timing";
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
      <Composition
        id="MSJPromo"
        component={MSJPromo}
        durationInFrames={msj.DURATION}
        fps={msj.FPS}
        width={msj.WIDTH}
        height={msj.HEIGHT}
        defaultProps={{ hasVoice: false }}
        calculateMetadata={calculateMSJMetadata}
      />
      <Composition
        id="Balde"
        component={Balde}
        durationInFrames={BALDE_FRAMES}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{ voz: true, ambiente: true }}
      />
      <MyComposition />
    </>
  );
};
