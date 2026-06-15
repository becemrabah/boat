const { initializeApp } = require("firebase/app");
const { getDatabase, ref, get } = require("firebase/database");

const firebaseConfig = {
  databaseURL: "https://YOUR_PROJECT.firebaseio.com"
};

const app = initializeApp(firebaseConfig);
const db = getDatabase(app);

module.exports = async (req, res) => {
  try {
    const snapshot = await get(ref(db, "boat01/command"));

    const value = snapshot.exists() ? snapshot.val() : "NONE";

    res.status(200).json({
      command: value
    });

  } catch (err) {
    res.status(500).json({
      error: err.message
    });
  }
};