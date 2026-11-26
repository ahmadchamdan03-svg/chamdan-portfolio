import React from "react";
import { Composition } from "remotion";
import { PortfolioVideo } from "./PortfolioVideo";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="PortfolioVideo"
        component={PortfolioVideo}
        durationInFrames={1800}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{ orientation: "vertical" as const }}
      />
      <Composition
        id="PortfolioVideoLandscape"
        component={PortfolioVideo}
        durationInFrames={1800}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{ orientation: "landscape" as const }}
      />
    </>
  );
};
