import {
  initialState,
  iso,
  minutes,
  dayName,
  student,
  merchant,
} from "./data/jobs";
export const key = "weekend-shifts:v1";
export function read() {
  const raw = localStorage.getItem(key);
  if (raw) {
    const s = JSON.parse(raw);
    if (s.version === 1 && Array.isArray(s.jobs)) return s;
  }
  const s = initialState();
  localStorage.setItem(key, JSON.stringify(s));
  return s;
}
export const remaining = (s, j) =>
  j.capacity -
  s.applications.filter(
    (a) => a.job === j.id && ["已确认", "已完成"].includes(a.status),
  ).length;
export const closed = (s, j) =>
  remaining(s, j) <= 0 || new Date(j.date + "T" + j.start) <= new Date();
export const appFor = (s, j) =>
  s.applications.find((a) => a.job === j.id && a.student === student);
export function conflicts(s, j, name, status) {
  return s.applications
    .filter((a) => a.student === name && a.job !== j.id && a.status === status)
    .map((a) => s.jobs.find((k) => k.id === a.job))
    .filter((k) => k.date === j.date && k.start < j.end && j.start < k.end);
}
const conflictText = (j) => j.title + "（" + j.start + "–" + j.end + "）";
export function apply(s, j, allowPending) {
  if (appFor(s, j)) throw Error("你已经报名过这个岗位。");
  if (closed(s, j)) throw Error("该班次已截止或名额已满。");
  const confirmed = conflicts(s, j, student, "已确认"),
    pending = conflicts(s, j, student, "待确认");
  if (confirmed.length)
    throw Error("与已确认班次冲突：" + confirmed.map(conflictText).join("、"));
  if (pending.length && !allowPending)
    throw Error("与待确认班次重叠：" + pending.map(conflictText).join("、"));
  s.applications.push({
    id: crypto.randomUUID(),
    job: j.id,
    student,
    school: "大学城大学",
    status: "待确认",
  });
}
export function transition(s, id, status) {
  const a = s.applications.find((a) => a.id === id),
    j = s.jobs.find((j) => j.id === a.job);
  if (j.owner !== merchant || s.role !== "商家")
    throw Error("请使用岗位所属商家账号。");
  const valid =
    (a.status === "待确认" && ["已确认", "已拒绝"].includes(status)) ||
    (a.status === "已确认" && status === "已完成");
  if (!valid) throw Error("报名状态已变更。");
  if (status === "已确认") {
    if (closed(s, j)) throw Error("班次已截止或名额已满。");
    const overlap = conflicts(s, j, a.student, "已确认");
    if (overlap.length)
      throw Error(
        "与该学生的已确认班次冲突：" + overlap.map(conflictText).join("、"),
      );
  }
  a.status = status;
}
export function credit(s, name) {
  const reviews = s.reviews.filter((r) => r.target === name);
  const base = name === student ? 94 : name === merchant ? 96 : 95;
  return Math.round(
    (base * 5 + reviews.reduce((sum, r) => sum + r.stars * 20, 0)) /
      (5 + reviews.length),
  );
}
export function review(s, id, stars, note) {
  const a = s.applications.find((a) => a.id === id),
    j = s.jobs.find((j) => j.id === a.job),
    role = s.role;
  if (
    a.status !== "已完成" ||
    (role === "学生" ? a.student !== student : j.owner !== merchant)
  )
    throw Error("仅可评价自己的已完成班次。");
  if (
    ![1, 2, 3, 4, 5].includes(stars) ||
    s.reviews.some((r) => r.id === id && r.role === role)
  )
    throw Error("评分无效或已评价。");
  s.reviews.push({
    id,
    role,
    stars,
    note,
    target: role === "学生" ? j.owner : a.student,
  });
}
export const ranges = [
  ["上午", 0, 720],
  ["下午", 720, 1080],
  ["晚上", 1080, 1440],
];
export function match(j, p) {
  let total = 0,
    score = 0;
  const reasons = [];
  function add(weight, fraction, label) {
    total += weight;
    score += weight * fraction;
    if (fraction > 0) reasons.push(label);
  }
  if (p.slots.length) {
    const a = minutes(j.start),
      b = minutes(j.end);
    const covered = ranges
      .filter(([label]) => p.slots.includes(dayName(j.date) + label))
      .reduce(
        (n, [, from, to]) =>
          n + Math.max(0, Math.min(to, b) - Math.max(from, a)),
        0,
      );
    add(
      50,
      covered / (b - a),
      covered === b - a ? "时段完全合适" : "部分时段合适",
    );
  }
  if (p.categories.length)
    add(25, p.categories.includes(j.category) ? 1 : 0, "类别符合");
  if (p.wage !== "") add(15, j.wage >= Number(p.wage) ? 1 : 0, "达到期望时薪");
  if (p.distance !== "")
    add(10, j.distance <= Number(p.distance) ? 1 : 0, "距离合适");
  return { pct: total ? Math.round((score / total) * 100) : null, reasons };
}
