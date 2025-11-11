import { StyleSheet, Dimensions } from "react-native";

const { width } = Dimensions.get("window");

export default StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center", 
    padding: 16,
    backgroundColor: "#0f1724",
  },

  welcome: {
    color: "#fff",
    fontSize: 20,
    textAlign: "center",
    marginBottom: 20,
  },
  box: {
    width: width > 400 ? 400 : "90%", 
    backgroundColor: "#1e293b",
    borderRadius: 16,
    padding: 24,
    shadowColor: "#000",
    shadowOpacity: 0.25,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 8,
    elevation: 6,
  },
  title: {
    fontSize: 32,
    textAlign: "center",
    marginBottom: 24,
    color: "#fff",
    fontWeight: "700",
  },
    row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 12,
    marginVertical: 6,
    backgroundColor: "#1e293b",
    borderRadius: 12,
  },
    roomName: {
    color: "#fff",
    fontSize: 16,
  },
    playerName: {
    color: "#fff",
    fontSize: 16,
    paddingVertical: 4,
  },
  input: {
    borderWidth: 1,
    borderColor: "#334155",
    backgroundColor: "#0b1220",
    color: "#fff",
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 12,
    marginBottom: 16,
    fontSize: 16,
  },
    button: {
    marginTop: 10,
    alignSelf: "center",
    minWidth: 200,
    },
  
  registerButton: {
    backgroundColor: "#2563eb",
  },
});
