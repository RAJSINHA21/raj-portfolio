const path = require("path");
const express = require("express");
require("dotenv").config();
const personalRoutes = require("./routes/personal.route");
const adminRoutes = require("./routes/admin.route");

const app = express();
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.static(path.join(__dirname, "public")));
app.use(express.urlencoded({ extended: true }));
app.use(express.json({ limit: "10kb" }));

app.disable("x-powered-by");
app.use("/admin", adminRoutes);
app.use("/", personalRoutes);

app.use((req, res) => {
  res.status(404).render("errorPage", { error: "Page not found", code: 404 });
});
app.use((err, req, res, next) => {
  console.error(err);
  if (res.headersSent) return next(err);
  res.status(500).render("errorPage", { error: "Something went wrong", code: 500 });
});

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`Raj portfolio running at http://localhost:${port}`));
