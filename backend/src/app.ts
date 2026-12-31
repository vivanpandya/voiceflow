import express from "express";
import { createRequire } from "node:module";
import { demoAccess } from "./middleware/demo-access.middleware.js";
import { corsMiddleware } from "./config/cors.js";
import { API_PREFIX } from "./constants/app.js";
import { apiRateLimiter } from "./middleware/rate-limit.middleware.js";
import { errorMiddleware } from "./middleware/error.middleware.js";
import { notFoundMiddleware } from "./middleware/not-found.middleware.js";
import routes from "./routes/index.js";
import { env } from "./config/env.js";
import { isVercelIngress } from "./usage/client.js";

const require = createRequire(import.meta.url);
const helmet: typeof import("helmet").default = require("helmet");

const app = express();
if (isVercelIngress(env)) app.set("trust proxy", 1);
app.use(helmet());
app.use(corsMiddleware);
app.use(API_PREFIX, apiRateLimiter, demoAccess);
app.use(express.json({ limit: "40kb" }));
app.use(express.urlencoded({ extended: false, limit: "40kb", parameterLimit: 16 }));
app.use(API_PREFIX, routes);
app.use(notFoundMiddleware);
app.use(errorMiddleware);

export default app;
