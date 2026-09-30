import { Router } from "express";

import { getVoicesController } from "../controllers/voices.controller.js";
import { asyncHandler } from "../utils/async-handler.js";

const router = Router();

router.get(
  "/",
  asyncHandler(getVoicesController)
);

export default router;