import { configDotenv } from "dotenv";
configDotenv();

import express from "express";
import cors from "cors";

import propertyRoutes from "./routes/property.routes";

import authRoutes from "./routes/auth.routes";

import userRoutes from "./routes/user.routes"
import { errorHandler } from "./middleware/errorHandler.error";
import cookieParser from "cookie-parser"
import savedPropertyRoutes from "./routes/saved-property.routes";
import notificationRoutes from "./routes/notification.routes";
import searchPreferenceRoutes from "./routes/search-preference.routes";
import notificationPreferenceRoutes from "./routes/notification-preference.routes";
import propertyShareRoutes from "./routes/property-share.routes";
import {
  startNotificationRecoveryWorker,
  stopNotificationRecoveryWorker,
} from "./services/notification-recovery.service";
import roommateRoutes from "./routes/roommate.routes";
import prisma from "./config/db";
const Port = process.env.PORT || 3000;
const app = express();
const CLIENT_URL = "http://localhost:5173";

app.use(
  cors({
    origin: CLIENT_URL,
    credentials: true,
  }),
);
app.use(cookieParser())
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/properties", propertyRoutes);
app.use("/share", propertyShareRoutes);
app.use("/auth", authRoutes);
app.use("/users",userRoutes)
app.use("/api/notifications/preferences",notificationPreferenceRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/search-preferences", searchPreferenceRoutes);
app.use("/api/roommates", roommateRoutes);
app.use("/saved-properties", savedPropertyRoutes);

app.use(errorHandler)
const server = app.listen(Port, () => {
  console.log(`Server is running on port ${Port}`);

  startNotificationRecoveryWorker();
});

const shutdown = async (signal: string): Promise<void> => {
  console.log(`${signal} received. Shutting down...`);

  stopNotificationRecoveryWorker();

  server.close(async () => {
    try {
      await prisma.$disconnect();
      console.log("Database connection closed.");
      process.exit(0);
    } catch (error) {
      console.error("Error during shutdown:", error);
      process.exit(1);
    }
  });
};

process.on("SIGTERM", () => {
  void shutdown("SIGTERM");
});

process.on("SIGINT", () => {
  void shutdown("SIGINT");
});
