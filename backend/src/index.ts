import { configDotenv } from "dotenv";
configDotenv();

import express from "express";
import cors from "cors";

import propertyRoutes from "./routes/property.routes";

import authRoutes from "./routes/auth.routes";

import userRoutes from "./routes/user.routes"
import { errorHandler } from "./middleware/errorHandler.error";
import cookieParser from "cookie-parser"

const Port = process.env.PORT || 3000;
const app = express();
app.use(cors({allowedHeaders:"*",
      origin:"http://localhost:5173",
      credentials:false
}))
app.use(cookieParser())
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/properties", propertyRoutes);
app.use("/auth", authRoutes);
app.use("/user",userRoutes)
// app.use(errorHandler);
app.listen(Port, () => {
  console.log(`Server is running on port ${Port}`);
});
