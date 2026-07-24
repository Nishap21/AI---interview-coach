import { jsPDF } from 'jspdf';
import { Interview } from '../types';

export function generateFeedbackPDF(interview: Interview): void {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  let y = 20;

  // Primary Header Banner
  doc.setFillColor(30, 41, 59); // Slate-800
  doc.rect(0, 0, pageWidth, 35, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.text('AI INTERVIEW COACH - PERFORMANCE REPORT', 15, 18);

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(`Generated on: ${new Date().toLocaleDateString('en-US', { dateStyle: 'full' })}`, 15, 26);

  y = 45;

  // Metadata Card
  doc.setFillColor(248, 250, 252); // Slate-50
  doc.setDrawColor(226, 232, 240); // Slate-200
  doc.roundedRect(15, y, pageWidth - 30, 30, 3, 3, 'FD');

  doc.setTextColor(15, 23, 42); // Slate-900
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text(`Job Role: ${interview.role}`, 20, y + 10);
  doc.text(`Experience Level: ${interview.experienceLevel}`, 20, y + 18);
  doc.text(`Difficulty: ${interview.difficulty}`, 20, y + 26);

  const overall = interview.overallScore ?? 0;
  doc.setFontSize(16);
  doc.setTextColor(overall >= 80 ? 16 : overall >= 60 ? 217 : 220, overall >= 80 ? 185 : overall >= 60 ? 119 : 38, overall >= 80 ? 129 : overall >= 60 ? 6 : 38);
  doc.text(`Overall Score: ${overall}/100`, pageWidth - 70, y + 15);

  y += 40;

  // Scores Grid
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(15, 23, 42);
  doc.text('Score Breakdown', 15, y);
  y += 6;

  const technical = interview.technicalScore ?? 0;
  const communication = interview.communicationScore ?? 0;

  doc.setFillColor(241, 245, 249);
  doc.rect(15, y, 85, 18, 'F');
  doc.rect(110, y, 85, 18, 'F');

  doc.setFontSize(10);
  doc.setTextColor(51, 65, 85);
  doc.text(`Technical Depth: ${technical}/100`, 20, y + 11);
  doc.text(`Communication & Structure: ${communication}/100`, 115, y + 11);

  y += 28;

  const feedback = interview.feedback;

  // Strengths
  if (feedback?.strengths && feedback.strengths.length > 0) {
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(16, 185, 129); // Emerald
    doc.text('Key Strengths', 15, y);
    y += 6;

    doc.setFontSize(9.5);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(51, 65, 85);

    feedback.strengths.forEach(str => {
      const splitText = doc.splitTextToSize(`• ${str}`, pageWidth - 35);
      doc.text(splitText, 18, y);
      y += splitText.length * 5;
    });

    y += 4;
  }

  // Weaknesses
  if (feedback?.weaknesses && feedback.weaknesses.length > 0) {
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(245, 158, 11); // Amber
    doc.text('Areas for Growth', 15, y);
    y += 6;

    doc.setFontSize(9.5);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(51, 65, 85);

    feedback.weaknesses.forEach(weak => {
      const splitText = doc.splitTextToSize(`• ${weak}`, pageWidth - 35);
      doc.text(splitText, 18, y);
      y += splitText.length * 5;
    });

    y += 4;
  }

  // Check page height limit before printing questions
  if (y > 220) {
    doc.addPage();
    y = 20;
  }

  // Questions Review
  if (interview.questions && interview.questions.length > 0) {
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(15, 23, 42);
    doc.text('Question Evaluations', 15, y);
    y += 8;

    interview.questions.forEach((q, idx) => {
      if (y > 250) {
        doc.addPage();
        y = 20;
      }

      doc.setFontSize(10);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(30, 41, 59);
      doc.text(`Q${idx + 1} [${q.category}]: ${q.questionText}`, 15, y);
      y += 6;

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.setTextColor(71, 85, 105);

      if (q.userAnswer) {
        const ansText = doc.splitTextToSize(`Your Answer: ${q.userAnswer}`, pageWidth - 35);
        doc.text(ansText, 18, y);
        y += ansText.length * 4.5 + 2;
      }

      if (q.feedback) {
        doc.setTextColor(15, 23, 42);
        const fbText = doc.splitTextToSize(`AI Evaluation: ${q.feedback}`, pageWidth - 35);
        doc.text(fbText, 18, y);
        y += fbText.length * 4.5 + 4;
      }
    });
  }

  // Save the PDF
  doc.save(`AI_Interview_Report_${interview.role.replace(/\s+/g, '_')}_${interview.id}.pdf`);
}
