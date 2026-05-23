import { Router } from "express";
import adminRouter from "./admin.js";
import authRouter from "./auth.js";
import healthRouter from "./health.js";
import lessonsRouter from "./lessons.js";
import quizzesRouter from "./quizzes.js";
import topicsRouter from "./topics.js";

const router = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(topicsRouter);
router.use(lessonsRouter);
router.use(quizzesRouter);
router.use(adminRouter);

export default router;
