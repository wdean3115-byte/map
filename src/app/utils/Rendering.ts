/**
 * Main Rendering Module
 * Re-exports all rendering functions from individual world modules
 */

// Export types
export type {
  Player,
  Platform,
  DangerButton,
  KeyItem,
  Door,
  PushBox,
} from "./Types";

// Export World 1 renderers
export {
  drawBackgroundWorld1,
  drawGroundWorld1,
  drawUIWorld1,
} from "./World1renderer";

// Export World 2 renderers
export {
  drawBackgroundWorld2,
  drawGroundWorld2,
  drawPlatforms,
  drawDangerButtons,
  drawUIWorld2,
} from "./World2renderer";

// Export World 3 renderers
export {
  drawBackgroundWorld3,
  drawGroundWorld3,
  drawBoxes,
  drawUIWorld3,
} from "./World3renderer";

// Export shared renderers
export {
  drawDoor,
  drawKey,
  drawPlayer,
  drawWaitingScreen,
  drawWinScreen,
  drawDeathScreen,
} from "./Sharedrenderers";