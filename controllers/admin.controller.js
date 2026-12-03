const model = require("../models/portfolio.model");

const dashboard = (req, res) => {
  res.render("admin/messages", {
    messages: model.listMessages(),
    stats: { ...model.messageStats(), resumeDownloads: model.resumeDownloads() },
  });
};

const toId = (v) => { const n = Number(v); return Number.isInteger(n) && n > 0 ? n : null; };

const markRead = (read) => (req, res) => {
  const id = toId(req.params.id);
  if (!id || !model.setMessageRead(id, read)) return res.status(404).render("errorPage", { error: "Message not found", code: 404 });
  res.redirect("/admin");
};

const remove = (req, res) => {
  const id = toId(req.params.id);
  if (!id || !model.deleteMessage(id)) return res.status(404).render("errorPage", { error: "Message not found", code: 404 });
  res.redirect("/admin");
};

module.exports = { dashboard, markRead, remove };
