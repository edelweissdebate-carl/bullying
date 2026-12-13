// ─────────────────────────────────────────────────────────────
//  TRAINED STUDENT VOLUNTEERS  (SAMPLE DATA — replace before launch)
//  Emails live ONLY here on the server. They are never sent to the browser.
//  days: 1 = Mon … 5 = Fri.  times: shown to learners as booking slots.
// ─────────────────────────────────────────────────────────────
const volunteers = [
  {
    id: "v1",
    name: "Volunteer Ana",
    grade: "Grade 12 · SHS",
    email: "volunteer1@example.com",
    bio: "I love listening more than talking. Happy to sit with you through exam stress and school pressure.",
    topics: ["stress", "friends"],
    languages: ["English", "Filipino", "Bisaya"],
    days: [1, 3, 5],
    times: ["3:00 PM", "3:45 PM", "4:30 PM"],
    color: "#2F7F79",
  },
  {
    id: "v2",
    name: "Volunteer Miguel",
    grade: "Grade 11 · SHS",
    email: "volunteer2@example.com",
    bio: "Been through feeling left out myself. I'll never judge, and what you share stays between us.",
    topics: ["friends", "teasing", "online"],
    languages: ["English", "Bisaya"],
    days: [2, 4],
    times: ["12:30 PM", "3:00 PM", "3:45 PM"],
    color: "#B9822B",
  },
  {
    id: "v3",
    name: "Volunteer Bea",
    grade: "Grade 10 · JHS",
    email: "volunteer3@example.com",
    bio: "Friendly ear for younger learners. Okay lang kung wala ka pang maisip na sabihin, we can start slow.",
    topics: ["teasing", "stress", "family"],
    languages: ["Filipino", "Bisaya"],
    days: [1, 2, 4],
    times: ["12:30 PM", "3:00 PM"],
    color: "#7A5C9E",
  },
  {
    id: "v4",
    name: "Volunteer Joshua",
    grade: "Grade 12 · SHS",
    email: "volunteer4@example.com",
    bio: "PFA-trained and calm under pressure. I can help you sort out what's weighing on you.",
    topics: ["stress", "family", "online"],
    languages: ["English", "Filipino"],
    days: [1, 2, 3, 4, 5],
    times: ["4:00 PM", "4:45 PM"],
    color: "#3C6FA8",
  },
  {
    id: "v5",
    name: "Volunteer Clarisse",
    grade: "Grade 9 · JHS",
    email: "volunteer5@example.com",
    bio: "Sometimes it just helps to say it out loud. I'm here, no pressure, no judgment.",
    topics: ["friends", "teasing", "stress"],
    languages: ["Filipino", "Bisaya", "English"],
    days: [3, 5],
    times: ["12:30 PM", "1:15 PM", "3:00 PM"],
    color: "#C2566B",
  },
  {
    id: "v6",
    name: "Volunteer Daniel",
    grade: "Grade 11 · SHS",
    email: "volunteer6@example.com",
    bio: "I know how heavy online stuff can feel. We'll take it one small step at a time.",
    topics: ["online", "teasing", "friends"],
    languages: ["English", "Filipino"],
    days: [2, 3, 5],
    times: ["3:00 PM", "3:45 PM", "4:30 PM"],
    color: "#4E8A4B",
  },
];

// Public view: never includes email.
function publicVolunteers() {
  return volunteers.map(({ email, ...rest }) => rest);
}

function findVolunteer(id) {
  return volunteers.find((v) => v.id === id);
}

module.exports = { publicVolunteers, findVolunteer };
