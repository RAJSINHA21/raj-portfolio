// Seed data: runs only for tables that are still empty, so it is safe to call on every start.
const profile = {
  name: "Raj Sinha", first: "Raj", role: "Aspiring Full Stack Developer", badge: "B.Tech CSE Student",
  intro: "I am a Computer Science Engineering student passionate about web development, problem solving and building innovative digital solutions.",
  about: "I’m Raj Sinha, a B.Tech CSE student at DR CVRU, Vaishali. I love coding, solving problems and learning new technologies.",
  location: "Hajipur, Vaishali, Bihar", email: "rajsinha0221@gmail.com", phone: "+91 9798259103",
  github: "https://github.com/RAJSINHA21", linkedin: "https://www.linkedin.com/in/raj-sinha-09349229a",
  photo: "/img/raj.jpg",
};
const skills = [
  ["Languages", ["JavaScript", "C / C++", "HTML & CSS"]],
  ["Frontend", ["React", "Tailwind CSS"]],
  ["Database", ["MySQL"]],
  ["Focus", ["Full Stack Development", "Problem Solving"]],
];
const facts = [
  ["Degree", "B.Tech CSE, DR CVRU (expected 2027)"],
  ["12th", "Bihar Board, 2020"],
  ["10th", "Bihar Board, 2018"],
  ["Based in", "Hajipur, Vaishali, Bihar"],
];
const projects = [
  ["AI-Based Resume Analyzer", "Analyzes a resume with an ATS score, skill detection and suggestions.", ["Flask", "NLP"], 1],
  ["Personal Portfolio Website", "Full stack developer portfolio built with Express and EJS.", ["Node.js", "Express", "EJS", "SQLite"], 1],
  ["Smart Expense Tracker", "Tracks daily expenses and helps manage a budget easily.", ["JavaScript", "Flask"], 0],
  ["Student Management System", "Manages student data and records.", ["MySQL"], 0],
];
const education = [
  ["B.Tech – Computer Science Engineering", "DR CVRU, Vaishali", "Pursuing · expected 2027", 0],
  ["ADCA", "Advanced Diploma in Computer Applications", "2023", 1],
  ["12th – Bihar Board", "Bihar", "2020", 1],
  ["10th – Bihar Board", "Bihar", "2018", 1],
];
const certificates = [
  ["Full Stack Development with AI (Offline batch)", "Physics Wallah, with NSDC & PwC", "6 August 2026"],
  ["ADCA Certificate", "Advanced Diploma in Computer Applications", "2023"],
];

const count = (db, t) => db.prepare(`SELECT COUNT(*) n FROM ${t}`).get().n;

function seed(db) {
  db.transaction(() => {
    if (!count(db, "profile")) {
      db.prepare(`INSERT INTO profile(id,name,first,role,badge,intro,about,location,email,phone,github,linkedin,photo)
        VALUES(1,@name,@first,@role,@badge,@intro,@about,@location,@email,@phone,@github,@linkedin,@photo)`).run(profile);
    }
    if (!count(db, "skill_groups")) {
      const g = db.prepare("INSERT INTO skill_groups(name,sort_order) VALUES(?,?)");
      const s = db.prepare("INSERT INTO skills(group_id,name,sort_order) VALUES(?,?,?)");
      skills.forEach(([name, items], gi) => {
        const gid = g.run(name, gi).lastInsertRowid;
        items.forEach((it, i) => s.run(gid, it, i));
      });
    }
    if (!count(db, "facts")) {
      const f = db.prepare("INSERT INTO facts(label,value,sort_order) VALUES(?,?,?)");
      facts.forEach(([l, v], i) => f.run(l, v, i));
    }
    if (!count(db, "projects")) {
      const p = db.prepare("INSERT INTO projects(title,description,featured,sort_order) VALUES(?,?,?,?)");
      const t = db.prepare("INSERT OR IGNORE INTO technologies(name) VALUES(?)");
      const tid = db.prepare("SELECT id FROM technologies WHERE name=?");
      const pt = db.prepare("INSERT INTO project_technologies(project_id,technology_id,sort_order) VALUES(?,?,?)");
      projects.forEach(([title, desc, techs, featured], i) => {
        const pid = p.run(title, desc, featured, i).lastInsertRowid;
        techs.forEach((name, j) => { t.run(name); pt.run(pid, tid.get(name).id, j); });
      });
    }
    if (!count(db, "education")) {
      const e = db.prepare("INSERT INTO education(title,place,period,done,sort_order) VALUES(?,?,?,?,?)");
      education.forEach(([a, b, c, d], i) => e.run(a, b, c, d, i));
    }
    if (!count(db, "certificates")) {
      const c = db.prepare("INSERT INTO certificates(title,issuer,date,sort_order) VALUES(?,?,?,?)");
      certificates.forEach(([a, b, d], i) => c.run(a, b, d, i));
    }
  })();
}

module.exports = { seed };
