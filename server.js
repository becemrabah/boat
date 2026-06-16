const express = require("express");
const cors = require("cors");
const admin = require("firebase-admin");
require("dotenv").config();

// ================= EXPRESS INIT =================
const app = express();
app.use(cors());
app.use(express.json());

// ================= FIREBASE INIT =================
const serviceAccount = require("./serviceAccountKey.json");

// IMPORTANT: safe initialization
admin.initializeApp({
  credential: admin.credential.cert({
    projectId: process.env.FIREBASE_PROJECT_ID,
    clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
    privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n')
  }),
  databaseURL: process.env.FIREBASE_DB_URL
});

const db = admin.database();
// ================= GET COMMAND =================
app.get("/get-command", async (req, res) => {
  try {
    const ref = db.ref("boat01/command");
    const snapshot = await ref.once("value");

    const command = snapshot.val() || "NONE";

    res.json({
      command: command
    });

  } catch (err) {
    res.status(500).json({
      error: err.message
    });
  }
});

// ================= SET COMMAND =================
app.get("/set-command", async (req, res) => {
  try {
    const cmd = req.query.cmd;

    if (!cmd) {
      return res.status(400).json({
        error: "Missing cmd"
      });
    }

    await db.ref("boat01/command").set(cmd);

    console.log("NEW COMMAND:", cmd);

    res.json({
      success: true,
      command: cmd
    });

  } catch (err) {
    res.status(500).json({
      error: err.message
    });
  }
});

// ================= HEALTH =================
app.get("/", (req, res) => {
  res.send("Firebase Boat API running");
});

// ================= START =================
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log("Server running on port " + PORT);
});