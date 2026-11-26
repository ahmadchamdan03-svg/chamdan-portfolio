import React from "react";
import { AbsoluteFill, Sequence } from "remotion";
import {
  COLORS,
  LANDSCAPE_TIMINGS,
  VERTICAL_TIMINGS,
  VideoOrientation,
} from "./theme";
import {
  BackgroundCanvas,
  FontLoader,
  GlowingLine,
} from "./components/SharedEffects";
import { Scene1Intro } from "./scenes/Scene1Intro";
import { Scene2Haflah } from "./scenes/Scene2Haflah";
import { Scene3Alawna } from "./scenes/Scene3Alawna";
import { Scene4Dzaween } from "./scenes/Scene4Dzaween";
import { Scene5Undangan } from "./scenes/Scene5Undangan";
import { Scene6Outro } from "./scenes/Scene6Outro";

export type PortfolioVideoProps = {
  orientation?: VideoOrientation;
};

export const PortfolioVideo: React.FC<PortfolioVideoProps> = ({
  orientation = "vertical",
}) => {
  const timings =
    orientation === "landscape" ? LANDSCAPE_TIMINGS : VERTICAL_TIMINGS;
  const totalFrames = 1800;

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.bgDeep }}>
      <FontLoader />
      <BackgroundCanvas orientation={orientation} />

      <Sequence
        from={timings[0].from}
        durationInFrames={timings[0].durationInFrames}
      >
        <Scene1Intro
          orientation={orientation}
          durationInFrames={timings[0].durationInFrames}
        />
      </Sequence>

      <Sequence
        from={timings[1].from}
        durationInFrames={timings[1].durationInFrames}
      >
        <Scene2Haflah
          orientation={orientation}
          durationInFrames={timings[1].durationInFrames}
        />
      </Sequence>

      <Sequence
        from={timings[2].from}
        durationInFrames={timings[2].durationInFrames}
      >
        <Scene3Alawna
          orientation={orientation}
          durationInFrames={timings[2].durationInFrames}
        />
      </Sequence>

      <Sequence
        from={timings[3].from}
        durationInFrames={timings[3].durationInFrames}
      >
        <Scene4Dzaween
          orientation={orientation}
          durationInFrames={timings[3].durationInFrames}
        />
      </Sequence>

      <Sequence
        from={timings[4].from}
        durationInFrames={timings[4].durationInFrames}
      >
        <Scene5Undangan
          orientation={orientation}
          durationInFrames={timings[4].durationInFrames}
        />
      </Sequence>

      <Sequence
        from={timings[5].from}
        durationInFrames={timings[5].durationInFrames}
      >
        <Scene6Outro
          orientation={orientation}
          durationInFrames={timings[5].durationInFrames}
        />
      </Sequence>

      <GlowingLine
        orientation={orientation}
        timings={timings}
        totalFrames={totalFrames}
      />
    </AbsoluteFill>
  );
};
