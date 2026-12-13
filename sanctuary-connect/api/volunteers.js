const { publicVolunteers } = require("./_lib/volunteers");

module.exports = (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  res.status(200).json({ volunteers: publicVolunteers() });
};
