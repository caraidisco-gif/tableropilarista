import { Router, type IRouter } from "express";
import healthRouter from "./health";
import eventsRouter from "./events";
import announcementsRouter from "./announcements";

const router: IRouter = Router();

router.use(healthRouter);
router.use(eventsRouter);
router.use(announcementsRouter);

export default router;
