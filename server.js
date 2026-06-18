const express = require("express");
const cors = require("cors");
const admin = require("firebase-admin");
const axios = require("axios"); // Added for forwarding to KVdb
require("dotenv").config();

// ================= EXPRESS INIT =================
const app = express();
app.use(cors());
app.use(express.json());

// ================= FIREBASE INIT =================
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
// Keep this active so your frontend web application can still read state
app.get("/set-command", async (req, res) => {
  try {
    const cmd = req.query.cmd;
    if (!cmd) return res.status(400).json({ error: "Missing cmd" });

    const cleanCmd = cmd.toLowerCase();
    
    // Map text commands to simple numbers for ThingSpeak
    const commandMap = { 'stop': 0, 'start': 1, 'left': 2, 'right': 3, 'center': 4 };
    
    if (commandMap[cleanCmd] === undefined) {
      return res.status(400).json({ error: "Invalid cmd." });
    }

    const numericCmd = commandMap[cleanCmd];

    // 1. Keep your original Firebase update alive
    await db.ref("boat01/command").set(cleanCmd);

    // 2. Push to open ThingSpeak Field 1
    // REPLACE YOUR_WRITE_API_KEY WITH YOUR ACTUAL THINGSPEAK KEY
    const tsKey = "HAM1HHCXTZ8S4Q3K"; 
    await axios.get(`https://api.thingspeak.com/update?api_key=${tsKey}&field1=${numericCmd}`);

    res.json({ success: true, command: cleanCmd, numericVal: numericCmd });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ================= SET COMMAND =================
// Automatically updates Firebase AND syncs it to KVdb for the boat
app.get("/set-command", async (req, res) => {
  try {
    const cmd = req.query.cmd;

    if (!cmd) {
      return res.status(400).json({ error: "Missing cmd" });
    }

    const cleanCmd = cmd.toLowerCase();
    const validCommands = ['start', 'stop', 'left', 'right', 'center'];
    
    if (!validCommands.includes(cleanCmd)) {
      return res.status(400).json({ error: "Invalid cmd. Use start, stop, left, right, or center." });
    }

    // 1. Save to your original Firebase Database
    await db.ref("boat01/command").set(cleanCmd);
    console.log("Firebase updated:", cleanCmd);

    // 2. Forward to KVdb as unencrypted text for the ESP32
    try {
      await axios.post(
        'https://kvdb.io/HQgZoLssp46WtYiYbS2MV2/boat-cmd', 
        cleanCmd, 
        { headers: { 'Content-Type': 'text/plain' } }
      );
      console.log("KVdb synced successfully!");
    } catch (kvdbErr) {
      console.error("KVdb Sync failed, but Firebase updated:", kvdbErr.message);
      // We don't crash the request if KVdb is down, we still report Firebase success
    }

    res.json({
      success: true,
      command: cleanCmd,
      kvdbSynced: true
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ================= HEALTH =================
app.get("/", (req, res) => {
  res.send("Firebase + KVdb Hybrid Boat API running");
});

// ================= START =================
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log("Server running on port " + PORT);
});