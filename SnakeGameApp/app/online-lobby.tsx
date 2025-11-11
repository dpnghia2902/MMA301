import React, { useEffect, useState } from "react";
import { View, Text, FlatList, Alert } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import Button from "../components/Button";
import styles from "./online-style";
import { connectSocket, getSocket, disconnectSocket, leaveRoom } from "../services/socket";
import { getRooms, createRoom, joinRoom, startRoom } from "../services/api";

export default function OnlineLobbyScreen() {
  const { username, userId } = useLocalSearchParams<{ username?: string; userId?: string }>();
  const router = useRouter();

  const [rooms, setRooms] = useState<any[]>([]);
  const [currentRoom, setCurrentRoom] = useState<any>(null);

  useEffect(() => {
    if (!userId) {
      Alert.alert("Lỗi", "userId không hợp lệ");
      return;
    }

    const socket = connectSocket(userId);

    (async () => {
      try {
        const r = await getRooms();
        setRooms(r);
      } catch (e) {
        console.error("Failed load rooms", e);
      }
    })();

    socket.on("roomUpdate", (room: any) => {
      setRooms(prev => {
        const found = prev.find(r => r._id === room._id);
        if (found) return prev.map(r => (r._id === room._id ? room : r));
        return [room, ...prev];
      });
      if (currentRoom && currentRoom._id === room._id) setCurrentRoom(room);
    });

    socket.on("roomDeleted", (roomId: string) => {
      setRooms(prev => prev.filter(r => r._id !== roomId));
      if (currentRoom && currentRoom._id === roomId) setCurrentRoom(null);
    });

    socket.on("gameState", (state: any) => {
      const rid = state.roomId || currentRoom?._id;
      router.push(`/countdown?seconds=3&mode=online&roomId=${rid}&username=${username || ""}&userId=${userId}`);
    });

    return () => {
      socket.off("roomUpdate");
      socket.off("roomDeleted");
      socket.off("gameState");
    };
  }, [currentRoom, userId]);

  const handleCreateRoom = async () => {
    try {
      const room = await createRoom(username || "player", `Room-${Math.floor(Math.random()*1000)}`);
      setCurrentRoom(room);
      getSocket().emit("joinRoom", { roomId: room._id });
    } catch (e: any) {
      Alert.alert("Lỗi", e.response?.data?.error || "Tạo phòng thất bại");
    }
  };

  const handleJoinRoom = async (roomId: string) => {
    try {
      const room = await joinRoom(roomId, username || "player");
      setCurrentRoom(room);
      getSocket().emit("joinRoom", { roomId });
    } catch (e: any) {
      Alert.alert("Lỗi", e.response?.data?.error || "Không thể join phòng");
    }
  };

  const handleStartRoom = async () => {
    if (!currentRoom) return;
    try {
      await startRoom(currentRoom._id);
      getSocket().emit("startRoom", { roomId: currentRoom._id });
    } catch (e: any) {
      Alert.alert("Lỗi", e.response?.data?.error || "Không thể bắt đầu phòng");
    }
  };

  const handleLeaveRoom = () => {
    if (!currentRoom) return;
    leaveRoom(currentRoom._id);
    setCurrentRoom(null);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Online Lobby</Text>

      {!currentRoom ? (
        <>
          <Button title="Tạo phòng mới" onPress={handleCreateRoom} style={styles.button} />
          <FlatList
            data={rooms}
            keyExtractor={item => item._id}
            renderItem={({ item }) => (
              <View style={styles.row}>
                <Text style={styles.roomName}>{item.roomName} ({item.players?.length || 0}/{item.maxPlayers || 2})</Text>
                <Button title="Join" onPress={() => handleJoinRoom(item._id)} style={styles.button} />
              </View>
            )}
          />
        </>
      ) : (
        <View style={styles.box}>
          <Text style={styles.title}>Phòng: {currentRoom.roomName}</Text>
          <FlatList
            data={currentRoom.players || []}
            keyExtractor={(item:any) => item.userId}
            renderItem={({ item, index }: any) => (
              <View style={styles.playerRow}>
                <Text style={styles.playerStt}>{index + 1}.</Text>
                <Text style={styles.playerName}>{item.username}</Text>
              </View>
            )}
          />
          {currentRoom.status === "waiting" && <Button title="Bắt đầu" onPress={handleStartRoom} style={styles.button} />}
          <Button title="Leave Room" onPress={handleLeaveRoom} style={styles.button} />
        </View>
      )}

      {/* Go Back cố định dưới góc phải */}
      <Button
        title="Go Back"
        onPress={() => router.push(`/menu?username=${username || ""}&userId=${userId || ""}`)}
        style={styles.goBackButton}
      />
    </View>
  );
}
