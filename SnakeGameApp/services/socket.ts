import { io, Socket } from "socket.io-client";

let socket: Socket | null = null;
const URL = "http://192.168.1.105:3000";

// Kết nối socket với userId (MongoDB _id)
export const connectSocket = (userId: string) => {
  if (!userId) throw new Error("userId required to connect socket");

  if (socket) return socket;

  socket = io(URL, {
    query: { userId },
    autoConnect: true,
    transports: ["websocket"],
  });

  socket.on("connect", () => console.log("Socket connected:", socket?.id));
  socket.on("disconnect", () => console.log("Socket disconnected"));

  // room update realtime
  socket.on("roomUpdate", (room: any) => console.log("socket roomUpdate:", room));
  socket.on("roomDeleted", (roomId: string) => console.log("socket roomDeleted:", roomId));
  socket.on("gameState", (state: any) => console.log("socket gameState:", state));

  return socket;
};

// Join room
export const joinRoomSocket = (roomId: string) => {
  if (!socket) throw new Error("Socket chưa kết nối");
  socket.emit("joinRoom", { roomId });
};

// Leave room
export const leaveRoom = (roomId: string) => {
  if (!socket) throw new Error("Socket chưa kết nối");
  socket.emit("leaveRoom", { roomId });
};

// Set direction (up, down, left, right)
export const setDirection = (roomId: string, direction: "up" | "down" | "left" | "right") => {
  if (!socket) throw new Error("Socket chưa kết nối");
  socket.emit("setDirection", { roomId, direction });
};

// Ngắt socket khi component unmount hoặc quay về menu
export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};

// Lấy socket hiện tại
export const getSocket = () => {
  if (!socket) throw new Error("Socket chưa kết nối");
  return socket;
};
