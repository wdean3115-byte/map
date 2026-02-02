import type { PushBox } from "./Types";
import { drawNightSky, drawClouds } from "./Skyrenderers";

/**
 * World 3 Rendering Module - Night Sky with Clouds Theme
 */

/**
 * Draw night sky background with stars, moon and clouds
 */
export const drawBackgroundWorld3 = (
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  animTimer: number,
  cameraX: number = 0,
) => {
  drawNightSky(ctx, width, height, animTimer, "world3");
  drawClouds(ctx, animTimer, cameraX);
};

/**
 * Draw dark ground
 */
export const drawGroundWorld3 = (
  ctx: CanvasRenderingContext2D,
  height: number,
) => {
  ctx.fillStyle = "#1a1a2e";
  ctx.fillRect(-100, height - 60, 7000, 100);
};

/**
 * Draw pushable boxes
 */
export const drawBoxes = (
  ctx: CanvasRenderingContext2D,
  boxes: PushBox[],
  boxImage: HTMLImageElement | null,
) => {
  boxes.forEach((box) => {
    if (boxImage?.complete) {
      ctx.drawImage(boxImage, box.x, box.y, box.width, box.height);
    } else {
      // Gradient
      const boxGrad = ctx.createLinearGradient(box.x, box.y, box.x, box.y + box.height);
      boxGrad.addColorStop(0, "#A0826D");
      boxGrad.addColorStop(1, "#7A5C45");
      ctx.fillStyle = boxGrad;
      ctx.fillRect(box.x, box.y, box.width, box.height);

      // Border
      ctx.strokeStyle = "#5D4037";
      ctx.lineWidth = 2;
      ctx.strokeRect(box.x, box.y, box.width, box.height);

      // Cross pattern
      ctx.strokeStyle = "#6D4C41";
      ctx.beginPath();
      ctx.moveTo(box.x, box.y);
      ctx.lineTo(box.x + box.width, box.y + box.height);
      ctx.moveTo(box.x + box.width, box.y);
      ctx.lineTo(box.x, box.y + box.height);
      ctx.stroke();
    }
  });
};

/**
 * Draw UI overlay
 */
export const drawUIWorld3 = (
  ctx: CanvasRenderingContext2D,
  playerCount: number,
  keyCollected: boolean,
  isConnected: boolean,
  canvasHeight: number,
  playersAtDoor: number,
  boxCount: number,
) => {
  // Main UI Panel
  ctx.fillStyle = "rgba(0, 0, 0, 0.75)";
  ctx.fillRect(12, 12, 300, 95);
  ctx.strokeStyle = "rgba(255,255,255,0.2)";
  ctx.strokeRect(12, 12, 300, 95);

  ctx.fillStyle = "#fff";
  ctx.font = "bold 18px Arial";
  ctx.textAlign = "left";
  ctx.fillText("WORLD 3: TEAMWORK", 22, 35);

  ctx.font = "16px Arial";
  ctx.fillText(`🔑 Key: ${keyCollected ? "✅" : "🔒"}`, 22, 58);
  ctx.fillText(`🚪 At Door: ${playersAtDoor}/${playerCount}`, 140, 58);
  ctx.fillText(`📦 Boxes: ${boxCount}`, 240, 58);

  ctx.fillStyle = "#FCD34D";
  ctx.font = "12px Arial";
  ctx.fillText("Push boxes & stack players to reach the key!", 22, 80);
  ctx.fillStyle = "#DC2626";
  ctx.fillText("⚠️ Avoid red buttons!", 22, 96);

  // Connection status
  ctx.fillStyle = isConnected ? "#4CAF50" : "#F44336";
  ctx.beginPath();
  ctx.arc(290, 22, 8, 0, Math.PI * 2);
  ctx.fill();

  // Controls panel
  drawControlsPanel(ctx, canvasHeight);
};

const drawControlsPanel = (ctx: CanvasRenderingContext2D, canvasHeight: number) => {
  ctx.fillStyle = "rgba(0,0,0,0.75)";
  ctx.fillRect(12, canvasHeight - 70, 520, 58);
  ctx.strokeStyle = "rgba(255,255,255,0.2)";
  ctx.strokeRect(12, canvasHeight - 70, 520, 58);

  ctx.font = "bold 11px Arial";
  const controls = [
    { label: "P1", keys: "WASD", color: "#4A90D9" },
    { label: "P2", keys: "Arrows", color: "#D94A4A" },
    { label: "P3", keys: "I J K L", color: "#4AD94A" },
    { label: "P4", keys: "8 4 5 6", color: "#D9D94A" },
  ];

  controls.forEach((ctrl, i) => {
    const x = 22 + i * 125;
    ctx.fillStyle = ctrl.color;
    ctx.fillText(ctrl.label, x, canvasHeight - 50);
    ctx.fillStyle = "#fff";
    ctx.font = "10px Arial";
    ctx.fillText(ctrl.keys, x + 25, canvasHeight - 50);
    ctx.font = "bold 11px Arial";
  });

  ctx.fillStyle = "#9CA3AF";
  ctx.font = "10px Arial";
  ctx.fillText(
    "Tip: Push boxes to create stairs! Stand on boxes & teammates!",
    22, canvasHeight - 25,
  );
};