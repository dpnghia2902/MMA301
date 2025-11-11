import axios from "axios";
export const API_BASE = "http://192.168.1.105:3000";

export type User = { _id: string; username: string };

// Lấy danh sách users (nếu cần)
export const getUsers = async () => {
  try { const r = await axios.get(`${API_BASE}/users`); return r.data; }
  catch (e) { console.error("getUsers error", e); return []; }
};

// Tạo phòng -> POST /games/create-room
export const createRoom = async (username: string, roomName?: string) => {
  try {
    const r = await axios.post(`${API_BASE}/games/create-room`, { roomName, username });
    return r.data;
  } catch (e) {
    console.error("createRoom error", e);
    throw e;
  }
};

// Lấy rooms -> GET /games/rooms
export const getRooms = async () => {
  try {
    const r = await axios.get(`${API_BASE}/games/rooms`);
    return r.data;
  } catch (e) {
    console.error("getRooms error", e);
    return [];
  }
};

// Join phòng -> POST /games/join-room/:roomId
export const joinRoom = async (roomId: string, username: string) => {
  try {
    const r = await axios.post(`${API_BASE}/games/join-room/${roomId}`, { username });
    return r.data;
  } catch (e) {
    console.error("joinRoom error", e);
    throw e;
  }
};

// Start phòng -> POST /games/start-room/:roomId
export const startRoom = async (roomId: string) => {
  try {
    const r = await axios.post(`${API_BASE}/games/start-room/${roomId}`);
    return r.data;
  } catch (e) {
    console.error("startRoom error", e);
    throw e;
  }
};
