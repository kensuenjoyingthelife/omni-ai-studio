import { Config } from "@remotion/cli/config";
// Mac: use the GPU (Metal). Other systems keep Remotion's default (use --gl=swangle on a server).
if (process.platform === "darwin") Config.setChromiumOpenGlRenderer("angle");
