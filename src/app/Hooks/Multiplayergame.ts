import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { io, Socket } from "socket.io-client";
import { Camera } from "@/app/utils/camera";
import { GAME_CONSTANTS } from "@/app/utils/gameData";
import { createKeyboardHandlers, getPlayerInput } from "@/app/utils/inputHandler";
import { saveProgress, canAccessWorld, getNextWorld } from "@/app/utils/Progresstracker";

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
interface BaseGameState {
  players: Record<string, Player>;
  keyCollected: boolean;
  playersAtDoor: string[];
  gameStatus: "waiting" | "playing" | "won" | "dead";
}
interface UseMultiplayerGameProps {
  worldNumber: number;
  redirectOnDenied?: string;
}
export const useMultiplayerGame = <T extends BaseGameState>({
  worldNumber,
  redirectOnDenied = "/",
}: UseMultiplayerGameProps) => {
  const navigate = useNavigate();
  const [socket, setSocket] = useState<Socket | null>(null);
  const [playerId, setPlayerId] = useState<string>("");
  // ✅ FIX: Use Partial<T> and merge with defaults
  const [gameState, setGameState] = useState<T>(() => ({
    players: {},
    keyCollected: false,
    playersAtDoor: [] as string[],
    gameStatus: "waiting" as const,
  } as T));
  const [roomId, setRoomId] = useState("");
  const [isConnected, setIsConnected] = useState(false);
  const [canvasSize, setCanvasSize] = useState({ width: 1200, height: 700 });
  const keysPressed = useRef<Set<string>>(new Set());
  const animTimer = useRef(0);
  const cameraRef = useRef<Camera>({ x: 0, y: 0 });

  const groundY = canvasSize.height - GAME_CONSTANTS.GROUND_OFFSET;
  // Check world access
  useEffect(() => {
    if (!canAccessWorld(worldNumber)) {
      const prevWorld = worldNumber - 1;
      alert(`Та эхлээд World ${prevWorld}-ийг дуусгана уу!`);
      navigate(redirectOnDenied);
    }
  }, [navigate, worldNumber, redirectOnDenied]);

  // Socket.IO connection
  useEffect(() => {
    const SERVER_URL = process.env.REACT_APP_SERVER_URL || "http://localhost:3001";
    const newSocket = io(SERVER_URL, {
      transports: ["websocket"],
      reconnection: true,
    });
    newSocket.on("connect", () => {
      console.log("Connected to server");
      setIsConnected(true);
      setPlayerId(newSocket.id || "");
    });
    newSocket.on("disconnect", () => {
      console.log("Disconnected from server");
      setIsConnected(false);
    });
    newSocket.on("gameState", (state: T) => {
      setGameState(state);

      if (state.gameStatus === "won") {
        saveProgress(worldNumber);
        console.log(`World ${worldNumber} completed!`);
        setTimeout(() => {
          const nextWorld = getNextWorld();
          if (nextWorld) {
            navigate(`/maps/world${nextWorld}`);
          } else {
            navigate("/");
          }
        }, worldNumber === 3 ? 4000 : 3000);
      }
    });
    newSocket.on("playerJoined", (data: { playerId: string; playerCount: number }) => {
      console.log("Player joined:", data);
    });
    newSocket.on("playerLeft", (data: { playerId: string; playerCount: number }) => {
      console.log("Player left:", data);
    });
    setSocket(newSocket);
    return () => {
      newSocket.close();
    };
  }, [navigate, worldNumber]);
  // Handle resize
  useEffect(() => {
    const handleResize = () => {
      setCanvasSize({ width: window.innerWidth, height: window.innerHeight });
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);
  // Send input to server
  useEffect(() => {
    if (!socket || !isConnected) return;
    const sendInput = () => {
      const input = getPlayerInput(keysPressed.current);
      socket.emit("playerInput", input);
    };
    const interval = setInterval(sendInput, 1000 / 60);
    return () => clearInterval(interval);
  }, [socket, isConnected]);
  // Keyboard handling
  useEffect(() => {
    const { handleKeyDown, handleKeyUp } = createKeyboardHandlers(keysPressed.current);
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, []);
  // Room management
  const createRoom = () => {
    if (socket) {
      socket.emit("createRoom");
      socket.once("roomCreated", (data: { roomId: string }) => {
        setRoomId(data.roomId);
      });
    }
  };
  const joinRoom = () => {
    if (socket && roomId) {
      socket.emit("joinRoom", { roomId });
    }
  };
  const leaveRoom = () => {
    if (socket) {
      socket.emit("leaveRoom");
      setRoomId("");
      setGameState({
        players: {},
        keyCollected: false,
        playersAtDoor: [] as string[],
        gameStatus: "waiting" as const,
      } as T);
    }
  };
  return {
    socket,
    playerId,
    gameState,
    setGameState,
    roomId,
    setRoomId,
    isConnected,
    canvasSize,
    keysPressed,
    animTimer,
    cameraRef,
    groundY,
    createRoom,
    joinRoom,
    leaveRoom,
  };
};