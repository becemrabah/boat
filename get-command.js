import { initializeApp } from "firebase/app";
import { getDatabase, ref, get } from "firebase/database";

const firebaseConfig = {
  databaseURL: "https://YOUR_PROJECT.firebaseio.com"
};

const app = initializeApp(firebaseConfig);
const db = getDatabase(app);

export default async function handler(req, res) {

  const snapshot = await get(ref(db, "boat01/command"));

  const value = snapshot.exists() ? snapshot.val() : "NONE";

  res.status(200).json({ command: value });
}