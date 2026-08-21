const express = require("express");
const router = express.Router();
const adminController = require("../controllers/adminController");
const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");

// Apply both auth and admin middlewares to all admin routes
router.use(authMiddleware);
router.use(adminMiddleware);

router.get("/stats", adminController.getAdminStats);

router.get("/reports", adminController.getAdminReports);
router.patch("/reports/:id", adminController.updateReportStatus);

router.get("/listings", adminController.getAdminListings);
router.patch("/listings/:id/status", adminController.updateListingStatus);
router.delete("/listings/:id", adminController.deleteListing);

router.get("/users", adminController.getAdminUsers);
router.patch("/users/:id/status", adminController.updateUserStatus);

module.exports = router;
