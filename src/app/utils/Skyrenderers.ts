/**
 * Sky Rendering Module
 * Shared code for drawing night skies with stars and moons
 */

const STAR_POSITIONS = [
  { x: 100, y: 50, size: 2 },
  { x: 250, y: 100, size: 1.5 },
  { x: 400, y: 30, size: 2.5 },
  { x: 600, y: 80, size: 1 },
  { x: 800, y: 120, size: 2 },
  { x: 950, y: 40, size: 1.5 },
  { x: 1100, y: 90, size: 2 },
  { x: 200, y: 150, size: 1 },
  { x: 500, y: 140, size: 2.5 },
  { x: 700, y: 60, size: 1.5 },
  { x: 900, y: 110, size: 2 },
  { x: 1050, y: 70, size: 1 },
  { x: 350, y: 70, size: 2.2 },
];

const drawStars = (ctx: CanvasRenderingContext2D, animTimer: number) => {
  ctx.save();
  ctx.fillStyle = "#ffffff";

  STAR_POSITIONS.forEach((star, index) => {
    const twinkle = Math.sin(animTimer * 0.05 + index) * 0.5 + 0.5;
    ctx.globalAlpha = twinkle * 0.8 + 0.2;
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
    ctx.fill();

    ctx.globalAlpha = twinkle * 0.3;
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.size * 2, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.restore();
};

const drawMoonWorld2 = (ctx: CanvasRenderingContext2D, width: number) => {
  ctx.save();
  const moonX = width - 150;
  const moonY = 80;
  const moonRadius = 40;

  // Glow
  const moonGlow = ctx.createRadialGradient(
    moonX, moonY, moonRadius * 0.5,
    moonX, moonY, moonRadius * 2,
  );
  moonGlow.addColorStop(0, "rgba(255, 255, 200, 0.3)");
  moonGlow.addColorStop(1, "rgba(255, 255, 200, 0)");
  ctx.fillStyle = moonGlow;
  ctx.beginPath();
  ctx.arc(moonX, moonY, moonRadius * 2, 0, Math.PI * 2);
  ctx.fill();

  // Moon body
  ctx.fillStyle = "#f4f1de";
  ctx.beginPath();
  ctx.arc(moonX, moonY, moonRadius, 0, Math.PI * 2);
  ctx.fill();

  // Craters
  ctx.fillStyle = "rgba(220, 220, 200, 0.4)";
  ctx.beginPath();
  ctx.arc(moonX - 10, moonY - 8, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(moonX + 12, moonY + 5, 6, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
};

const drawMoonWorld3 = (ctx: CanvasRenderingContext2D, width: number) => {
  ctx.save();
  const moonX = width - 120;
  const moonY = 70;
  const moonRadius = 35;

  // Glow
  const moonGlow = ctx.createRadialGradient(
    moonX, moonY, moonRadius * 0.5,
    moonX, moonY, moonRadius * 2,
  );
  moonGlow.addColorStop(0, "rgba(255, 255, 220, 0.3)");
  moonGlow.addColorStop(1, "rgba(255, 255, 220, 0)");
  ctx.fillStyle = moonGlow;
  ctx.beginPath();
  ctx.arc(moonX, moonY, moonRadius * 2, 0, Math.PI * 2);
  ctx.fill();

  // Moon body
  ctx.fillStyle = "#f5f5dc";
  ctx.beginPath();
  ctx.arc(moonX, moonY, moonRadius, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
};

export const drawNightSky = (
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  animTimer: number,
  world: "world2" | "world3",
) => {
  // Sky gradient
  const gradient = ctx.createLinearGradient(0, 0, 0, height);
  
  if (world === "world2") {
    gradient.addColorStop(0, "#0a0e27");
    gradient.addColorStop(0.5, "#1a1d3a");
    gradient.addColorStop(1, "#0f1129");
  } else {
    gradient.addColorStop(0, "#1a1a2e");
    gradient.addColorStop(0.3, "#16213e");
    gradient.addColorStop(0.6, "#1f4068");
    gradient.addColorStop(1, "#162447");
  }
  
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);

  // Stars
  drawStars(ctx, animTimer);

  // Moon
  if (world === "world2") {
    drawMoonWorld2(ctx, width);
  } else {
    drawMoonWorld3(ctx, width);
  }
};

export const drawClouds = (
  ctx: CanvasRenderingContext2D,
  animTimer: number,
  cameraX: number,
) => {
  const cloudCount = 13;
  ctx.save();
  ctx.translate(-cameraX * 0.3, 0);

  for (let i = 0; i < cloudCount; i++) {
    const cloudX = i * 500 + ((animTimer * 0.3 + i * 100) % 7000);
    const cloudY = 50 + (i % 3) * 30;
    const cloudWidth = 100 + (i % 4) * 30;

    ctx.fillStyle = "rgba(40, 50, 80, 0.4)";
    ctx.beginPath();
    ctx.arc(cloudX, cloudY, cloudWidth * 0.25, 0, Math.PI * 2);
    ctx.arc(cloudX + cloudWidth * 0.2, cloudY - 10, cloudWidth * 0.2, 0, Math.PI * 2);
    ctx.arc(cloudX + cloudWidth * 0.4, cloudY, cloudWidth * 0.3, 0, Math.PI * 2);
    ctx.arc(cloudX + cloudWidth * 0.6, cloudY - 5, cloudWidth * 0.2, 0, Math.PI * 2);
    ctx.arc(cloudX + cloudWidth * 0.75, cloudY + 5, cloudWidth * 0.2, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
};