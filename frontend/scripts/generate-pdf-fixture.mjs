import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import {
  buildReportCardData,
  createReportCardPdf,
} from "../src/reportCard.js";

const student = {
  id: 7,
  firstName: "Élise",
  lastName: "Ben Salah",
  email: "elise.bensalah@example.com",
  dateOfBirth: "2004-03-18",
};

const subjectNames = [
  "Mathématiques",
  "Physique",
  "Chimie",
  "Français",
  "Anglais",
  "Histoire",
  "Géographie",
  "Informatique",
  "Économie",
  "Philosophie",
  "Biologie",
  "Éducation civique",
  "Communication",
  "Statistiques",
  "Gestion de projet",
  "Droit",
  "Comptabilité",
  "Marketing",
  "Algorithmique",
  "Réseaux",
  "Bases de données",
  "Développement web",
];

const subjects = subjectNames.map((name, index) => ({
  id: index + 1,
  name,
  code: `MAT${String(index + 1).padStart(3, "0")}`,
  credits: (index % 4) + 1,
}));

const scores = subjects.flatMap((subject, index) => [
  {
    studentId: student.id,
    subjectId: subject.id,
    score: 62 + (index % 8) * 4,
    examDate: "2026-01-15",
    examType: "MIDTERM",
  },
  {
    studentId: student.id,
    subjectId: subject.id,
    score: 68 + (index % 7) * 4,
    examDate: "2026-05-28",
    examType: "FINAL",
  },
]);

const report = buildReportCardData(student, subjects, scores);
report.generatedAt = new Date("2026-07-26T12:00:00Z");
const doc = createReportCardPdf(report);
const outputDir = resolve("output/pdf");
const outputPath = resolve(outputDir, "bulletin-controle.pdf");

await mkdir(outputDir, { recursive: true });
await writeFile(outputPath, Buffer.from(doc.output("arraybuffer")));
console.log(outputPath);
