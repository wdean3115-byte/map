import type { Platform, DangerButton } from "./Types";
import { drawNightSky } from "./Skyrenderers";

/**
 * World 2 Rendering Module - Night Sky Theme
 */

/**
 * Draw night sky background with stars and moon
 */
export const drawBackgroundWorld2 = (
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  animTimer: number,
) => {
  drawNightSky(ctx, width, height, animTimer, "world2");
};

/**
 * Draw dark ground
 */
export const drawGroundWorld2 = (
  ctx: CanvasRenderingContext2D,
  height: number,
) => {
  ctx.fillStyle = "#1a1a2e";
  ctx.fillRect(-100, height - 60, 5000, 100);
};

/**
 * Draw metallic platforms
 */
export const drawPlatforms = (
  ctx: CanvasRenderingContext2D,
  platforms: Platform[],
) => {
  platforms.forEach((platform) => {
    // Base
    ctx.fillStyle = "#5D6D7E";
    ctx.fillRect(platform.x, platform.y, platform.width, platform.height);

    // Top highlight
    ctx.fillStyle = "#85929E";
    ctx.fillRect(platform.x, platform.y, platform.width, 4);

    // Rivets
    ctx.fillStyle = "#2C3E50";
    for (let i = platform.x + 10; i < platform.x + platform.width - 10; i += 20) {
      ctx.beginPath();
      ctx.arc(i, platform.y + 10, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  });
};

/**
 * Draw danger buttons with pulsing effect
 */
export const drawDangerButtons = (
  ctx: CanvasRenderingContext2D,
  buttons: DangerButton[],
  animTimer: number,
  dangerButtonImage: HTMLImageElement | null,
) => {
  buttons.forEach((button) => {
    // Button image or fallback
    if (dangerButtonImage?.complete) {
      ctx.drawImage(dangerButtonImage, button.x, button.y, button.width, button.height);
    } else {
      ctx.fillStyle = "#E74C3C";
      ctx.beginPath();
      ctx.arc(
        button.x + button.width / 2,
        button.y + button.height / 2,
        button.width / 2,
        0, Math.PI * 2,
      );
      ctx.fill();
    }

    // Pulse effect
    const pulse = Math.sin(animTimer * 0.1) * 0.3 + 0.7;
    ctx.save();
    ctx.globalAlpha = pulse * 0.3;
    ctx.fillStyle = "#E74C3C";
    ctx.beginPath();
    ctx.arc(
      button.x + button.width / 2,
      button.y + button.height / 2,
      button.width / 2 + 10,
      0, Math.PI * 2,
    );
    ctx.fill();
    ctx.restore();
  });
};

/**
 * Draw UI overlay
 */
export const drawUIWorld2 = (
  ctx: CanvasRenderingContext2D,
  playerCount: number,
  keyCollected: boolean,
  isConnected: boolean,
  canvasHeight: number,
) => {
  // Info panel
  ctx.fillStyle = "rgba(0, 0, 0, 0.7)";
  ctx.fillRect(15, 15, 250, 90);
  ctx.fillStyle = "#fff";
  ctx.font = "bold 16px Arial";
  ctx.textAlign = "left";
  ctx.fillText("WORLD 2: MULTIPLAYER", 25, 38);
  ctx.font = "bold 18px Arial";
  ctx.fillText(`Players: ${playerCount}`, 25, 65);
  ctx.fillText(`Key: ${keyCollected ? "✅" : "🔒"}`, 25, 88);

  // Connection status
  ctx.fillStyle = isConnected ? "#4CAF50" : "#F44336";
  ctx.beginPath();
  ctx.arc(235, 25, 8, 0, Math.PI * 2);
  ctx.fill();

  // Controls
  ctx.font = "14px Arial";
  ctx.fillStyle = "rgba(0,0,0,0.7)";
  ctx.fillRect(15, canvasHeight - 55, 300, 45);
  ctx.fillStyle = "#fff";
  ctx.fillText("Controls: WASD or Arrow Keys", 25, canvasHeight - 32);
};