import { Audio } from "@remotion/media";
import React, { useEffect, useState } from "react";
import { AbsoluteFill, Sequence, staticFile, useDelayRender } from "remotion";
import { ALTO, ANCHO, COLOR, ESCENAS, INICIO } from "../data/guion";
import { Pie, Subtitulos } from "./Subtitulos";
import { Escena01 } from "./escenas/Escena01";
import { Portada } from "./escenas/Portada";
import { Escena02 } from "./escenas/Escena02";
import { Escena03 } from "./escenas/Escena03";
import { Escena04 } from "./escenas/Escena04";
import { Escena05 } from "./escenas/Escena05";
import { Escena06 } from "./escenas/Escena06";
import { Escena07 } from "./escenas/Escena07";
import { Escena08 } from "./escenas/Escena08";
import { Escena09 } from "./escenas/Escena09";
import { Escena10 } from "./escenas/Escena10";
import { Escena11 } from "./escenas/Escena11";
import { fuenteLista } from "./fuente";

const VISUAL = [Escena01, Escena02, Escena03, Escena04, Escena05, Escena06, Escena07, Escena08, Escena09, Escena10, Escena11];

export const CubaNoticia: React.FC = () => {
  const { delayRender, continueRender, cancelRender } = useDelayRender();
  const [handle] = useState(() => delayRender("Cargando tipografía"));
  useEffect(() => {
    fuenteLista.then(() => continueRender(handle)).catch(cancelRender);
  }, [handle, continueRender, cancelRender]);

  return (
    <AbsoluteFill style={{ backgroundColor: COLOR.fondo }}>
      {ESCENAS.map((e, i) => {
        const Visual = VISUAL[i];
        return (
          <Sequence key={e.id} name={`Escena ${e.id}`} from={INICIO[i]} durationInFrames={e.dur}>
            <svg width={ANCHO} height={ALTO} viewBox={`0 0 ${ANCHO} ${ALTO}`}>
              <Visual />
            </svg>
            <AbsoluteFill style={{ background: `linear-gradient(transparent 1222px, ${COLOR.fondo} 1262px)` }} />
            {e.id === 1 ? <Portada /> : null}
            <Subtitulos id={e.id} />
          </Sequence>
        );
      })}
      <Pie />
      <Audio name="Voz" src={staticFile("cuba/voz.mp3")} volume={0.85} />
      <Audio name="Música" src={staticFile("cuba/musica.mp3")} volume={0.22} />
    </AbsoluteFill>
  );
};
