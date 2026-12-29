import React from "react";
import { Composition, registerRoot } from "remotion";
import { NocheShort, NOCHE_FRAMES } from "./videos/noche/Noche";
const Root: React.FC = () => React.createElement(Composition, { id: "Noche", component: NocheShort, durationInFrames: NOCHE_FRAMES, fps: 30, width: 1080, height: 1920 });
registerRoot(Root);
