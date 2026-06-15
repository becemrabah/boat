const { initializeApp } = require("firebase/app");
const { getDatabase, ref, set } = require("firebase/database");

const firebaseConfig = {
  databaseURL: "https://YOUR_PROJECT.firebaseio.com"
};

const app = initializeApp(firebaseConfig);
const db = getDatabase(app);

module.exports = async (req, res) => {
  try {
    const cmd = req.query.cmd;

    if (!cmd) {
      return res.status(400).json({
        error: "Missing cmd parameter"
      });
    }

    await set(ref(db, "boat01/command"), cmd);

    res.status(200).json({
      success: true,
      command: cmd
    });

  } catch (err) {
    res.status(500).json({
      error: err.message
    });
  }
};