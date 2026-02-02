"use client";
import { useEffect, useRef, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
// Import images
import player1IdleImg from "@/assets/player1-idle.png";
import player1RightImg from "@/assets/player1-right.png";
import player1LeftImg from "@/assets/player1-left.png";
import player2IdleImg from "@/assets/player2-idle.png";
import player2RightImg from "@/assets/player2-right.png";
import player2LeftImg from "@/assets/player2-left.png";
import player3IdleImg from "@/assets/player3-idle.png";
import player3RightImg from "@/assets/player3-right.png";
import player3LeftImg from "@/assets/player3-left.png";
import player4IdleImg from "@/assets/player4-idle.png";
import player4RightImg from "@/assets/player4-right.png";
import player4LeftImg from "@/assets/player4-left.png";
import keyImg from "@/assets/key.png";
import doorImg from "@/assets/door.png";
import deathImg from "@/assets/death.png";
import dangerButtonImg from "@/assets/danger-button.png";
import { updateCamera } from "@/app/utils/camera";
import { createPlatformsWorld2, createDangerButtonsWorld2, GAME_CONSTANTS } from "@/app/utils/gameData";
import { loadAllImagesWorld2 as loadAllImages, getPlayerSprite, GameImages } from "@/app/utils/imageLoader";
import {
  drawBackgroundWorld2 as drawBackground,
  drawGroundWorld2 as drawGround,
  drawPlatforms,
  drawDangerButtons,
  drawKey,
  drawDoor,
  drawUIWorld2 as drawUI,
  drawWaitingScreen,
  drawWinScreen,
  drawDeathScreen,
  drawPlayer,
} from "@/app/utils/Rendering";
import { useMultiplayerGame } from "@/app/Hooks/Multiplayergame";
import { LoadingScreen, ConnectingScreen, RoomLobby, GameCanvas } from "@/app/components/Multiplayercomponents";
interface Player {
  id: string;
  playerId: number;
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
  name?: string;
  standingOnPlayer: string | null;
}
interface GameState {
  players: Record<string, Player>;
  keyCollected: boolean;
  playersAtDoor: string[];
  gameStatus: "waiting" | "playing" | "won" | "dead";
}
const MultiPlayerWorld2 = () => {
  const navigate = useNavigate();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [imagesLoaded, setImagesLoaded] = useState(false);
  const [gameImages, setGameImages] = useState<GameImages | null>(null);
  const {
    playerId,
    gameState,
    roomId,
    setRoomId,
    isConnected,
    canvasSize,
    animTimer,
    cameraRef,
    groundY,
    createRoom,
    joinRoom,
    leaveRoom,
  } = useMultiplayerGame<GameState>({ worldNumber: 2, redirectOnDenied: "/maps/world1" });
  const platformsRef = useRef(createPlatformsWorld2(groundY));
  const dangerButtonsRef = useRef(createDangerButtonsWorld2(groundY));
  // Load images
  useEffect(() => {
    loadAllImages(
      player1IdleImg, player1RightImg, player1LeftImg,
      player2IdleImg, player2RightImg, player2LeftImg,
      player3IdleImg, player3RightImg, player3LeftImg,
      player4IdleImg, player4RightImg, player4LeftImg,
      keyImg, doorImg, deathImg, dangerButtonImg
    )
      .then((images: GameImages) => {
        setGameImages(images);
        setImagesLoaded(true);
      })
      .catch((error: Error) => console.error("Failed to load images:", error));
  }, []);
  // Game rendering loop
  const gameLoop = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || !gameImages) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    animTimer.current++;
    const players = Object.values(gameState.players || {});
    // Camera follow
    if (playerId && gameState.players?.[playerId]) {
      cameraRef.current = updateCamera(cameraRef.current, gameState.players[playerId], canvasSize.width);
    }
    // Draw background (night sky)
    drawBackground(ctx, canvasSize.width, canvasSize.height, animTimer.current);
    ctx.save();
    ctx.translate(-cameraRef.current.x, 0);
    // Draw ground, platforms, and danger buttons
    drawGround(ctx, canvasSize.height);
    drawPlatforms(ctx, platformsRef.current);
    if (gameImages.dangerButton) {
      drawDangerButtons(ctx, dangerButtonsRef.current, animTimer.current, gameImages.dangerButton);
    }
    // Draw key
    if (!gameState.keyCollected && gameImages.key) {
      const keyItem = {
        x: GAME_CONSTANTS.KEY_POSITION.x,
        y: groundY + GAME_CONSTANTS.KEY_POSITION.y,
        width: 40,
        height: 40,
        collected: false,
      };
      drawKey(ctx, keyItem, gameImages.key, animTimer.current);
    }
    // Draw door
    if (gameImages.door) {
      const doorObject = {
        x: GAME_CONSTANTS.DOOR_POSITION.x,
        y: groundY + GAME_CONSTANTS.DOOR_POSITION.y,
        width: 60,
        height: 80,
      };
      drawDoor(ctx, doorObject, gameImages.door, gameState.keyCollected);
    }
    // Draw players
    players.forEach((player) => {
      const playerImage = getPlayerSprite(gameImages, player.playerId, player.animFrame, player.facingRight);
      drawPlayer(ctx, player, playerImage, player.id === playerId);
    });
    ctx.restore();
    // Draw UI
    drawUI(ctx, players.length, gameState.keyCollected, isConnected, canvasSize.height);
    // Overlay screens
    if (gameState.gameStatus === "waiting") {
      drawWaitingScreen(ctx, canvasSize.width, canvasSize.height, players.length);
    } else if (gameState.gameStatus === "won") {
      drawWinScreen(ctx, canvasSize.width, canvasSize.height);
    } else if (gameState.gameStatus === "dead") {
      drawDeathScreen(ctx, canvasSize.width, canvasSize.height, gameImages.death);
    }
  }, [gameState, playerId, canvasSize, isConnected, groundY, gameImages, animTimer, cameraRef]);
  useEffect(() => {
    if (!imagesLoaded) return;
    const interval = setInterval(gameLoop, 1000 / 60);
    return () => clearInterval(interval);
  }, [gameLoop, imagesLoaded]);

  if (!imagesLoaded) {
    return <LoadingScreen worldNumber={2} color="bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900" />;
  }
  if (!isConnected) {
    return <ConnectingScreen />;
  }
  if (gameState.gameStatus === "waiting" && !roomId) {
    return (
      <RoomLobby
        worldNumber={2}
        title="World 2: Night Challenge"
        emoji="🌙"
        bgColor="bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900"
        roomId={roomId}
        setRoomId={setRoomId}
        createRoom={createRoom}
        joinRoom={joinRoom}
        onBack={() => navigate("/")}
      />
    );
  }

  return <GameCanvas canvasRef={canvasRef} canvasSize={canvasSize} roomId={roomId} leaveRoom={leaveRoom} />;
};

export default MultiPlayerWorld2;