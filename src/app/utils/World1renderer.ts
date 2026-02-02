/**
 * World 1 Rendering Module - Day Sky Theme
 */

/**
 * Draw sky background with day gradient
 */
export const drawBackgroundWorld1 = (
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
) => {
  const gradient = ctx.createLinearGradient(0, 0, 0, height);
  gradient.addColorStop(0, "#87CEEB");
  gradient.addColorStop(0.5, "#B0E2FF");
  gradient.addColorStop(1, "#E0F4FF");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);
};

/**
 * Draw ground with green grass
 */
export const drawGroundWorld1 = (
  ctx: CanvasRenderingContext2D,
  groundY: number,
) => {
  ctx.fillStyle = "#90EE90";
  ctx.fillRect(-100, groundY, 5000, 100);
};

/**
 * Draw UI overlay
 */
export const drawUIWorld1 = (
  ctx: CanvasRenderingContext2D,
  hasKey: boolean,
  playersAtDoor: number,
  connectedPlayers: number,
) => {
  ctx.fillStyle = "rgba(0, 0, 0, 0.6)";
  ctx.fillRect(15, 15, 250, 110);
  ctx.fillStyle = "#fff";
  ctx.font = "bold 20px Arial";
  ctx.textAlign = "left";
  ctx.fillText(`Key: ${hasKey ? "✅" : "🔒"}`, 25, 45);
  ctx.fillText(`Door: ${playersAtDoor}/${connectedPlayers}`, 25, 75);
  ctx.fillText(`Players: ${connectedPlayers}/4`, 25, 105);
};