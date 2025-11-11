import { StyleSheet, Dimensions } from "react-native";

export const MAP_SIZE = 20;
export const CELL = Math.floor((Math.min(Dimensions.get("window").width, Dimensions.get("window").height) - 40) / MAP_SIZE);

export default StyleSheet.create({
  container: {
    flex: 1,
    padding: 12,
    alignItems: "center",
    backgroundColor: "#061025",
    marginTop: 30,
  },
  header: {
    color: "#fff",
    marginBottom: 8,
    fontSize: 22,
    fontWeight: "bold",
  },
  countdown: {    
    color: "#ff0",
    fontSize: 24,
    marginBottom: 10,
    fontWeight: "bold",
  },
  map: {
    backgroundColor: "#071026",
    position: "relative",
    borderWidth: 2,
    borderColor: "#123",
    borderRadius: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.5,
    shadowRadius: 4,
  },
  cell: {
    position: "absolute",
    width: Math.max(8, CELL),
    height: Math.max(8, CELL),
    borderRadius: Math.max(8, CELL)/2,
  },
  headCell: {
    backgroundColor: "#0f0",
    borderRadius: Math.max(8, CELL)/2,
    borderWidth: 1,
    borderColor: "#fff",
  },
  bodyCell: {
    backgroundColor: "#0a5",
    borderRadius: Math.max(8, CELL)/2,
  },
  foodCell: {
    backgroundColor: "#f00",
    borderRadius: Math.max(8, CELL)/2,
    borderWidth: 1,
    borderColor: "#fff",
  },
  score: {
    color: "#fff",
    fontSize: 16,
    marginTop: 10,
  },
  infoText: {
    color: "#aaa",
    marginTop: 10,
  },
  modalBackground: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.7)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalBox: {
    width: 270,
    padding: 22,
    backgroundColor: "#122",
    borderRadius: 12,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.6,
    shadowRadius: 5,
  },
  btn: {
    width: "100%",
    padding: 12,
    marginBottom: 12,
    backgroundColor: "#0a5",
    borderRadius: 8,
    alignItems: "center",
  },
  btnRed: {
    backgroundColor: "#b00",
  },
  btnText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 16,
  },

  /* Nút ESC mobile */
  escBtn: {
    position: "absolute",
    top: 10,
    left: 10,
    backgroundColor: "#333",
    paddingVertical: 8,
    paddingHorizontal: 15,
    borderRadius: 8,
    zIndex: 999,
  },
  escText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },

  /* Arrow buttons mobile */
  arrowContainer: {
    position: "absolute",
    bottom: 50,
    width: "100%",
    alignItems: "center",
  },
  arrowRow: { 
    flexDirection: "row", 
    justifyContent: "center", 
    marginBottom: 15,
  },
  arrowBtn: {
    backgroundColor: "#333",
    paddingVertical: 25,
    paddingHorizontal: 30,
    borderRadius: 12, 
    margin: 8,
    justifyContent: "center",
    alignItems: "center",
  },
  arrowText: { 
    color: "#fff", 
    fontSize: 28, 
    fontWeight: "bold",
  },
});


export const arrowStyles = StyleSheet.create({
  container: {
    position: "absolute",
    bottom: 50,
    width: "100%",
    alignItems: "center",
  },
  row: { 
    flexDirection: "row", 
    justifyContent: "center", 
    marginBottom: 15,
  },
  btn: {
    backgroundColor: "#333",
    paddingVertical: 25,
    paddingHorizontal: 30,
    borderRadius: 12, 
    margin: 8,
    justifyContent: "center",
    alignItems: "center",
  },
  text: { 
    color: "#fff", 
    fontSize: 28, 
    fontWeight: "bold",
  },
});

export const escStyles = StyleSheet.create({
  btn: {
    position: "absolute",
    top: 10,
    left: 10,
    backgroundColor: "#333",
    paddingVertical: 8,
    paddingHorizontal: 15,
    borderRadius: 8,
    zIndex: 999,
  },
  text: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
});