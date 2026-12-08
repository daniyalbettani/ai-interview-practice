import { Router } from "express";
import { startInterview } from "../controllers/interviewController";
import { protect } from "../middleware/authMiddleware";

const router = Router();

// Every interview route requires a valid JWT
router.use(protect);

router.post("/start", startInterview);

export default router;
