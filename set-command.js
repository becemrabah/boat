import { initializeApp } from "firebase/app";
import { getDatabase, ref, set } from "firebase/database";

const firebaseConfig = {
  databaseURL: "https://YOUR_PROJECT.firebaseio.com"
};

const app = initializeApp(firebaseConfig);
const db = getDatabase(app);

export default async function handler(req, res) {

  const { cmd } = req.query;

  if (!cmd) {
    return res.status(400).send("Missing cmd");
  }

  await set(ref(db, "boat01/command"), cmd);

  res.status(200).send("OK: " + cmd);
}