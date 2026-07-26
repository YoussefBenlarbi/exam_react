import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import {
  formatDate,
  formatGrade,
  getExamTypeLabel,
  toTwentyPoint,
} from "./data.js";

export function getMention(average) {
  if (!Number.isFinite(average)) return null;
  if (average < 10) return "Insuffisant";
  if (average < 12) return "Passable";
  if (average < 14) return "Assez bien";
  if (average < 16) return "Bien";
  return "Très bien";
}

export function buildReportCardData(student, subjects, scores) {
  const subjectMap = new Map(subjects.map((subject) => [subject.id, subject]));
  const studentScores = scores.filter((score) => score.studentId === student.id);
  const grouped = new Map();

  studentScores.forEach((score) => {
    const key = score.subjectId;
    if (!grouped.has(key)) grouped.set(key, []);
    grouped.get(key).push(score);
  });

  const rows = [...grouped.entries()]
    .map(([subjectId, entries]) => {
      const subject = subjectMap.get(subjectId);
      const evaluations = entries
        .map((entry) => ({
          type: getExamTypeLabel(entry.examType),
          date: formatDate(entry.examDate),
          grade: toTwentyPoint(entry.score),
        }))
        .filter((entry) => Number.isFinite(entry.grade))
        .sort((a, b) => a.date.localeCompare(b.date, "fr"));
      const average = evaluations.length
        ? evaluations.reduce((sum, entry) => sum + entry.grade, 0) /
          evaluations.length
        : null;
      const parsedCredits = Number(subject?.credits);
      const credits =
        Number.isFinite(parsedCredits) && parsedCredits > 0 ? parsedCredits : 1;

      return {
        subjectId,
        code: subject?.code || `MAT-${subjectId}`,
        name: subject?.name || `Matière ${subjectId}`,
        credits,
        evaluations,
        average,
      };
    })
    .sort((a, b) => a.name.localeCompare(b.name, "fr"));

  const gradedRows = rows.filter((row) => Number.isFinite(row.average));
  const totalWeight = gradedRows.reduce((sum, row) => sum + row.credits, 0);
  const overallAverage = totalWeight
    ? gradedRows.reduce(
        (sum, row) => sum + row.average * row.credits,
        0,
      ) / totalWeight
    : null;

  return {
    student,
    rows,
    overallAverage,
    mention: getMention(overallAverage),
    generatedAt: new Date(),
  };
}

function safeFilenamePart(value) {
  return String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .toLowerCase();
}

export function getReportCardFilename(student, date = new Date()) {
  const day = date.toISOString().slice(0, 10);
  const name = [student.firstName, student.lastName]
    .map(safeFilenamePart)
    .filter(Boolean)
    .join("-");
  return `bulletin-${name || student.id}-${day}.pdf`;
}

function drawHeader(doc, report) {
  doc.setFillColor(24, 57, 43);
  doc.rect(0, 0, 210, 47, "F");
  doc.setTextColor(245, 207, 141);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(21);
  doc.text("SCHOLAR.", 15, 20);
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(15);
  doc.text("BULLETIN DE NOTES", 15, 33);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.text(
    `Généré le ${new Intl.DateTimeFormat("fr-FR", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    }).format(report.generatedAt)}`,
    195,
    33,
    { align: "right" },
  );
}

function drawStudentDetails(doc, report) {
  const { student } = report;
  doc.setTextColor(26, 43, 35);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(15);
  doc.text(`${student.firstName} ${student.lastName}`, 15, 61);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(92, 106, 98);
  doc.text(`Identifiant : ST-${String(student.id).padStart(3, "0")}`, 15, 69);
  doc.text(`Email : ${student.email || "Non renseigné"}`, 15, 75);
  doc.text(`Date de naissance : ${formatDate(student.dateOfBirth)}`, 110, 69);
}

function drawSummary(doc, report, y) {
  doc.setFillColor(232, 240, 234);
  doc.roundedRect(15, y, 180, 25, 3, 3, "F");
  doc.setTextColor(45, 96, 68);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.text("MOYENNE GÉNÉRALE", 25, y + 9);
  doc.setFontSize(17);
  doc.text(formatGrade(report.overallAverage), 25, y + 19);
  doc.setFontSize(9);
  doc.text("MENTION", 125, y + 9);
  doc.setFontSize(13);
  doc.text(report.mention || "Non disponible", 125, y + 19);
}

function addFooters(doc) {
  const pageCount = doc.getNumberOfPages();
  for (let page = 1; page <= pageCount; page += 1) {
    doc.setPage(page);
    doc.setDrawColor(224, 229, 223);
    doc.line(15, 282, 195, 282);
    doc.setTextColor(120, 132, 124);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.text("Document généré par Scholar", 15, 288);
    doc.text(`Page ${page} / ${pageCount}`, 190, 288, { align: "right" });
  }
}

export function createReportCardPdf(report) {
  const doc = new jsPDF({ unit: "mm", format: "a4", orientation: "portrait" });
  drawHeader(doc, report);
  drawStudentDetails(doc, report);

  if (!report.rows.length) {
    doc.setFillColor(248, 249, 246);
    doc.roundedRect(15, 88, 180, 35, 3, 3, "F");
    doc.setTextColor(105, 118, 110);
    doc.setFontSize(11);
    doc.text("Aucune note enregistrée pour cet étudiant.", 105, 108, {
      align: "center",
    });
  } else {
    autoTable(doc, {
      startY: 86,
      margin: { top: 22, left: 15, right: 15, bottom: 20 },
      head: [["Code", "Matière", "Évaluations", "Crédits", "Moyenne"]],
      body: report.rows.map((row) => [
        row.code,
        row.name,
        row.evaluations
          .map(
            (entry) =>
              `${entry.type} (${entry.date}) : ${formatGrade(entry.grade)}`,
          )
          .join("\n"),
        String(row.credits),
        formatGrade(row.average),
      ]),
      theme: "grid",
      styles: {
        font: "helvetica",
        fontSize: 8.5,
        cellPadding: 3,
        lineColor: [225, 229, 224],
        lineWidth: 0.2,
        textColor: [43, 58, 50],
        valign: "middle",
      },
      headStyles: {
        fillColor: [47, 106, 74],
        textColor: [255, 255, 255],
        fontStyle: "bold",
        minCellHeight: 10,
      },
      alternateRowStyles: { fillColor: [248, 250, 247] },
      columnStyles: {
        0: { cellWidth: 22 },
        1: { cellWidth: 42 },
        2: { cellWidth: 72 },
        3: { cellWidth: 18, halign: "center" },
        4: { cellWidth: 26, halign: "center", fontStyle: "bold" },
      },
      didDrawPage: (data) => {
        if (data.pageNumber > 1) {
          doc.setFillColor(24, 57, 43);
          doc.rect(0, 0, 210, 15, "F");
          doc.setTextColor(255, 255, 255);
          doc.setFont("helvetica", "bold");
          doc.setFontSize(9);
          doc.text(
            `Bulletin - ${report.student.firstName} ${report.student.lastName}`,
            15,
            10,
          );
        }
      },
    });

    const finalY = doc.lastAutoTable?.finalY || 100;
    if (finalY > 246) {
      doc.addPage();
      drawSummary(doc, report, 25);
    } else {
      drawSummary(doc, report, finalY + 9);
    }
  }

  addFooters(doc);
  return doc;
}

export function downloadReportCard(student, subjects, scores) {
  const report = buildReportCardData(student, subjects, scores);
  const doc = createReportCardPdf(report);
  doc.save(getReportCardFilename(student, report.generatedAt));
}
