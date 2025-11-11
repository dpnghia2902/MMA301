import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";

export default function CountdownScreen() {
  const { seconds = "3", mode, roomId, username, userId } = useLocalSearchParams<{
    seconds?: string;
    mode?: string;
    roomId?: string;
    username?: string;
    userId?: string;
  }>();
  const router = useRouter();
  const [count, setCount] = useState<number>(Number(seconds) || 3);

  useEffect(() => {
    const t = setInterval(() => setCount(c => c - 1), 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    if (count <= 0) {
      if (mode === "offline") {
        router.replace(`/game?username=${username || ""}&userId=${userId || ""}`);
      } else {
        router.replace(
          `/GameScreenWeb?roomId=${roomId || ""}&username=${username || ""}&userId=${userId || ""}`
        );
      }
    }
  }, [count]);

  return (
    <View style={styles.container}>
      <Text style={styles.count}>{count > 0 ? count : 0}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#000", justifyContent: "center", alignItems: "center" },
  count: { fontSize: 96, color: "#ffcc00", fontWeight: "700" }
});
