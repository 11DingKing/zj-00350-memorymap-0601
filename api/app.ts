import express, {
  type Request,
  type Response,
  type NextFunction,
} from "express";
import cors from "cors";
import path from "path";
import dotenv from "dotenv";
import { fileURLToPath } from "url";
import { initDatabase } from "./db/init.js";
import { seedDatabase } from "./db/seed.js";
import customerRoutes from "./routes/customers.js";
import photoshootRoutes from "./routes/photoshoots.js";
import followupRoutes from "./routes/followups.js";
import followupTaskRoutes from "./routes/followupTasks.js";
import statisticsRoutes from "./routes/statistics.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config();

initDatabase();
seedDatabase();

const app: express.Application = express();

app.use(cors());
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

app.use("/api/customers", customerRoutes);
app.use("/api/photoshoots", photoshootRoutes);
app.use("/api/followups", followupRoutes);
app.use("/api/followup-tasks", followupTaskRoutes);
app.use("/api/statistics", statisticsRoutes);

app.use(
  "/api/health",
  (req: Request, res: Response, next: NextFunction): void => {
    res.status(200).json({
      success: true,
      message: "ok",
    });
  },
);

app.use((error: Error, req: Request, res: Response, next: NextFunction) => {
  console.error(error);
  res.status(500).json({
    success: false,
    error: error.message || "Server internal error",
  });
});

app.use((req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    error: "API not found",
  });
});

export default app;
