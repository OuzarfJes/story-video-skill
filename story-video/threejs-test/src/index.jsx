import React, { useLayoutEffect, useRef } from "react";
import { Composition, registerRoot, useCurrentFrame, useVideoConfig } from "remotion";
import { World } from "./world.js";

const Film = () => {
  const el = useRef(null), world = useRef(null), frame = useCurrentFrame(), { width, height, fps } = useVideoConfig();
  // The picture depends on the frame number and on nothing else.
  useLayoutEffect(() => {
    if (!world.current) world.current = new World(el.current, width, height);
    world.current.draw(frame / fps);
  }, [frame, fps, width, height]);
  return <canvas ref={el} width={width} height={height} style={{ width: "100%", height: "100%" }} />;
};

registerRoot(() => <Composition id="Test" component={Film} width={1080} height={1920} fps={30} durationInFrames={300} />);
