import React from "react";
import { View, Text } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import Button from "../components/Button";
import styles from "./style";

export default function MenuScreen() {
  const { username, userId } = useLocalSearchParams<{ username?: string; userId?: string }>();
  const router = useRouter();

  const encoded = (v?: string) => encodeURIComponent(v || "");

  return (
    <View style={styles.container}>
      <Text style={styles.welcome}>Xin chào, {username || "player"}</Text>
      <Button
        title="Chơi Offline"
        onPress={() => router.push(`/game?username=${encoded(username)}&userId=${encoded(userId)}`)}
        style={styles.button}
      />
      <Button
        title="Chơi Online"
        onPress={() =>
          router.push(`/online-lobby?username=${encoded(username)}&userId=${encoded(userId)}`)
        }
        style={styles.button}
      />
    </View>
  );
}
