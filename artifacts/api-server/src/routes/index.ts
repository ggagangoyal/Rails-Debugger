import { Router, type IRouter } from "express";
import healthRouter from "./health";
import dealsRouter from "./deals";
import storesRouter from "./stores";
import categoriesRouter from "./categories";
import commentsRouter from "./comments";
import statsRouter from "./stats";
import cashbackRouter from "./cashback";
import alertsRouter from "./alerts";
import authRouter from "./auth";
import adminRouter from "./admin";
import myDealsRouter from "./my-deals";

const router: IRouter = Router();

router.use(authRouter);
router.use(healthRouter);
router.use(dealsRouter);
router.use(storesRouter);
router.use(categoriesRouter);
router.use(commentsRouter);
router.use(statsRouter);
router.use(cashbackRouter);
router.use(alertsRouter);
router.use(adminRouter);
router.use(myDealsRouter);

export default router;
