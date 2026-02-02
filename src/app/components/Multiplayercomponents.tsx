import React, { RefObject, useState } from "react";
interface LoadingScreenProps {
  worldNumber: number;
  color: string;
  roomId?: string | null;
}
export const LoadingScreen: React.FC<LoadingScreenProps> = ({ worldNumber, color, roomId }) => (
  <div className={`w-screen h-screen flex items-center justify-center ${color}`}>
    <div className="text-center">
      <div className="text-4xl font-bold text-white mb-4 drop-shadow-lg">
        Loading World {worldNumber}...
      </div>
      {roomId && (
        <div className="text-xl text-white/80 mb-4">
          Room: <span className="font-mono font-bold text-yellow-300">{roomId}</span>
        </div>
      )}
      <div className="w-48 h-2 bg-white/30 rounded-full overflow-hidden backdrop-blur-sm mx-auto">
        <div 
          className="h-full animate-pulse" 
          style={{ 
            backgroundColor: color.includes("sky") 
              ? "#3b82f6" 
              : color.includes("slate") 
              ? "#a855f7" 
              : "#6366f1" 
          }}
        />
      </div>
    </div>
  </div>
);
export const ConnectingScreen: React.FC = () => (
  <div className="w-screen h-screen flex items-center justify-center bg-gradient-to-b from-slate-800 to-slate-900">
    <div className="text-center">
      <div className="text-4xl font-bold text-white mb-4">
        Connecting to server...
      </div>
      <div className="w-48 h-2 bg-white/30 rounded-full overflow-hidden mx-auto">
        <div className="h-full bg-yellow-500 animate-pulse" />
      </div>
    </div>
  </div>
);
// ROOM LOBBY
interface RoomLobbyProps {
  worldNumber: number;
  title: string;
  emoji: string;
  bgColor: string;
  roomId: string | null;
  setRoomId: (_value: string) => void;
  createRoom: () => void;
  joinRoom: () => void;
  onBack: () => void;
}
export const RoomLobby: React.FC<RoomLobbyProps> = ({
  worldNumber: _worldNumber,
  title,
  emoji,
  bgColor,
  roomId,
  setRoomId,
  createRoom,
  joinRoom,
  onBack,
}) => {
  const handleJoinRoom = () => {
    if (roomId && roomId.trim()) {
      joinRoom();
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && roomId && roomId.trim()) {
      joinRoom();
    }
  };
  return (
    <div className={`w-screen h-screen flex flex-col items-center justify-center ${bgColor}`}>
      <h1 className="text-5xl font-bold text-white mb-8 drop-shadow-lg">
        {emoji} {title}
      </h1>
      <div className="flex flex-col gap-4 w-full max-w-md px-4">
        <button
          onClick={createRoom}
          className="w-full px-10 py-5 bg-green-600 hover:bg-green-500 text-white font-bold text-2xl rounded-xl transition-all hover:scale-105 shadow-lg"
          aria-label="Create a new room"
        >
          🎮 Create Room
        </button>

        <div className="flex gap-2 w-full">
          <input
            type="text"
            value={roomId || ''}
            onChange={(e) => setRoomId(e.target.value.toUpperCase())}
            onKeyPress={handleKeyPress}
            placeholder="Enter Room ID"
            className="flex-1 px-4 py-3 text-xl rounded-lg text-black font-mono uppercase"
            aria-label="Room ID"
            maxLength={6}
          />
          <button
            onClick={handleJoinRoom}
            disabled={!roomId || !roomId.trim()}
            className="px-8 py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xl rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            aria-label="Join room"
          >
            Join
          </button>
        </div>

        <button
          onClick={onBack}
          className="w-full px-10 py-3 bg-gray-600 hover:bg-gray-500 text-white font-bold text-xl rounded-xl transition-all"
          aria-label="Go back"
        >
          ← Back
        </button>
      </div>
    </div>
  );
};
// GAME CANVAS
interface GameCanvasProps {
  canvasRef: RefObject<HTMLCanvasElement | null>;  
  canvasSize: { width: number; height: number };
  roomId: string | null;
  leaveRoom: () => void;
}
export const GameCanvas: React.FC<GameCanvasProps> = ({
  canvasRef,
  canvasSize,
  roomId,
  leaveRoom,
}) => {
  const [showCopied, setShowCopied] = useState(false);
  const copyRoomId = () => {
    if (roomId) {
      navigator.clipboard.writeText(roomId);
      setShowCopied(true);
      setTimeout(() => setShowCopied(false), 2000);
    }
  };
  return (
    <div className="w-screen h-screen overflow-hidden bg-slate-900 relative">
      <canvas
        ref={canvasRef}
        width={canvasSize.width}
        height={canvasSize.height}
        className="block"
      />

      {roomId && (
        <div className="fixed top-20 left-1/2 transform -translate-x-1/2 z-10">
          <div className="bg-black/80 px-6 py-3 rounded-lg backdrop-blur-sm">
            <p className="text-white text-lg text-center mb-2">
              Room ID: <span className="font-mono font-bold text-yellow-400">{roomId}</span>
            </p>
            <button
              onClick={copyRoomId}
              className="w-full px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold rounded transition-all"
            >
              {showCopied ? '✓ Copied!' : '📋 Copy Room ID'}
            </button>
          </div>
        </div>
      )}

      <button
        onClick={leaveRoom}
        className="fixed top-4 right-4 px-6 py-3 bg-red-600 hover:bg-red-500 text-white font-bold rounded-lg transition-all z-10 shadow-lg"
        aria-label="Leave room"
      >
        ← Leave Room
      </button>
      {/* Player Count Indicator (example) */}
      {roomId && (
        <div className="fixed top-4 left-4 bg-black/80 px-4 py-2 rounded-lg backdrop-blur-sm z-10">
          <p className="text-white text-sm">
            🟢 <span className="font-semibold">Connected</span>
          </p>
        </div>
      )}
    </div>
  );
};