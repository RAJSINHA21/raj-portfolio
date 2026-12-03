const express = require("express");
const { adminAuth, sameOrigin } = require("../middleware/adminAuth");
const admin = require("../controllers/admin.controller");

const router = express.Router();
router.use(adminAuth, sameOrigin);
router.get("/", admin.dashboard);
router.post("/messages/:id/read", admin.markRead(true));
router.post("/messages/:id/unread", admin.markRead(false));
router.post("/messages/:id/delete", admin.remove);

module.exports = router;
