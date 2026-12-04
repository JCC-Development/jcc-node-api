import app from "./app";
import { config } from "./config/config";
import { connectDB, prisma } from "./database/prisma";

const startServer = async (): Promise<void> => {
  await connectDB();
  const server = app.listen(config.port, () => {
    console.log(
      `Tasks API listening on port ${config.port} (${config.nodeEnv})`,
    );
  });

  const shutdown = (): void => {
    server.close(() => {
      void prisma
        .$disconnect()
        .then(() => process.exit(0))
        .catch((error: unknown) => {
          console.error("Failed to disconnect Prisma cleanly", error);
          process.exit(1);
        });
    });
  };

  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
};

void startServer().catch((error: unknown) => {
  console.error("Failed to start Tasks API", error);
  process.exitCode = 1;
});
