import React, { useEffect, useState, useRef } from "react";
import { View, Text, Modal, TouchableOpacity, Platform } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { connectSocket, leaveRoom } from "../services/socket";
import styles, { CELL, MAP_SIZE, arrowStyles, escStyles } from "./gameStyle";

type Pos = { x: number; y: number };
type Snake = { id: string; positions: Pos[]; score?: number; username?: string; direction?: string; status?: string };

export default function GameScreenWeb() {
  const { roomId, username, userId } = useLocalSearchParams<{ roomId?: string; username?: string; userId?: string }>();
  const userIdRef = useRef(userId || "me");
  const socketRef = useRef<any>(null);
  const router = useRouter();

  const [snakes, setSnakes] = useState<Snake[]>([]);
  const [food, setFood] = useState<Pos>({ x: 5, y: 5 });
  const [gameOver, setGameOver] = useState(false);
  const [winner, setWinner] = useState<string | null>(null);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [menuVisible, setMenuVisible] = useState(false);

  useEffect(() => {
    if (!roomId || !userIdRef.current) return;
    const socket = connectSocket(userIdRef.current);
    socketRef.current = socket;

    socket.emit("joinRoom", { roomId, username });

    socket.on("roomUpdate", (room: any) => {
      if (room.players) {
        setSnakes(room.players.map((p: any) => ({
          id: p.userId,
          positions: p.positions || [{ x: 0, y: 0 }],
          username: p.username,
          score: p.score,
          direction: p.direction || "right",
          status: p.status
        })));
      }
    });

    socket.on("gameState", (state: any) => {
      if (state.snakes) setSnakes(state.snakes);
      if (state.food) setFood(state.food);

      if (state.status === "countdown") setCountdown(state.countdown);
      else setCountdown(null);

      if (state.winner) {
        setGameOver(true);
        setWinner(state.winner);
      }
    });

    socket.on("roomDeleted", () => {
      router.replace({
        pathname: "/menu",
        params: { userId: userIdRef.current, username }
      });
    });

    return () => {
      leaveRoom(roomId);
      socket.off("roomUpdate");
      socket.off("gameState");
      socket.off("roomDeleted");
    };
  }, [roomId]);

  const sendDirection = (dir: "up"|"down"|"left"|"right") => {
    if(socketRef.current && roomId) {
      socketRef.current.emit("setDirection", { roomId, direction: dir });
      setSnakes(prev => prev.map(s => s.id === userIdRef.current ? { ...s, direction: dir } : s));
    }
  };

  const handleContinue = () => setMenuVisible(false);
  const handleBackMenu = () => {
    setMenuVisible(false);
    router.replace({
      pathname: "/menu",
      params: { userId: userIdRef.current, username }
    });
  };

  // Keyboard support for web
  useEffect(() => {
    if (Platform.OS === "web") {
      const handleKey = (e: KeyboardEvent) => {
        switch(e.key){
          case "ArrowUp": sendDirection("up"); break;
          case "ArrowDown": sendDirection("down"); break;
          case "ArrowLeft": sendDirection("left"); break;
          case "ArrowRight": sendDirection("right"); break;
          case "Escape": setMenuVisible(prev => !prev); break;
        }
      };
      window.addEventListener("keydown", handleKey);
      return () => window.removeEventListener("keydown", handleKey);
    }
  }, []);

  return (
    <View style={styles.container}>
      {/* ESC button for mobile */}
      {Platform.OS !== "web" && (
        <TouchableOpacity style={escStyles.btn} onPress={() => setMenuVisible(true)}>
          <Text style={escStyles.text}>ESC</Text>
        </TouchableOpacity>
      )}

      <Text style={styles.header}>Online Multiplayer Snake</Text>
      {countdown !== null && <Text style={styles.countdown}>Game starts in: {countdown}</Text>}

      <View style={[styles.map, { width: MAP_SIZE * CELL, height: MAP_SIZE * CELL }]}>
        {snakes.map(s =>
          s.positions.map((p, idx) => {
            const isHead = idx === 0;
            const isDead = s.status === "dead";
            return (
              <View
                key={`${s.id}-${idx}`}
                style={{
                  position: "absolute",
                  width: CELL,
                  height: CELL,
                  left: p.x * CELL,
                  top: p.y * CELL,
                  backgroundColor: isDead ? "#555" : s.id === userIdRef.current ? "#0f0" : "rgba(0, 60, 170, 1)",
                  borderRadius: CELL / 2
                }}
              >
                {isHead && !isDead && (
                  <View
                    style={{
                      width: CELL / 2,
                      height: CELL / 2,
                      borderRadius: CELL / 4,
                      backgroundColor: "#fff",
                      position: "absolute",
                      top: CELL / 4,
                      left: CELL / 4
                    }}
                  />
                )}
              </View>
            );
          })
        )}
        <View
          style={{
            position: "absolute",
            width: CELL,
            height: CELL,
            left: food.x * CELL,
            top: food.y * CELL,
            borderRadius: CELL / 2,
            backgroundColor: "red",
            borderWidth: 1,
            borderColor: "#fff"
          }}
        />
      </View>

      <View>
        {snakes.map(s => (
          <Text key={s.id} style={styles.score}>{s.username || s.id} - score: {s.score || s.positions.length}</Text>
        ))}
      </View>

      {/* Arrow Buttons (mobile only) */}
      {Platform.OS !== "web" && (
        <View style={arrowStyles.container}>
          <View style={arrowStyles.row}>
            <TouchableOpacity style={arrowStyles.btn} onPress={() => sendDirection("up")}>
              <Text style={arrowStyles.text}>↑</Text>
            </TouchableOpacity>
          </View>
          <View style={arrowStyles.row}>
            <TouchableOpacity style={arrowStyles.btn} onPress={() => sendDirection("left")}>
              <Text style={arrowStyles.text}>←</Text>
            </TouchableOpacity>
            <TouchableOpacity style={arrowStyles.btn} onPress={() => sendDirection("down")}>
              <Text style={arrowStyles.text}>↓</Text>
            </TouchableOpacity>
            <TouchableOpacity style={arrowStyles.btn} onPress={() => sendDirection("right")}>
              <Text style={arrowStyles.text}>→</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Game Over Modal */}
      {gameOver && winner && (
        <Modal transparent visible>
          <View style={styles.modalBackground}>
            <View style={styles.modalBox}>
              <Text style={{ color: "#fff", fontSize: 18, marginBottom: 12 }}>
                {winner === userIdRef.current ? "Bạn thắng!" : "Bạn thua!"}
              </Text>
              <Text style={{ color: "#fff", marginBottom: 20 }}>
                Điểm: {snakes.find(s => s.id === winner)?.score || 0}
              </Text>
              <TouchableOpacity style={styles.btn} onPress={handleBackMenu}>
                <Text style={styles.btnText}>Về Menu</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      )}

      {/* ESC Menu Modal */}
      <Modal transparent visible={menuVisible}>
        <View style={styles.modalBackground}>
          <View style={styles.modalBox}>
            <Text style={{ color: "#fff", fontSize: 18, marginBottom: 20 }}>Menu tạm dừng</Text>
            <TouchableOpacity style={styles.btn} onPress={handleContinue}>
              <Text style={styles.btnText}>Tiếp tục</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.btn, styles.btnRed]} onPress={handleBackMenu}>
              <Text style={styles.btnText}>Về Menu</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}
