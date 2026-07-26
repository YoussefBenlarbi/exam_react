export const examTypes = [
  "MIDTERM",
  "FINAL",
  "QUIZ",
  "ASSIGNMENT",
  "PROJECT",
];

export const examTypeLabels = {
  MIDTERM: "Partiel",
  FINAL: "Examen final",
  QUIZ: "Quiz",
  ASSIGNMENT: "Devoir",
  PROJECT: "Projet",
};

export const emptyStudent = {
  firstName: "",
  lastName: "",
  email: "",
  dateOfBirth: "",
};

export const emptySubject = {
  name: "",
  code: "",
  description: "",
  credits: 3,
};

export const emptyScore = {
  studentId: "",
  subjectId: "",
  score: "",
  examDate: "",
  examType: "MIDTERM",
};

export function initials(firstName = "", lastName = "") {
  return `${firstName[0] || ""}${lastName[0] || ""}`.toUpperCase() || "ST";
}

export function formatDate(value) {
  if (!value) return "Non renseignée";
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("fr-FR", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

export function toTwentyPoint(score) {
  if (score === null || score === undefined || score === "") return null;
  const value = Number(score);
  return Number.isFinite(value) ? value / 5 : null;
}

export function toBackendScore(grade) {
  if (grade === null || grade === undefined || grade === "") return null;
  const value = Number(grade);
  return Number.isFinite(value) ? value * 5 : null;
}

export function formatGrade(grade) {
  if (grade === null || grade === undefined || grade === "") return "—";
  const value = Number(grade);
  return Number.isFinite(value) ? `${value.toFixed(1)}/20` : "—";
}

export function getExamTypeLabel(type) {
  return examTypeLabels[type] || type || "Évaluation";
}

export function scoreTone(grade) {
  if (grade >= 16) return "excellent";
  if (grade >= 12) return "good";
  return "needs-work";
}
