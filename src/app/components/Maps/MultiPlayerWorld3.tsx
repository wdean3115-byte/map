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
import boxImg from "@/assets/box.png";

import { updateCamera } from "@/app/utils/camera";
import { createPlatformsWorld3, createDangerButtonsWorld3, GAME_CONSTANTS } from "@/app/utils/gameData";
import { loadAllImagesWorld3 as loadAllImages, getPlayerSprite, GameImages } from "@/app/utils/imageLoader";
import {
  drawBackgroundWorld3 as drawBackground,
  drawGroundWorld3 as drawGround,
  drawPlatforms,
  drawDangerButtons,
  drawBoxes,
  drawKey,
  drawDoor,
  drawUIWorld3 as drawUI,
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

interface PushBox {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  width: number;
  height: number;
  onGround: boolean;
}

interface GameState {
  players: Record<string, Player>;
  boxes: PushBox[];
  keyCollected: boolean;
  playersAtDoor: string[];
  gameStatus: "waiting" | "playing" | "won" | "dead";
}

const MultiPlayerWorld3 = () => {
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
  } = useMultiplayerGame<GameState>({ worldNumber: 3, redirectOnDenied: "/maps/world2" });

  const platformsRef = useRef(createPlatformsWorld3(groundY));
  const dangerButtonsRef = useRef(createDangerButtonsWorld3(groundY));

  // Load images
  useEffect(() => {
    loadAllImages(
      player1IdleImg, player1RightImg, player1LeftImg,
      player2IdleImg, player2RightImg, player2LeftImg,
      player3IdleImg, player3RightImg, player3LeftImg,
      player4IdleImg, player4RightImg, player4LeftImg,
      keyImg, doorImg, deathImg, dangerButtonImg, boxImg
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
    const boxes = gameState.boxes || [];

    // Camera follow
    if (playerId && gameState.players?.[playerId]) {
      cameraRef.current = updateCamera(cameraRef.current, gameState.players[playerId], canvasSize.width);
    }

    // Draw background (night sky with clouds)
    drawBackground(ctx, canvasSize.width, canvasSize.height, animTimer.current, cameraRef.current.x);

    ctx.save();
    ctx.translate(-cameraRef.current.x, 0);

    // Draw ground, platforms, danger buttons, and boxes
    drawGround(ctx, canvasSize.height);
    drawPlatforms(ctx, platformsRef.current);
    if (gameImages.dangerButton) {
      drawDangerButtons(ctx, dangerButtonsRef.current, animTimer.current, gameImages.dangerButton);
    }
    if (gameImages.box) {
      drawBoxes(ctx, boxes, gameImages.box);
    }

    // Draw key
    if (!gameState.keyCollected && gameImages.key) {
      const keyItem = {
        x: GAME_CONSTANTS.KEY_POSITION_WORLD3.x,
        y: groundY + GAME_CONSTANTS.KEY_POSITION_WORLD3.y,
        width: 40,
        height: 40,
        collected: false,
      };
      drawKey(ctx, keyItem, gameImages.key, animTimer.current);
    }

    // Draw door
    if (gameImages.door) {
      const doorObject = {
        x: GAME_CONSTANTS.DOOR_POSITION_WORLD3.x,
        y: groundY + GAME_CONSTANTS.DOOR_POSITION_WORLD3.y,
        width: 55,
        height: 75,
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
    drawUI(ctx, players.length, gameState.keyCollected, isConnected, canvasSize.height, gameState.playersAtDoor?.length || 0, boxes.length);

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
    return <LoadingScreen worldNumber={3} color="bg-gradient-to-b from-indigo-900 via-purple-900 to-slate-900" />;
  }

  if (!isConnected) {
    return <ConnectingScreen />;
  }

  if (gameState.gameStatus === "waiting" && !roomId) {
    return (
      <RoomLobby
        worldNumber={3}
        title="World 3: Teamwork Challenge"
        emoji="🌙"
        bgColor="bg-gradient-to-b from-indigo-900 via-purple-900 to-slate-900"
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

export default MultiPlayerWorld3;