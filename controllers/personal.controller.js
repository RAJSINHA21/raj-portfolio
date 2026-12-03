const fs = require("fs");
const path = require("path");
const model = require("../models/portfolio.model");

const RESUME_PATH = process.env.RESUME_PATH || path.join(__dirname, "..", "public", "resume", "Raj_Sinha_Resume.pdf");


const homePage = (req, res) => {
  res.render("homePage", { ...model.getPortfolio(), hasResume: fs.existsSync(RESUME_PATH), year: new Date().getFullYear() });
};

const resumePage = (req, res) => {
  if (!fs.existsSync(RESUME_PATH)) {
    return res.status(404).render("errorPage", { error: "Resume is not available yet", code: 404 });
  }
  try { model.logResumeDownload(); } catch (e) { console.error(e); }
  res.download(RESUME_PATH, "Raj_Sinha_Resume.pdf");
};

const isText = (v, max) => typeof v === "string" && v.trim().length > 0 && v.length <= max;

const contactPage = (req, res) => {
  const { name, email, subject, message } = req.body || {};
  if (![name, email, subject, message].every((v) => typeof v === "string" && v.trim())) {
    return res.status(400).json({ error: "All fields are required." });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    return res.status(400).json({ error: "Enter a valid email address." });
  }
  if (!isText(name, 100) || !isText(email, 200) || !isText(subject, 150) || !isText(message, 3000)) {
    return res.status(400).json({ error: "One of the fields is too long." });
  }
  try {
    model.addMessage({ name: name.trim(), email: email.trim(), subject: subject.trim(), message: message.trim() });
    return res.status(201).json({ ok: true });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Could not save your message. Please try again." });
  }
};

module.exports = { homePage, contactPage, resumePage };
