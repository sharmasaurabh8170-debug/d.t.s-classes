
import app from "./app.js";
import { env } from "./config/env.js";
import { connectDatabase } from "./config/db.js";

try {
  await connectDatabase();
  app.listen(env.PORT, () => {
    console.log(`D.T.S Classes API running at http://localhost:${env.PORT}`);
  });
} catch (error) {
  console.error("Server startup failed:", error.message);
  process.exit(1);
}
