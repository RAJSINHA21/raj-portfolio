const express = require("express");
const rateLimit = require("express-rate-limit");
const router = express.Router();
const { homePage, contactPage, resumePage } = require("../controllers/personal.controller");

const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many messages. Please try again later." },
});

router.get("/", homePage);
router.post("/contact", contactLimiter, contactPage);
router.get("/resume", resumePage);

module.exports = router;
