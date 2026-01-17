const { Router } = require("express");
const userRouter = require("./userRoutes");
const permissionRouter = require("./permissionRoutes");
const departmentRouter = require("./departmentRoutes");
const roleRouter = require("./roleRoutes");
const categoryRouter = require("./categoryRoutes");
const nfoHyperlinkRouter = require("./nfoHyperlink");
const adminRouter = require("./adminRoutes");
const verifyAdmin = require("../../middlewares/centralRbacVerifyAdmin");
const applicationRouter = require("./applicationRoutes");

const router = Router();

router.use("/users", verifyAdmin, userRouter);
router.use("/permissions", verifyAdmin, permissionRouter);
router.use("/depts", verifyAdmin, departmentRouter);
router.use("/roles", verifyAdmin, roleRouter);
router.use("/categories", verifyAdmin, categoryRouter);
router.use("/nfohyperlinks", verifyAdmin, nfoHyperlinkRouter);
router.use("/admin", verifyAdmin, adminRouter);
router.use("/application", verifyAdmin, applicationRouter);

module.exports = router;