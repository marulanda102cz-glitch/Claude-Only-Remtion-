import { Audio } from "@remotion/media";
import React, { useEffect, useState } from "react";
import { AbsoluteFill, Sequence, staticFile, useDelayRender } from "remotion";
import { useT } from "./anim";
import { COLOR, DURATION, FPS, SCENES, type SceneId } from "./config";
import { fontsReady } from "./fonts";
import { AppShell } from "./scenes/AppShell";
import { EndCard } from "./scenes/EndCard";
import { Hook } from "./scenes/Hook";
import { Night } from "./scenes/Night";
import { Studio } from "./scenes/Studio";
import { Week } from "./scenes/Week";
import { CornerLabels } from "./ui";

const COMPONENTS: Record<SceneId, React.FC> = {
  hook: Hook,
  app: AppShell,
  studio: Studio,
  week: Week,
  night: Night,
  end: EndCard,
};

export const PROMO_FRAMES = DURATION * FPS;

export const Promo: React.FC = () => {
  const t = useT();
  const { delayRender, continueRender, cancelRender } = useDelayRender();
  const [handle] = useState(() => delayRender("Loading fonts"));
  const [ready, setReady] = useState(false);

  // Headlines are measured, so nothing renders before the fonts are in.
  useEffect(() => {
    fontsReady
      .then(() => {
        setReady(true);
        continueRender(handle);
      })
      .catch(cancelRender);
  }, [handle, continueRender, cancelRender]);

  return (
    <AbsoluteFill style={{ background: COLOR.bg }}>
      {ready
        ? SCENES.map((s) => {
            const Scene = COMPONENTS[s.id];
            return (
              <Sequence
                key={s.id}
                name={s.label}
                from={s.from * FPS}
                durationInFrames={(s.to - s.from) * FPS}
                premountFor={0}
              >
                <Scene />
              </Sequence>
            );
          })
        : null}
      {ready ? <CornerLabels t={t} /> : null}
      <Audio src={staticFile("audio/music.mp3")} volume={0.72} />
      <Audio src={staticFile("audio/sfx.mp3")} volume={0.8} />
    </AbsoluteFill>
  );
};
