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
import { rateLimiter } from "./middleware/rateLimiter";
const Port = process.env.PORT || 3000;
const app = express();
const CLIENT_URL = process.env.CLIENT_URL || "http://localhost:5173";

app.use(
  cors({
    origin: CLIENT_URL,
    credentials: true,
  }),
);
app.use(cookieParser())
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(rateLimiter)
app.use("/properties", propertyRoutes);
app.use("/auth", authRoutes);
app.use("/users",userRoutes)


app.use("/saved-properties", savedPropertyRoutes);
app.use(errorHandler)
app.listen(Port, () => {
  console.log(`Server is running on port ${Port}`);
});
