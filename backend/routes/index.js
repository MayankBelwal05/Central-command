const { Router } = require("express");
const router = Router();
const rbacRoutes = require('./centralRbacRoutes');


router.use('/rbac', rbacRoutes);


module.exports = router;