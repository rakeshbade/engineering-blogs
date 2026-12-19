import { Router, type IRouter } from "express";
import healthRouter from "./health";
import readingListRouter from "./reading-list";

const router: IRouter = Router();

router.use(healthRouter);
router.use(readingListRouter);

export default router;
