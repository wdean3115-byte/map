import { useEffect, useRef, useState, useCallback } from "react";

import playerIdleImg from "@/app/assets/Finn.png";
import playerWalk1Img from "@/app/assets/Finn-left.png";
import playerWalk2Img from "@/app/assets/Finn-right.png";
import player2IdleImg from "@/app/assets/Iceking.png";
import player2Walk1Img from "@/app/assets/Ice-king-left.png";
import player2Walk2Img from "@/app/assets/Iceking-right.png";
import keyImg from "@/app/assets/Keys.png";
import doorImg from "@/app/assets/Door.png";
import deathImg from "@/app/assets/Death.png";
import dangerButtonImg from "@/app/assets/Button.png";

interface Player {  
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  width: number;
  height: number;
  onGround: boolean;
  animFrame: number;
  facingRight: boolean;
  color: string;
  dead: boolean;
  standingOnPlayer: number | null;
}

interface Platform {
  x: number;
  y: number;
  width: number;
  height: number;
}

interface Key {
  x: number;
  y: number;
  width: number;
  height: number;
  collected: boolean;
}

interface Door {
  x: number;
  y: number;
  width: number;
  height: number;
}

interface DangerButton {
  x: number;
  y: number;
  width: number;
  height: number;
}

interface Cloud {
  x: number;
  y: number;
  width: number;
  speed: number;
}

const GRAVITY = 0.6;
const JUMP_FORCE = -14;
const MOVE_SPEED = 5;
const PLAYER_WIDTH = 45;
const PLAYER_HEIGHT = 55;
const DEATH_FREEZE_TIME = 1500;

const World2 = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [gameState, setGameState] = useState<"playing" | "won" | "dead">(
    "playing",
  );
  const [hasKey, setHasKey] = useState(false);
  const [canvasSize, setCanvasSize] = useState({ width: 1200, height: 700 });
  const [playersAtDoor, setPlayersAtDoor] = useState<Set<number>>(new Set());
  const [imagesLoaded, setImagesLoaded] = useState(false);
  const [loadingErrors, setLoadingErrors] = useState<string[]>([]);

  const keysPressed = useRef<Set<string>>(new Set());
  const animTimer = useRef(0);
  const deathTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const playerIdle = useRef<HTMLImageElement | null>(null);
  const playerRight = useRef<HTMLImageElement | null>(null);
  const playerLeft = useRef<HTMLImageElement | null>(null);
  const player2Idle = useRef<HTMLImageElement | null>(null);
  const player2Right = useRef<HTMLImageElement | null>(null);
  const player2Left = useRef<HTMLImageElement | null>(null);
  const keyImage = useRef<HTMLImageElement | null>(null);
  const doorImage = useRef<HTMLImageElement | null>(null);
  const deathImage = useRef<HTMLImageElement | null>(null);
  const dangerButtonImage = useRef<HTMLImageElement | null>(null);

  const groundY = canvasSize.height - 80;

  const playersRef = useRef<Player[]>([
    {
      id: 1,
      x: 50,
      y: 400,
      vx: 0,
      vy: 0,
      width: PLAYER_WIDTH,
      height: PLAYER_HEIGHT,
      onGround: false,
      animFrame: 0,
      facingRight: true,
      color: "#4A90D9",
      dead: false,
      standingOnPlayer: null,
    },
    {
      id: 2,
      x: 100,
      y: 400,
      vx: 0,
      vy: 0,
      width: PLAYER_WIDTH,
      height: PLAYER_HEIGHT,
      onGround: false,
      animFrame: 0,
      facingRight: true,
      color: "#D94A4A",
      dead: false,
      standingOnPlayer: null,
    },
  ]);

  useEffect(() => {
    const handleResize = () => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      setCanvasSize({ width, height });
    };

    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    let loadedCount = 0;
    const totalImages = 10;
    const errors: string[] = [];

    const checkAllLoaded = () => {
      loadedCount++;
      console.log(`Loaded ${loadedCount}/${totalImages} images`);
      if (loadedCount === totalImages) {
        setImagesLoaded(true);
        if (errors.length > 0) {
          setLoadingErrors(errors);
        }
      }
    };

    const loadImage = (
      ref: React.MutableRefObject<HTMLImageElement | null>,
      src: string | { src?: string; default?: string },
      name: string
    ) => {
      ref.current = new Image();
      ref.current.onload = () => {
        console.log(`✓ Loaded: ${name}`);
        checkAllLoaded();
      };
      ref.current.onerror = () => {
        const errorMsg = `✗ Failed: ${name}`;
        console.error(errorMsg);
        errors.push(errorMsg);
        checkAllLoaded();
      };
      
      // Handle both string and object imports
      const srcUrl = typeof src === 'string' ? src : (src.src || src.default || '');
      console.log(`Loading ${name}: ${srcUrl}`);
      ref.current.src = srcUrl;
    };

    loadImage(playerIdle, playerIdleImg, "Player Idle");
    loadImage(playerRight, playerWalk1Img, "Player Right");
    loadImage(playerLeft, playerWalk2Img, "Player Left");
    loadImage(player2Idle, player2IdleImg, "Player 2 Idle");
    loadImage(player2Right, player2Walk1Img, "Player 2 Right");
    loadImage(player2Left, player2Walk2Img, "Player 2 Left");
    loadImage(keyImage, keyImg, "Key");
    loadImage(doorImage, doorImg, "Door");
    loadImage(deathImage, deathImg, "Death");
    loadImage(dangerButtonImage, dangerButtonImg, "Danger Button");
  }, []);

  const platformsRef = useRef<Platform[]>([
   { x: 0, y: groundY + 40, width: 8200, height: 20 },
  ]);

  const dangerButtonsRef = useRef<DangerButton[]>([
  { x: 300, y: groundY + 5, width: 40, height: 35 },
  { x: 530, y: groundY + 5, width: 40, height: 35 },
  { x: 770, y: groundY + 5, width: 40, height: 35 },
  { x: 1010, y: groundY + 5, width: 40, height: 35 },
  { x: 1250, y: groundY + 5, width: 40, height: 35 },
  { x: 1490, y: groundY + 5, width: 40, height: 35 },
  { x: 1830, y: groundY + 5, width: 40, height: 35 },
  { x: 2070, y: groundY + 5, width: 40, height: 35 },
  { x: 2310, y: groundY + 5, width: 40, height: 35 },
  { x: 2550, y: groundY + 5, width: 40, height: 35 },
  { x: 2790, y: groundY + 5, width: 40, height: 35 },
  { x: 3060, y: groundY + 5, width: 40, height: 35 },
  { x: 3300, y: groundY + 5, width: 40, height: 35 },
  { x: 3540, y: groundY + 5, width: 40, height: 35 },
  { x: 3780, y: groundY + 5, width: 40, height: 35 },
  { x: 4020, y: groundY + 5, width: 40, height: 35 },
  { x: 4260, y: groundY + 5, width: 40, height: 35 },
  { x: 4500, y: groundY + 5, width: 40, height: 35 },
  { x: 4740, y: groundY + 5, width: 40, height: 35 },
  { x: 4980, y: groundY + 5, width: 40, height: 35 },
  { x: 5220, y: groundY + 5, width: 40, height: 35 },
  { x: 5460, y: groundY + 5, width: 40, height: 35 },
  { x: 5730, y: groundY + 5, width: 40, height: 35 },
  { x: 5970, y: groundY + 5, width: 40, height: 35 },
  { x: 6210, y: groundY + 5, width: 40, height: 35 },
  { x: 6450, y: groundY + 5, width: 40, height: 35 },
  { x: 6690, y: groundY + 5, width: 40, height: 35 },
  { x: 6930, y: groundY + 5, width: 40, height: 35 },
  { x: 7170, y: groundY + 5, width: 40, height: 35 },
  { x: 7410, y: groundY + 5, width: 40, height: 35 },
  { x: 7890, y: groundY + 5, width: 40, height: 35 },
  
  
  ]);
  const cloudsRef = useRef<Cloud[]>([
    { x: 100, y: 50, width: 120, speed: 0.3 },
    { x: 500, y: 80, width: 90, speed: 0.2 },
    { x: 900, y: 40, width: 150, speed: 0.4 },
    { x: 1300, y: 70, width: 100, speed: 0.25 },
    { x: 1700, y: 50, width: 130, speed: 0.35 },
    { x: 2100, y: 90, width: 110, speed: 0.2 },
    { x: 2500, y: 60, width: 140, speed: 0.3 },
    { x: 2900, y: 45, width: 100, speed: 0.25 },
    { x: 3300, y: 75, width: 120, speed: 0.35 },
    { x: 3700, y: 55, width: 110, speed: 0.28 },
    { x: 4100, y: 65, width: 130, speed: 0.32 },
    { x: 4500, y: 50, width: 100, speed: 0.22 },
  ]);

  const keyRef = useRef<Key>({
    x: 3740,
    y: groundY - 280,
    width: 40,
    height: 40,
    collected: false,
  });

  const doorRef = useRef<Door>({
    x: 4520,
    y: groundY - 75,
    width: 55,
    height: 75,
  });

  const cameraRef = useRef({ x: 0, y: 0 });

  const checkCollision = (
    rect1: { x: number; y: number; width: number; height: number },
    rect2: { x: number; y: number; width: number; height: number },
  ) => {
    return (
      rect1.x < rect2.x + rect2.width &&
      rect1.x + rect1.width > rect2.x &&
      rect1.y < rect2.y + rect2.height &&
      rect1.y + rect1.height > rect2.y
    );
  };

  const checkPlayerStacking = (
    player: Player,
    otherPlayer: Player,
  ): boolean => {
    if (player.dead || otherPlayer.dead) return false;

    const feetY = player.y + player.height;
    const headY = otherPlayer.y;

    const verticalCheck =
      feetY >= headY - 5 && feetY <= headY + 15 && player.vy >= 0;

    const horizontalOverlap =
      player.x + player.width > otherPlayer.x + 10 &&
      player.x < otherPlayer.x + otherPlayer.width - 10;

    return verticalCheck && horizontalOverlap;
  };

  const resetGame = useCallback(() => {
    playersRef.current = [
      {
        id: 1,
        x: 50,
        y: groundY - 500,
        vx: 0,
        vy: 0,
        width: PLAYER_WIDTH,
        height: PLAYER_HEIGHT,
        onGround: false,
        animFrame: 0,
        facingRight: true,
        color: "#4A90D9",
        dead: false,
        standingOnPlayer: null,
      },
      {
        id: 2,
        x: 100,
        y: groundY - 500,
        vx: 0,
        vy: 0,
        width: PLAYER_WIDTH,
        height: PLAYER_HEIGHT,
        onGround: false,
        animFrame: 0,
        facingRight: true,
        color: "#D94A4A",
        dead: false,
        standingOnPlayer: null,
      },
    ];
    keyRef.current.collected = false;
    cameraRef.current = { x: 0, y: 0 };
    setHasKey(false);
    setPlayersAtDoor(new Set());
    setGameState("playing");
  }, [groundY]);

  const handleDeath = useCallback(() => {
    if (gameState === "dead") return;
    setGameState("dead");

    if (deathTimer.current) {
      clearTimeout(deathTimer.current);
    }

    deathTimer.current = setTimeout(() => {
      resetGame();
    }, DEATH_FREEZE_TIME);
  }, [gameState, resetGame]);

  const gameLoop = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const players = playersRef.current;
    const platforms = platformsRef.current;
    const dangerButtons = dangerButtonsRef.current;
    const clouds = cloudsRef.current;
    const key = keyRef.current;
    const door = doorRef.current;

    animTimer.current++;

    if (gameState === "playing") {
      clouds.forEach((cloud) => {
        cloud.x += cloud.speed;
        if (cloud.x > 5000) {
          cloud.x = -cloud.width;
        }
      });

      players.forEach((player, playerIndex) => {
        if (player.dead) return;

        if (player.id === 1) {
          if (keysPressed.current.has("a")) {
            player.vx = -MOVE_SPEED;
            player.facingRight = false;
          } else if (keysPressed.current.has("d")) {
            player.vx = MOVE_SPEED;
            player.facingRight = true;
          } else {
            player.vx = 0;
          }

          if (keysPressed.current.has("w") && player.onGround) {
            player.vy = JUMP_FORCE;
            player.onGround = false;
          }
        } else {
          if (keysPressed.current.has("arrowleft")) {
            player.vx = -MOVE_SPEED;
            player.facingRight = false;
          } else if (keysPressed.current.has("arrowright")) {
            player.vx = MOVE_SPEED;
            player.facingRight = true;
          } else {
            player.vx = 0;
          }

          if (keysPressed.current.has("arrowup") && player.onGround) {
            player.vy = JUMP_FORCE;
            player.onGround = false;
          }
        }

        player.vy += GRAVITY;
        player.x += player.vx;
        player.y += player.vy;

        if (player.vx !== 0) {
          if (animTimer.current % 8 === 0) {
            player.animFrame = player.animFrame === 1 ? 2 : 1;
          }
        } else {
          player.animFrame = 0;
        }

        player.onGround = false;
        player.standingOnPlayer = null;

        players.forEach((otherPlayer, otherIndex) => {
          if (playerIndex === otherIndex || otherPlayer.dead) return;

          if (checkPlayerStacking(player, otherPlayer)) {
            player.y = otherPlayer.y - player.height;
            player.vy = 0;
            player.onGround = true;
            player.standingOnPlayer = otherPlayer.id;

            if (otherPlayer.vx !== 0 && player.vx === 0) {
              player.x += otherPlayer.vx * 0.8;
            }
          }
        });

        players.forEach((otherPlayer, otherIndex) => {
          if (playerIndex === otherIndex || otherPlayer.dead) return;
          if (
            player.standingOnPlayer === otherPlayer.id ||
            otherPlayer.standingOnPlayer === player.id
          )
            return;

          if (checkCollision(player, otherPlayer)) {
            const overlapLeft = player.x + player.width - otherPlayer.x;
            const overlapRight = otherPlayer.x + otherPlayer.width - player.x;
            const overlapTop = player.y + player.height - otherPlayer.y;
            const overlapBottom = otherPlayer.y + otherPlayer.height - player.y;

            const minOverlapX = Math.min(overlapLeft, overlapRight);
            const minOverlapY = Math.min(overlapTop, overlapBottom);

            if (minOverlapX < minOverlapY) {
              const pushForce = 0.2;

              if (overlapLeft < overlapRight) {
                const separation = minOverlapX / 2 + 0.5;
                player.x -= separation;
                otherPlayer.x += separation;

                if (player.vx > 0) {
                  otherPlayer.vx = Math.min(
                    otherPlayer.vx + pushForce,
                    MOVE_SPEED,
                  );
                }
              } else {
                const separation = minOverlapX / 2 + 0.5;
                player.x += separation;
                otherPlayer.x -= separation;

                if (player.vx < 0) {
                  otherPlayer.vx = Math.max(
                    otherPlayer.vx - pushForce,
                    -MOVE_SPEED,
                  );
                }
              }
            }
          }
        });

        platforms.forEach((platform) => {
          if (checkCollision(player, platform)) {
            const overlapLeft = player.x + player.width - platform.x;
            const overlapRight = platform.x + platform.width - player.x;
            const overlapTop = player.y + player.height - platform.y;
            const overlapBottom = platform.y + platform.height - player.y;

            const minOverlapX = Math.min(overlapLeft, overlapRight);
            const minOverlapY = Math.min(overlapTop, overlapBottom);

            if (minOverlapY < minOverlapX) {
              if (overlapTop < overlapBottom && player.vy > 0) {
                player.y = platform.y - player.height;
                player.vy = 0;
                player.onGround = true;
              } else if (overlapBottom < overlapTop && player.vy < 0) {
                player.y = platform.y + platform.height;
                player.vy = 0;
              }
            } else {
              if (overlapLeft < overlapRight) {
                player.x = platform.x - player.width;
              } else {
                player.x = platform.x + platform.width;
              }
              player.vx = 0;
            }
          }
        });

        dangerButtons.forEach((button) => {
          if (checkCollision(player, button)) {
            handleDeath();
          }
        });

        if (!key.collected && checkCollision(player, key)) {
          key.collected = true;
          setHasKey(true);
        }

        if (key.collected && checkCollision(player, door)) {
          setPlayersAtDoor((prev) => {
            const newSet = new Set(prev);
            newSet.add(player.id);
            return newSet;
          });
        }

        if (player.y > canvasSize.height + 50) {
          handleDeath();
        }

        if (player.x < 0) {
          player.x = 0;
        }
      });

      if (playersAtDoor.size === 2) {
        setGameState("won");
      }

      const avgX = players.reduce((sum, p) => sum + p.x, 0) / players.length;
      const targetCameraX = avgX - canvasSize.width / 2 + PLAYER_WIDTH / 2;
      cameraRef.current.x += (targetCameraX - cameraRef.current.x) * 0.1;
      if (cameraRef.current.x < 0) cameraRef.current.x = 0;
    }

    const gradient = ctx.createLinearGradient(0, 0, 0, canvasSize.height);
    gradient.addColorStop(0, "#0a0e27");
    gradient.addColorStop(0.5, "#1a1d3a");
    gradient.addColorStop(1, "#0f1129");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvasSize.width, canvasSize.height);

    ctx.save();
    ctx.fillStyle = "#ffffff";
    const starPositions = [
      { x: 100, y: 50, size: 2 }, { x: 250, y: 100, size: 1.5 },
      { x: 400, y: 30, size: 2.5 }, { x: 600, y: 80, size: 1 },
      { x: 800, y: 120, size: 2 }, { x: 950, y: 40, size: 1.5 },
      { x: 1100, y: 90, size: 2 }, { x: 200, y: 150, size: 1 },
    ];

    starPositions.forEach((star, index) => {
      const twinkle = Math.sin(animTimer.current * 0.05 + index) * 0.5 + 0.5;
      ctx.globalAlpha = twinkle * 0.8 + 0.2;
      ctx.beginPath();
      ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();

    ctx.save();
    const moonX = canvasSize.width - 150;
    const moonY = 80;
    const moonRadius = 40;

    const moonGlow = ctx.createRadialGradient(moonX, moonY, moonRadius * 0.5, moonX, moonY, moonRadius * 2);
    moonGlow.addColorStop(0, "rgba(255, 255, 200, 0.3)");
    moonGlow.addColorStop(1, "rgba(255, 255, 200, 0)");
    ctx.fillStyle = moonGlow;
    ctx.beginPath();
    ctx.arc(moonX, moonY, moonRadius * 2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#f4f1de";
    ctx.beginPath();
    ctx.arc(moonX, moonY, moonRadius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.translate(-cameraRef.current.x * 0.3, 0);
    clouds.forEach((cloud) => {
      ctx.fillStyle = "rgba(30, 30, 50, 0.3)";
      ctx.beginPath();
      ctx.arc(cloud.x, cloud.y, cloud.width * 0.25, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();

    ctx.save();
    ctx.translate(-cameraRef.current.x, 0);

    ctx.fillStyle = "#1a1a2e";
    ctx.fillRect(-100, canvasSize.height - 60, 5000, 100);

    platforms.forEach((platform) => {
      ctx.fillStyle = "#5D6D7E";
      ctx.fillRect(platform.x, platform.y, platform.width, platform.height);
      ctx.fillStyle = "#85929E";
      ctx.fillRect(platform.x, platform.y, platform.width, 4);
    });

    dangerButtons.forEach((button) => {
      if (dangerButtonImage.current && dangerButtonImage.current.naturalWidth > 0) {
        ctx.drawImage(dangerButtonImage.current, button.x, button.y, button.width, button.height);
      } else {
        ctx.fillStyle = "#E74C3C";
        ctx.beginPath();
        ctx.arc(button.x + button.width / 2, button.y + button.height / 2, button.width / 2, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    if (doorImage.current && doorImage.current.naturalWidth > 0) {
      ctx.drawImage(doorImage.current, door.x, door.y, door.width, door.height);
    }

    if (!key.collected && keyImage.current && keyImage.current.naturalWidth > 0) {
      const bobOffset = Math.sin(animTimer.current * 0.1) * 5;
      ctx.drawImage(keyImage.current, key.x, key.y + bobOffset, key.width, key.height);
    }

    players.forEach((player) => {
      if (player.dead) return;

      let playerImage: HTMLImageElement | null = null;

      if (player.id === 1) {
        if (player.animFrame === 0) {
          playerImage = playerIdle.current;
        } else {
          playerImage = player.facingRight ? playerRight.current : playerLeft.current;
        }
      } else {
        if (player.animFrame === 0) {
          playerImage = player2Idle.current;
        } else {
          playerImage = player.facingRight ? player2Right.current : player2Left.current;
        }
      }

      if (playerImage && playerImage.naturalWidth > 0) {
        ctx.drawImage(playerImage, player.x, player.y, player.width, player.height);
      } else {
        // Fallback colored rectangle
        ctx.fillStyle = player.color;
        ctx.fillRect(player.x, player.y, player.width, player.height);
      }
      
      ctx.fillStyle = player.color;
      ctx.font = "bold 14px Arial";
      ctx.textAlign = "center";
      ctx.fillText(`P${player.id}`, player.x + player.width / 2, player.y - 10);
    });

    ctx.restore();

    ctx.fillStyle = "rgba(0, 0, 0, 0.7)";
    ctx.fillRect(15, 15, 200, 70);
    ctx.fillStyle = "#fff";
    ctx.font = "bold 16px Arial";
    ctx.textAlign = "left";
    ctx.fillText("WORLD 2: BUTTON DEATH", 25, 38);
    ctx.font = "bold 20px Arial";
    ctx.fillText(`Key: ${hasKey ? "✅" : "🔒"}`, 25, 65);
    ctx.fillText(`Door: ${playersAtDoor.size}/2`, 110, 65);

    ctx.fillStyle = "#E74C3C";
    ctx.font = "bold 14px Arial";
    ctx.fillText("⚠️ DON'T TOUCH THE BUTTONS!", 25, 105);

    ctx.font = "14px Arial";
    ctx.fillStyle = "rgba(0,0,0,0.7)";
    ctx.fillRect(15, canvasSize.height - 55, 450, 45);
    ctx.fillStyle = "#4A90D9";
    ctx.fillText("P1: WASD", 25, canvasSize.height - 32);
    ctx.fillStyle = "#D94A4A";
    ctx.fillText("P2: Arrow Keys", 120, canvasSize.height - 32);

    if (gameState === "dead") {
      ctx.fillStyle = "rgba(0, 0, 0, 0.8)";
      ctx.fillRect(0, 0, canvasSize.width, canvasSize.height);

      if (deathImage.current && deathImage.current.naturalWidth > 0) {
        const imgSize = 150;
        ctx.drawImage(deathImage.current, canvasSize.width / 2 - imgSize / 2, canvasSize.height / 2 - imgSize / 2 - 30, imgSize, imgSize);
      }

      ctx.fillStyle = "#E74C3C";
      ctx.font = "bold 48px Arial";
      ctx.textAlign = "center";
      ctx.fillText("BUTTON PRESSED! 💀", canvasSize.width / 2, canvasSize.height / 2 + 100);
    }
  }, [hasKey, gameState, canvasSize, handleDeath, playersAtDoor]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      keysPressed.current.add(e.key.toLowerCase());
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].includes(e.key)) {
        e.preventDefault();
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      keysPressed.current.delete(e.key.toLowerCase());
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, []);

  useEffect(() => {
    if (!imagesLoaded) return;

    const interval = setInterval(gameLoop, 1000 / 60);
    return () => clearInterval(interval);
  }, [gameLoop, imagesLoaded]);

  useEffect(() => {
    return () => {
      if (deathTimer.current) {
        clearTimeout(deathTimer.current);
      }
    };
  }, []);

  if (!imagesLoaded) {
    return (
      <div className="w-screen h-screen flex items-center justify-center bg-gradient-to-b from-slate-800 to-slate-900">
        <div className="text-center">
          <div className="text-4xl font-bold text-white mb-4">
            Loading World 2...
          </div>
          <div className="w-48 h-2 bg-white/30 rounded-full overflow-hidden mb-4">
            <div className="h-full bg-red-500 animate-pulse"></div>
          </div>
          {loadingErrors.length > 0 && (
            <div className="text-left text-red-400 text-sm max-w-lg mx-auto mt-4 p-4 bg-black/50 rounded">
              <div className="font-bold mb-2">Loading Errors:</div>
              {loadingErrors.map((error, i) => (
                <div key={i}>{error}</div>
              ))}
            </div>
          )}
          <div className="text-white text-xs mt-2">Check browser console for details</div>
        </div>
      </div>
    );
  }

  return (
    <div ref={containerRef} className="w-screen h-screen overflow-hidden bg-slate-900">
      <canvas ref={canvasRef} width={canvasSize.width} height={canvasSize.height} className="block" />

      {gameState === "won" && (
        <div className="fixed inset-0 flex flex-col items-center justify-center bg-black/80">
          <h2 className="text-6xl font-bold text-yellow-400 mb-6">🎉 Level Complete!</h2>
          <p className="text-white text-2xl mb-8">You avoided all the deadly buttons!</p>
          <button onClick={resetGame} className="px-10 py-5 bg-green-600 hover:bg-green-500 text-white font-bold text-2xl rounded-xl transition-all hover:scale-105 shadow-lg">
            🔄 Play Again
          </button>
        </div>
      )}
    </div>
  );
};

export default World2;