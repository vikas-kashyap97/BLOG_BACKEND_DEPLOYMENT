import mongoose from "mongoose";

const STATES = ["disconnected", "connected", "connecting", "disconnecting"];
export const dbStateName = (state) => STATES[state] || "unknown";

// Optional: milliseconds between reconnect attempts after a failed initial connect.
const RETRY_DELAY_MS = Number(process.env.DB_RETRY_DELAY_MS) || 15000;

let listenersAttached = false;

const attachListeners = () => {
  if (listenersAttached) return;
  listenersAttached = true;
  mongoose.connection.on("disconnected", () => {
    console.warn("MongoDB disconnected.");
  });
  mongoose.connection.on("reconnected", () => {
    console.log("MongoDB reconnected.");
  });
  mongoose.connection.on("error", (err) => {
    console.error(`MongoDB connection error: ${err.message}`);
  });
};

export const dbConnection = () => {
  if (!process.env.MONGO_URL) {
    console.error(
      "MONGO_URL is not set. The API will answer 503 until it is configured."
    );
    return;
  }
  attachListeners();
  mongoose
    .connect(process.env.MONGO_URL, {
      dbName: "BLOGGING_APP",
      serverSelectionTimeoutMS: 10000,
    })
    .then(() => {
      console.log("Connected to database!");
    })
    .catch((err) => {
      console.error(
        `Some error occurred while connecting to the database: ${err.name}: ${err.message}`
      );
      console.error(
        "Check that the Atlas cluster is running (not paused), that Network Access allows this server (e.g. 0.0.0.0/0 for Render), and that MONGO_URL (user, password, host) is correct."
      );
      console.error(`Retrying database connection in ${RETRY_DELAY_MS / 1000}s...`);
      setTimeout(dbConnection, RETRY_DELAY_MS);
    });
};
