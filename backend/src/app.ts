import express from "express";
import helmet from "helmet";

import { corsMiddleware } from "./config/cors.js";
import { API_PREFIX } from "./constants/app.js";
import { apiRateLimiter } from "./middleware/rate-limit.middleware.js";
import { errorMiddleware } from "./middleware/error.middleware.js";
import { notFoundMiddleware } from "./middleware/not-found.middleware.js";
import routes from "./routes/index.js";

const app = express();

/* -------------------- Security -------------------- */

app.use(helmet());

/* -------------------- CORS -------------------- */

app.use(corsMiddleware);

/* -------------------- Body Parsing -------------------- */

app.use(express.json({ limit: "1mb" }));

app.use(
  express.urlencoded({
    extended: true,
    limit: "1mb",
  })
);

/* -------------------- Rate Limiting -------------------- */

app.use(API_PREFIX, apiRateLimiter);

/* -------------------- API Routes -------------------- */

app.use(API_PREFIX, routes);

/* -------------------- 404 Handler -------------------- */

app.use(notFoundMiddleware);

/* -------------------- Global Error Handler -------------------- */

app.use(errorMiddleware);

export default app;