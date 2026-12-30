import { Composition } from "remotion";
import { MyComposition } from "./Composition";
import { LiquidGlass } from "./liquid-glass/LiquidGlass";
import * as glass from "./liquid-glass/tiempos";
import { MSJPromo, calculateMSJMetadata } from "./msj-promo/MSJPromo";
import * as msj from "./msj-promo/timing";
import { FPS, HEIGHT, WIDTH } from "./promo/config";
import { PROMO_FRAMES, Promo } from "./promo/Promo";
import { SociosPromo } from "./socios/SociosPromo";
import * as sociosConfig from "./socios/kit/config";
import * as socios from "./socios/tiempos";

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
        id="LiquidGlass"
        component={LiquidGlass}
        durationInFrames={glass.FRAMES}
        fps={glass.FPS}
        width={glass.WIDTH}
        height={glass.HEIGHT}
      />
      <Composition
        id="SociosPromo"
        component={SociosPromo}
        durationInFrames={socios.DURATION}
        fps={sociosConfig.FPS}
        width={sociosConfig.WIDTH}
        height={sociosConfig.HEIGHT}
      />
      <MyComposition />
    </>
  );
};
