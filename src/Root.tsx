import { Composition } from "remotion";
import { MyComposition } from "./Composition";
import { CubaNoticia } from "./cuba/CubaNoticia";
import * as cuba from "./data/guion";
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
        id="CubaNoticia"
        component={CubaNoticia}
        durationInFrames={cuba.DURACION}
        fps={cuba.FPS}
        width={cuba.ANCHO}
        height={cuba.ALTO}
      />
      <MyComposition />
    </>
  );
};
