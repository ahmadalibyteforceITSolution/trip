import { app } from "./app";
import { env } from "./config/env";

const server = app.listen(env.port, () => {
  console.log(`TripJodo Backend API running on http://localhost:${env.port}`);
  console.log(`CORS allowed origin: ${env.frontendUrl}`);
});

function shutdown() {
  server.close(() => {
    process.exit(0);
  });
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
