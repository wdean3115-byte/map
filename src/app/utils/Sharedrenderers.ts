import type { Door, KeyItem } from "./Types";

/**
 * Shared Rendering Utilities
 */

/**
 * Draw the door
 */
export const drawDoor = (
  ctx: CanvasRenderingContext2D,
  door: Door,
  doorImage: HTMLImageElement | null,
  keyCollected: boolean,
) => {
  if (doorImage?.complete) {
    ctx.drawImage(doorImage, door.x, door.y, door.width, door.height);
    if (!keyCollected) {
      ctx.fillStyle = "rgba(100, 100, 100, 0.5)";
      ctx.fillRect(door.x, door.y, door.width, door.height);
    }
  }
};

/**
 * Draw the key with bobbing animation
 */
export const drawKey = (
  ctx: CanvasRenderingContext2D,
  key: KeyItem,
  keyImage: HTMLImageElement | null,
  animTimer: number,
) => {
  if (!key.collected && keyImage?.complete) {
    const bobOffset = Math.sin(animTimer * 0.1) * 5;
    ctx.drawImage(keyImage, key.x, key.y + bobOffset, key.width, key.height);

    // Glow effect
    ctx.save();
    ctx.globalAlpha = 0.3;
    ctx.fillStyle = "#F1C40F";
    ctx.beginPath();
    ctx.arc(
      key.x + key.width / 2,
      key.y + key.height / 2 + bobOffset,
      30,
      0,
      Math.PI * 2,
    );
    ctx.fill();
    ctx.restore();
  }
};

/**
 * Draw a single player
 * Accepts either the Player interface from types.ts or a compatible object
 */
export const drawPlayer = (
  ctx: CanvasRenderingContext2D,
  player: {
    id: string | number;
    playerId?: number;
    x: number;
    y: number;
    width: number;
    height: number;
    color: string;
    dead: boolean;
    name?: string;
  },
  playerImage: HTMLImageElement | null,
  isMyPlayer: boolean = false,
) => {
  if (player.dead) return;

  // Draw player sprite or fallback
  if (playerImage?.complete) {
    ctx.save();

    // Highlight effect
    if (isMyPlayer) {
      ctx.shadowColor = "#FFD700";
      ctx.shadowBlur = 15;
    } else {
      ctx.shadowColor = player.color;
      ctx.shadowBlur = 8;
    }

    ctx.drawImage(playerImage, player.x, player.y, player.width, player.height);
    ctx.restore();
  } else {
    // Fallback
    ctx.fillStyle = player.color;
    ctx.fillRect(player.x, player.y, player.width, player.height);
  }

  // Player name/label
  ctx.fillStyle = isMyPlayer ? "#FFD700" : "#fff";
  ctx.font = "bold 14px Arial";
  ctx.textAlign = "center";
  ctx.strokeStyle = "#000";
  ctx.lineWidth = 3;
  const label = player.name || `P${player.playerId || player.id}`;
  ctx.strokeText(label, player.x + player.width / 2, player.y - 10);
  ctx.fillText(label, player.x + player.width / 2, player.y - 10);
};

/**
 * Draw waiting screen overlay
 */
export const drawWaitingScreen = (
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  playerCount: number,
) => {
  ctx.fillStyle = "rgba(0, 0, 0, 0.7)";
  ctx.fillRect(0, 0, width, height);

  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 36px Arial";
  ctx.textAlign = "center";
  ctx.fillText("Waiting for players...", width / 2, height / 2);
  ctx.font = "20px Arial";
  ctx.fillText(`${playerCount} player(s) connected`, width / 2, height / 2 + 40);
};

/**
 * Draw victory screen overlay
 */
export const drawWinScreen = (
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
) => {
  ctx.fillStyle = "rgba(0, 0, 0, 0.8)";
  ctx.fillRect(0, 0, width, height);

  ctx.fillStyle = "#FFD700";
  ctx.font = "bold 48px Arial";
  ctx.textAlign = "center";
  ctx.fillText("🎉 Victory! 🎉", width / 2, height / 2);
  ctx.font = "24px Arial";
  ctx.fillStyle = "#ffffff";
  ctx.fillText("All players reached the door!", width / 2, height / 2 + 50);
};

/**
 * Draw death screen overlay
 */
export const drawDeathScreen = (
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  deathImage: HTMLImageElement | null,
) => {
  ctx.fillStyle = "rgba(0, 0, 0, 0.8)";
  ctx.fillRect(0, 0, width, height);

  if (deathImage?.complete) {
    const imgSize = 150;
    ctx.drawImage(
      deathImage,
      width / 2 - imgSize / 2,
      height / 2 - imgSize / 2 - 30,
      imgSize,
      imgSize,
    );
  }

  ctx.fillStyle = "#E74C3C";
  ctx.font = "bold 48px Arial";
  ctx.textAlign = "center";
  ctx.fillText("You are dead! Maybe skill issue?", width / 2, height / 2 + 100);
  ctx.font = "24px Arial";
  ctx.fillStyle = "#ffffff";
  ctx.fillText("A player hit a button!", width / 2, height / 2 + 140);
};