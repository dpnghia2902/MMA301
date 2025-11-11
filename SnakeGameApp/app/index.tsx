import React, { useState } from "react";
import { View, Text, TextInput, KeyboardAvoidingView, Platform, Alert } from "react-native";
import { useRouter } from "expo-router";
import axios from "axios";
import Button from "../components/Button";
import styles from "./style";

const API_URL = "http://192.168.1.105:3000/users";

export default function LoginScreen() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const router = useRouter();

  const handleLogin = async () => {
    if (!username || !password) return;
    try {
      const res = await axios.post(`${API_URL}/login`, { username, password });
      const user = res.data.user;
      if (!user) return Alert.alert("Lỗi", "Server trả về user không hợp lệ");
      Alert.alert("Thành công", `Chào ${user.username}`);
      router.push(`/menu?username=${encodeURIComponent(user.username)}&userId=${encodeURIComponent(user._id)}`);
    } catch (err: any) {
      Alert.alert("Lỗi", err.response?.data?.error || err.message);
    }
  };

  const handleRegister = async () => {
    if (!username || !password) return;
    try {
      const res = await axios.post(`${API_URL}/register`, { username, password });
      const user = res.data.user;
      Alert.alert("Đăng ký thành công", `Bạn đã tạo tài khoản ${user.username}`);
      router.push(`/menu?username=${encodeURIComponent(user.username)}&userId=${encodeURIComponent(user._id)}`);
    } catch (err: any) {
      Alert.alert("Lỗi", err.response?.data?.error || err.message);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.select({ ios: "padding", android: undefined })}>
      <View style={styles.box}>
        <Text style={styles.title}>Snake Game</Text>
        <TextInput
          placeholder="Username"
          value={username}
          onChangeText={setUsername}
          style={styles.input}
          autoCapitalize="none"
          placeholderTextColor="#94a3b8"
        />
        <TextInput
          placeholder="Password"
          value={password}
          onChangeText={setPassword}
          style={styles.input}
          secureTextEntry
          placeholderTextColor="#94a3b8"
        />
        <Button title="Login" onPress={handleLogin} style={styles.button} />
        <Button title="Register" onPress={handleRegister} style={[styles.button, styles.registerButton]} />
      </View>
    </KeyboardAvoidingView>
  );
}
