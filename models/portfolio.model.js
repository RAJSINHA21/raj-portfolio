const db = require("../config/database");

const bool = (v) => !!v;

function getProfile() {
  const p = db.prepare("SELECT * FROM profile WHERE id = 1").get();
  if (p) p.available_for_hire = bool(p.available_for_hire);
  return p;
}

function getSkills() {
  const groups = db.prepare("SELECT id, name FROM skill_groups ORDER BY sort_order, id").all();
  const items = db.prepare("SELECT name FROM skills WHERE group_id = ? ORDER BY sort_order, id");
  return groups.map((g) => ({ group: g.name, items: items.all(g.id).map((r) => r.name) }));
}

const getFacts = () => db.prepare("SELECT label, value FROM facts ORDER BY sort_order, id").all();

function getProjects() {
  const rows = db.prepare(
    "SELECT id, title, description, github, live_demo AS liveDemo, featured FROM projects ORDER BY sort_order, id").all();
  const techs = db.prepare(
    `SELECT t.name FROM project_technologies pt JOIN technologies t ON t.id = pt.technology_id
     WHERE pt.project_id = ? ORDER BY pt.sort_order`);
  return rows.map((r) => ({ ...r, featured: bool(r.featured), technologies: techs.all(r.id).map((t) => t.name) }));
}

const getEducation = () =>
  db.prepare("SELECT title, place, period, done FROM education ORDER BY sort_order, id").all()
    .map((e) => ({ ...e, done: bool(e.done) }));

const getCertificates = () =>
  db.prepare("SELECT title, issuer, date FROM certificates ORDER BY sort_order, id").all();

function getPortfolio() {
  return {
    profile: getProfile(), skills: getSkills(), facts: getFacts(), projects: getProjects(),
    education: getEducation(), certificates: getCertificates(),
  };
}

/* ---------- messages ---------- */
const addMessage = ({ name, email, subject, message }) =>
  db.prepare("INSERT INTO messages(name,email,subject,message) VALUES(?,?,?,?)")
    .run(name, email, subject, message).lastInsertRowid;

const listMessages = () => db.prepare("SELECT * FROM messages ORDER BY datetime(created_at) DESC, id DESC").all();
const setMessageRead = (id, read) =>
  db.prepare("UPDATE messages SET is_read = ? WHERE id = ?").run(read ? 1 : 0, id).changes;
const deleteMessage = (id) => db.prepare("DELETE FROM messages WHERE id = ?").run(id).changes;

function messageStats() {
  return db.prepare(
    "SELECT COUNT(*) total, COALESCE(SUM(is_read = 0),0) unread FROM messages").get();
}

/* ---------- resume downloads ---------- */
const logResumeDownload = () => db.prepare("INSERT INTO resume_downloads DEFAULT VALUES").run();
const resumeDownloads = () => db.prepare("SELECT COUNT(*) n FROM resume_downloads").get().n;

module.exports = {
  getPortfolio, addMessage, listMessages, setMessageRead, deleteMessage,
  messageStats, logResumeDownload, resumeDownloads,
};
