/* Observed practice history, one daily activity and in-app revision suggestions.
 * No reminders are sent. Dates are recorded only after actual successful practice.
 * The caller invokes recordSuccess after progression, correction and report updates. */
(() => {
  'use strict';
  const REVISION_DAYS = 3;
  const DAY_MS = 24 * 60 * 60 * 1000;
  const validTime = value => typeof value === 'string' && Number.isFinite(Date.parse(value));
  const keyFor = (lessonId,index) => `${lessonId}:${Number(index)}`;

  function recordSuccess(current,now = new Date()) {
    if (!current || current.learningRecorded || current.demo || current.placement || current.free || !current.passed) return false;
    const lesson = lessons.find(item => item.id === current.l?.id);
    if (!lesson || !Number.isInteger(current.i) || current.i < 0 || current.i >= lesson.activities.length) return false;
    current.learningRecorded = true;
    const at = now.toISOString(), key = keyFor(lesson.id,current.i);
    s.practiceHistory ||= {};
    const prior = s.practiceHistory[key];
    s.practiceHistory[key] = {
      lessonId:lesson.id,index:current.i,lastPracticedAt:at,
      successes:Math.max(0,Number(prior?.successes)||0)+1,
      clean:!current.hadError
    };
    const day = dateKey(now);
    s.dates[day] = Math.max(0,Number(s.dates[day])||0)+1;
    s.masteryBadges ||= {};
    if (isDone(lesson) && !current.wasMastered && !s.masteryBadges[lesson.id]) {
      s.masteryBadges[lesson.id] = {earnedAt:at};
      current.newBadge = lesson.id;
    }
    return true;
  }

  function dailyCount(now = new Date()) {
    return Math.max(0,Number(s.dates?.[dateKey(now)])||0);
  }

  function dueReviews(now = new Date()) {
    const timestamp = Number(now), byTheme = new Map();
    for (const entry of Object.values(s.practiceHistory || {})) {
      if (!entry || !validTime(entry.lastPracticedAt) || !entry.clean) continue;
      const lesson = lessons.find(item => item.id === entry.lessonId), index = Number(entry.index);
      if (!lesson || !Number.isInteger(index) || index < 0 || index >= 4 || completed(lesson.id) <= index) continue;
      if (!allowed(lesson) || (s.review[lesson.id] || []).includes(index)) continue;
      const last = Date.parse(entry.lastPracticedAt), due = last + REVISION_DAYS * DAY_MS;
      if (due > timestamp || last > timestamp) continue;
      const candidate = {lesson,index,lastPracticedAt:entry.lastPracticedAt,dueAt:new Date(due).toISOString(),daysSince:Math.floor((timestamp-last)/DAY_MS)};
      const existing = byTheme.get(lesson.id);
      if (!existing || Date.parse(existing.lastPracticedAt) > last) byTheme.set(lesson.id,candidate);
    }
    return [...byTheme.values()].sort((a,b)=>Date.parse(a.dueAt)-Date.parse(b.dueAt));
  }

  function badges() {
    return lessons.filter(isDone).map(lesson=>({
      id:lesson.id,name:lesson.name,icon:lesson.icon,
      earnedAt:validTime(s.masteryBadges?.[lesson.id]?.earnedAt)?s.masteryBadges[lesson.id].earnedAt:null
    }));
  }

  function masteryRecap() {
    const acquired = lessons.filter(isDone).map(lesson=>({
      lesson,outcomes:window.PC_COMPETENCIES?.outcomes(lesson.id,4)||[lesson.name]
    }));
    const review = lessons.filter(lesson=>(s.review[lesson.id]||[]).length).map(lesson=>({
      lesson,outcomes:[...new Set(s.assessments?.[lesson.id]?.review||[])]
    }));
    return {acquired,review,badges:badges(),next:nextLesson()};
  }

  window.PC_LEARNING = Object.freeze({recordSuccess,dailyCount,dueReviews,badges,masteryRecap,revisionDays:REVISION_DAYS});
})();
