import { Router } from "express";
import {
  finishInterview,
  getInterviewById,
  getMyInterviews,
  startInterview,
  submitAnswer,
} from "../controllers/interviewController";
import { protect } from "../middleware/authMiddleware";

const router = Router();

// Every interview route requires a valid JWT
router.use(protect);

router.get("/", getMyInterviews);
router.get("/:id", getInterviewById);
router.post("/start", startInterview);
router.post("/:id/answer", submitAnswer);
router.post("/:id/finish", finishInterview);

export default router;
