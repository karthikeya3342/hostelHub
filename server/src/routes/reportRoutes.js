const express = require("express");
const router = express.Router();
const reportController = require("../controllers/reportController");
const authMiddleware = require("../middleware/authMiddleware");

router.post("/listing/:listingId", authMiddleware, reportController.createReport);
router.get("/my", authMiddleware, reportController.getMyReports);

module.exports = router;
