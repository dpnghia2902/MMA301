import { StyleSheet, Dimensions } from "react-native";
const { width, height } = Dimensions.get("window");

export default StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: "#0f1724",
    justifyContent: "center",  
    alignItems: "center",      
  },
  title: {
    color: "#fff",
    fontSize: 24,
    marginBottom: 16,
    textAlign: "center",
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
    width: width > 400 ? 400 : "90%",
  },
  roomName: {
    color: "#fff",
    fontSize: 16,
  },
  playerRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: "#1e293b",
    borderRadius: 8,
    marginVertical: 4,
    width: width > 400 ? 400 : "90%",
  },
  playerStt: {
    color: "#fff",
    width: 30,
    fontSize: 16,
  },
  playerName: {
    color: "#fff",
    fontSize: 16,
    paddingLeft: 8,
  },
  button: {
    marginVertical: 8,
    minWidth: 150,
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
    marginVertical: 8,
  },
  goBackButton: {
    position: "absolute",
    bottom: 16,
    right: 16,
    minWidth: 100,
  },
});
