import { Router, type IRouter } from "express";
import healthRouter from "./health";
import dealsRouter from "./deals";
import storesRouter from "./stores";
import categoriesRouter from "./categories";
import commentsRouter from "./comments";
import statsRouter from "./stats";

const router: IRouter = Router();

router.use(healthRouter);
router.use(dealsRouter);
router.use(storesRouter);
router.use(categoriesRouter);
router.use(commentsRouter);
router.use(statsRouter);

export default router;
