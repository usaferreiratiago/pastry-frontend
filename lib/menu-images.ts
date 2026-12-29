import type { ImageSource } from "expo-image";

import type { ImageKey } from "./domain";

export const menuImages: Record<ImageKey, ImageSource> = {
  beef: require("../assets/pastel-beef.jpg"),
  cheese: require("../assets/pastel-cheese.jpg"),
  chicken: require("../assets/pastel-chicken.jpg"),
  palm: require("../assets/pastel-palm.jpg"),
  banana: require("../assets/pastel-banana.jpg"),
  cane: require("../assets/cane-juice.jpg"),
};

export const stallImage: ImageSource = require("../assets/stall.jpg");
