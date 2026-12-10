import { db, doc, getDocs, setDoc, collection, query, where, documentId, serverTimestamp } from '../firebase.js';
import { state } from '../state.js';
import { APP } from '../config.js';

const chunk = (a, n = 10) => { const r = []; for (let i = 0; i < a.length; i += n) r.push(a.slice(i, i + n)); return r; };
const rows = s => s.docs.map(d => ({ id: d.id, ...d.data() }));
const inQuery = async (col, field, vals) =>
  (await Promise.all(chunk(vals).map(c => getDocs(query(collection(db, col), where(field, 'in', c)))))).flatMap(rows);

let cache = null;
export const invalidate = () => { cache = null; };

/* Carga una sola vez todo lo que el alumno necesita y lo comparte entre vistas. */
export async function studentData(force = false) {
  if (cache && !force) return cache;
  const uid = state.user.uid, ids = state.profile.enrolledCourses || [];
  const empty = { courses: [], results: [], viewed: new Set(), byQuiz: {} };
  if (!ids.length) return (cache = empty);

  const [courses, lessons, quizzes, results, viewedRows] = await Promise.all([
    Promise.all(chunk(ids).map(c => getDocs(query(collection(db, 'courses'), where(documentId(), 'in', c))))).then(r => r.flatMap(rows)),
    inQuery('lessons', 'courseId', ids),
    inQuery('quizzes', 'courseId', ids),
    getDocs(query(collection(db, 'quizResults'), where('userId', '==', uid))).then(rows),
    getDocs(query(collection(db, 'leccionesVistas'), where('userId', '==', uid))).then(rows).catch(() => [])
  ]);
  const viewed = new Set(viewedRows.map(v => v.lessonId));

  const byQuiz = {};
  for (const r of results) {
    const b = byQuiz[r.quizId] ||= { best: null, attempts: 0, last: null };
    b.attempts++;
    if (!b.best || (r.percentage ?? 0) > (b.best.percentage ?? 0)) b.best = r;
    const t = r.createdAt?.toMillis?.() ?? 0;
    if (!b.last || t > (b.last.createdAt?.toMillis?.() ?? 0)) b.last = r;
  }

  const list = courses.filter(c => c.active !== false).map(c => {
    const ls = lessons.filter(l => l.courseId === c.id && l.active !== false).sort((a, b) => (a.order || 0) - (b.order || 0));
    const qs = quizzes.filter(q => q.courseId === c.id && q.active !== false);
    const done = ls.filter(l => viewed.has(l.id)).length;
    return { ...c, lessons: ls, quizzes: qs, done, pct: ls.length ? Math.round(done / ls.length * 100) : 0 };
  }).sort((a, b) => (a.title || '').localeCompare(b.title || '', 'es'));

  return (cache = { courses: list, results, viewed, byQuiz });
}

export const isPassed = (quiz, byQuiz) => (byQuiz[quiz.id]?.best?.percentage ?? -1) >= (quiz.passPercent ?? APP.passPercent);

export async function markViewed(courseId, lessonId) {
  const d = await studentData();
  if (d.viewed.has(lessonId)) return;
  const uid = state.user.uid;
  await setDoc(doc(db, 'leccionesVistas', `${uid}__${lessonId}`), { userId: uid, courseId, lessonId, createdAt: serverTimestamp() });
  d.viewed.add(lessonId);
  const c = d.courses.find(x => x.id === courseId);
  if (c) { c.done = c.lessons.filter(l => d.viewed.has(l.id)).length; c.pct = c.lessons.length ? Math.round(c.done / c.lessons.length * 100) : 0; }
}

export async function courseResources(courseId) {
  return rows(await getDocs(query(collection(db, 'resources'), where('courseId', '==', courseId))))
    .sort((a, b) => (a.title || '').localeCompare(b.title || '', 'es'));
}
