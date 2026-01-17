const verifyUser = require('../middlewares/VerifyUser');
const { loginWithZoho, zohoCallback, verifySession, verifyGoogleUser, logout, loginWithGoogle, googleCallback } = require('../controllers/Auth');
const { verifyJWT } = require('../middlewares/verifyToken');

const router = require('express').Router();

router.get("/google", loginWithGoogle);
router.get("/google/callback", googleCallback);

// route to login with zoho 
router.get("/zoho", loginWithZoho);

// route to zoho callback 
router.get("/zoho/callback", zohoCallback);

// route to verify session 
router.get("/checkLoggedIn", verifySession);

// route to verify google user and store session 
router.post("/google/verify", verifyGoogleUser)

// route to logout user 
router.post("/logout", logout)

// // route to fetch service manager from zoho people
// router.get("/zoho/fetchServiceManager", verifyUser, fetchSMList);

// // route to fetch service manager from zoho people
// router.get("/zoho/fetchRelationshipManager", fetchRMList);

module.exports = router;