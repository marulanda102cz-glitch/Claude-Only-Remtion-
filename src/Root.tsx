import { Composition } from "remotion";
import { MyComposition } from "./Composition";
import { LiquidGlass } from "./liquid-glass/LiquidGlass";
import * as glass from "./liquid-glass/tiempos";
import { MSJPromo, calculateMSJMetadata } from "./msj-promo/MSJPromo";
import * as msj from "./msj-promo/timing";
import { MJSGimnasios } from "./mjs-gimnasios/MJSGimnasios";
import { DURATION as GIMNASIOS_FRAMES } from "./mjs-gimnasios/tiempos";
import { MJSGimnasiosVidrio } from "./mjs-gimnasios-vidrio/MJSGimnasiosVidrio";
import * as gymVidrio from "./mjs-gimnasios-vidrio/tiempos";
import { MJSMarca } from "./mjs-marca/MJSMarca";
import { DURATION as MARCA_FRAMES } from "./mjs-marca/tiempos";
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
        id="MJSMarca"
        component={MJSMarca}
        durationInFrames={MARCA_FRAMES}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="MJSGimnasios"
        component={MJSGimnasios}
        durationInFrames={GIMNASIOS_FRAMES}
        fps={30}
        width={1080}
        height={1920}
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
        id="MJSGimnasiosVidrio"
        component={MJSGimnasiosVidrio}
        durationInFrames={gymVidrio.FRAMES}
        fps={gymVidrio.FPS}
        width={glass.WIDTH}
        height={glass.HEIGHT}
      />
      <MyComposition />
    </>
  );
};
