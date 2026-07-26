import assert from "node:assert/strict";
import test from "node:test";
import {
  buildReportCardData,
  getMention,
  getReportCardFilename,
} from "./reportCard.js";
import { toBackendScore, toTwentyPoint } from "./data.js";

test("convertit les notes entre les barèmes sur 100 et sur 20", () => {
  assert.equal(toTwentyPoint(85.5), 17.1);
  assert.equal(toBackendScore(17.1), 85.5);
});

test("calcule les moyennes de matière et la moyenne pondérée", () => {
  const student = { id: 1, firstName: "Nadia", lastName: "Alami" };
  const subjects = [
    { id: 1, name: "Mathématiques", code: "MATH", credits: 3 },
    { id: 2, name: "Physique", code: "PHY", credits: 4 },
  ];
  const scores = [
    { studentId: 1, subjectId: 1, score: 80, examType: "MIDTERM" },
    { studentId: 1, subjectId: 1, score: 90, examType: "FINAL" },
    { studentId: 1, subjectId: 2, score: 70, examType: "FINAL" },
    { studentId: 2, subjectId: 1, score: 100, examType: "FINAL" },
  ];

  const report = buildReportCardData(student, subjects, scores);

  assert.equal(report.rows[0].average, 17);
  assert.equal(report.rows[1].average, 14);
  assert.equal(report.overallAverage, 107 / 7);
  assert.equal(report.mention, "Bien");
});

test("utilise un poids de un lorsque les crédits sont absents", () => {
  const report = buildReportCardData(
    { id: 1 },
    [{ id: 1, name: "Histoire", credits: 0 }],
    [{ studentId: 1, subjectId: 1, score: 60 }],
  );
  assert.equal(report.rows[0].credits, 1);
  assert.equal(report.overallAverage, 12);
});

test("gère un bulletin sans note", () => {
  const report = buildReportCardData({ id: 1 }, [], []);
  assert.deepEqual(report.rows, []);
  assert.equal(report.overallAverage, null);
  assert.equal(report.mention, null);
});

test("applique les seuils de mention validés", () => {
  assert.equal(getMention(9.9), "Insuffisant");
  assert.equal(getMention(10), "Passable");
  assert.equal(getMention(12), "Assez bien");
  assert.equal(getMention(14), "Bien");
  assert.equal(getMention(16), "Très bien");
});

test("produit un nom de fichier stable sans accents", () => {
  assert.equal(
    getReportCardFilename(
      { firstName: "Élodie", lastName: "Aït-Mansour" },
      new Date("2026-07-26T12:00:00Z"),
    ),
    "bulletin-elodie-ait-mansour-2026-07-26.pdf",
  );
});
