import { gradeMap } from '../utils/gradeMap';

export function calcSemesterGPA(courses) {
  let totalQP = 0, totalCR = 0;
  courses.forEach(c => {
    if (!c.isPF && c.grade !== null) {
      totalQP += gradeMap[c.grade] * c.credits;
      totalCR += c.credits;
    }
  });
  return totalCR > 0 ? { gpa: totalQP / totalCR, credits: totalCR, qp: totalQP } : null;
}

export function calcCumulativeGPA(semesters) {
  let totalQP = 0, totalCR = 0;
  semesters.forEach(sem => {
    const result = calcSemesterGPA(sem.courses);
    if (result) { totalQP += result.qp; totalCR += result.credits; }
  });
  return totalCR > 0 ? totalQP / totalCR : null;
}