import React, { useEffect, useState } from "react";
import { View, Text, Modal, TouchableOpacity, StyleSheet } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import styles, { MAP_SIZE, CELL } from "./gameStyle";

type Pos = { x: number; y: number };
type Snake = { positions: Pos[]; score: number };

const BASE_INTERVAL = 180;

export default function GameScreenOffline() {
  const router = useRouter();
  const { username, userId } = useLocalSearchParams<{ username?: string; userId?: string }>();

  const [snake, setSnake] = useState<Snake>({ positions: [{ x: 5, y: 5 }], score: 1 });
  const [food, setFood] = useState<Pos>({ x: 7, y: 7 });
  const [direction, setDirection] = useState<"up"|"down"|"left"|"right">("right");
  const [speedMultiplier, setSpeedMultiplier] = useState(1);
  const [gameOver, setGameOver] = useState(false);
  const [paused, setPaused] = useState(false);

  const isOpposite = (dir1: typeof direction, dir2: typeof direction) => {
    return (dir1==="up" && dir2==="down") || (dir1==="down" && dir2==="up") ||
           (dir1==="left" && dir2==="right") || (dir1==="right" && dir2==="left");
  };

  // Move snake
  useEffect(() => {
    if(gameOver || paused) return;
    const t = setInterval(() => {
      setSnake(prev => {
        const head = prev.positions[0];
        let newHead = head;
        switch(direction){
          case "up": newHead = { x: head.x, y: (head.y-1+MAP_SIZE)%MAP_SIZE }; break;
          case "down": newHead = { x: head.x, y: (head.y+1)%MAP_SIZE }; break;
          case "left": newHead = { x: (head.x-1+MAP_SIZE)%MAP_SIZE, y: head.y }; break;
          case "right": newHead = { x: (head.x+1)%MAP_SIZE, y: head.y }; break;
        }

        let newPositions = [newHead, ...prev.positions.slice(0,-1)];
        if(newHead.x===food.x && newHead.y===food.y){
          newPositions = [newHead, ...prev.positions];
          setFood({ x: Math.floor(Math.random()*MAP_SIZE), y: Math.floor(Math.random()*MAP_SIZE) });
        }

        const [h, ...body] = newPositions;
        if(body.some(p=>p.x===h.x && p.y===h.y)){
          setGameOver(true);
          clearInterval(t);
          router.replace(`/menu?username=${encodeURIComponent(username || "")}&userId=${encodeURIComponent(userId || "")}`);
        }

        return { positions: newPositions, score: newPositions.length };
      });
    }, BASE_INTERVAL / speedMultiplier);

    return () => clearInterval(t);
  }, [direction, food, gameOver, paused, speedMultiplier, username, userId]);

  const handleResume = () => setPaused(false);
  const handleExit = () =>
    router.replace(`/menu?username=${encodeURIComponent(username || "")}&userId=${encodeURIComponent(userId || "")}`);

  const handleArrow = (dir: "up"|"down"|"left"|"right") => {
    if(!isOpposite(direction, dir)) setDirection(dir);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Offline Snake</Text>
      <View style={[styles.map, { width: MAP_SIZE*CELL, height: MAP_SIZE*CELL }]}>
        {snake.positions.map((p, i)=>(<View key={i} style={[styles.cell, { left:p.x*CELL, top:p.y*CELL, backgroundColor:"green" }]} />))}
        <View style={[styles.cell, { left: food.x*CELL, top: food.y*CELL, backgroundColor:"red" }]} />
      </View>
      <Text style={{color:"#fff", marginTop:10}}>Score: {snake.score}</Text>
      {gameOver && <Text style={{color:"red", fontSize:20}}>Game Over</Text>}

      {/* Arrow Buttons */}
      <View style={arrowStyles.container}>
        <View style={arrowStyles.row}>
          <TouchableOpacity style={arrowStyles.btn} onPress={() => handleArrow("up")}>
            <Text style={arrowStyles.text}>↑</Text>
          </TouchableOpacity>
        </View>
        <View style={[arrowStyles.row, { justifyContent: "space-between" }]}>
          <TouchableOpacity style={arrowStyles.btn} onPress={() => handleArrow("left")}>
            <Text style={arrowStyles.text}>←</Text>
          </TouchableOpacity>
          <TouchableOpacity style={arrowStyles.btn} onPress={() => handleArrow("down")}>
            <Text style={arrowStyles.text}>↓</Text>
          </TouchableOpacity>
          <TouchableOpacity style={arrowStyles.btn} onPress={() => handleArrow("right")}>
            <Text style={arrowStyles.text}>→</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Pause Modal */}
      <Modal visible={paused} transparent animationType="fade">
        <View style={styles.modalBackground}>
          <View style={styles.modalBox}>
            <Text style={{color:"#fff", fontSize:18, marginBottom:20}}>Trò chơi tạm dừng</Text>
            <TouchableOpacity style={styles.btn} onPress={handleResume}>
              <Text style={styles.btnText}>Tiếp tục</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.btn, styles.btnRed]} onPress={handleExit}>
              <Text style={styles.btnText}>Quay lại Menu</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const arrowStyles = StyleSheet.create({
  container: {
    position: "absolute",
    bottom: 100, 
    width: "100%",
    alignItems: "center"
  },
  row: { 
    flexDirection: "row", 
    justifyContent: "center", 
    marginBottom: 15
  },
  btn: {
    backgroundColor: "#333",
    paddingVertical: 25,
    paddingHorizontal: 30,
    borderRadius: 12, 
    margin: 8,
    justifyContent: "center",
    alignItems: "center"
  },
  text: { 
    color: "#fff", 
    fontSize: 28, 
    fontWeight: "bold" 
  }
});