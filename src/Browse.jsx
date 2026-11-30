import React, { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  MapPin,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
} from "lucide-react";
import { useApp, JobCard, Heading, Field, More, Empty, picture } from "./ui";
import {
  dayName,
  categories,
  settlements,
  periods,
  minutes,
  student,
} from "./data/jobs";
import {
  apply,
  appFor,
  closed,
  conflicts,
  credit,
  match,
  ranges,
  remaining,
} from "./model";
const defaults = {
  day: "",
  period: "",
  min: "",
  max: "",
  pay: "",
  distance: "",
};
function PreferenceForm({ onDone }) {
  const { s, change } = useApp(),
    [p, set] = useState(s.prefs);
  function toggle(key, v) {
    set({
      ...p,
      [key]: p[key].includes(v)
        ? p[key].filter((x) => x !== v)
        : [...p[key], v],
    });
  }
  return (
    <form
      className="panel pref"
      onSubmit={(e) => {
        e.preventDefault();
        if (
          change((n) => {
            n.prefs = p;
          }, "偏好已保存")
        )
          onDone();
      }}
    >
      <h2>我的兼职偏好</h2>
      <p>勾选可以工作的时段，未填写的条件不参与评分。</p>
      {[
        [
          "空闲时段",
          "slots",
          ["周六", "周日"].flatMap((d) => periods.map((v) => d + v)),
        ],
        ["偏好类别", "categories", categories],
      ].map(([label, key, items]) => (
        <fieldset key={key}>
          <legend>{label}</legend>
          <div className="chips">
            {items.map((v) => (
              <button
                type="button"
                key={v}
                aria-pressed={p[key].includes(v)}
                onClick={() => toggle(key, v)}
              >
                {v}
              </button>
            ))}
          </div>
        </fieldset>
      ))}
      <div className="inputs">
        <Field label="期望最低时薪（元）">
          <input
            type="number"
            min="0"
            step="any"
            value={p.wage}
            onChange={(e) => set({ ...p, wage: e.target.value })}
          />
        </Field>
        <Field label="最远距离（km）">
          <input
            type="number"
            min="0"
            step="any"
            value={p.distance}
            onChange={(e) => set({ ...p, distance: e.target.value })}
          />
        </Field>
      </div>
      <div className="actions">
        <button className="btn">保存偏好</button>
        <button type="button" onClick={onDone}>
          关闭
        </button>
      </div>
    </form>
  );
}
export function Board() {
  const { s } = useApp(),
    [f, set] = useState(defaults),
    [sort, rank] = useState(false),
    [edit, configure] = useState(false);
  const filters = [
    ["day", "上班日期", ["周六", "周日"]],
    ["period", "上班时段", periods],
    ["pay", "结算方式", settlements],
  ];
  const found = s.jobs
    .filter((j) => {
      const period = ranges.find((r) => r[0] === f.period);
      return (
        (!f.day || dayName(j.date) === f.day) &&
        (!period ||
          (minutes(j.start) < period[2] && minutes(j.end) > period[1])) &&
        (!f.pay || j.settlement === f.pay) &&
        (!f.min || j.wage >= +f.min) &&
        (!f.max || j.wage <= +f.max) &&
        (!f.distance || j.distance <= +f.distance)
      );
    })
    .map((j) => ({ j, result: match(j, s.prefs) }));
  found.sort(
    (a, b) =>
      Number(closed(s, a.j)) - Number(closed(s, b.j)) ||
      (sort ? (b.result.pct ?? 0) - (a.result.pct ?? 0) : 0),
  );
  return (
    <section className="page">
      <Heading
        title="岗位广场"
        sub="按时间、报酬和距离，找一班合适的周末兼职。"
      />
      <div className="board">
        <aside className="panel filters">
          <h2>
            <SlidersHorizontal size={20} />
            筛选岗位
          </h2>
          {filters.map(([k, t, opts]) => (
            <Field key={k} label={t}>
              <select
                value={f[k]}
                onChange={(e) => set({ ...f, [k]: e.target.value })}
              >
                <option value="">不限</option>
                {opts.map((v) => (
                  <option key={v}>{v}</option>
                ))}
              </select>
            </Field>
          ))}
          <div className="inputs">
            {[
              ["min", "最低时薪"],
              ["max", "最高时薪"],
              ["distance", "最远距离（km）"],
            ].map(([k, l]) => (
              <Field key={k} label={l}>
                <input
                  type="number"
                  min="0"
                  step="any"
                  placeholder="不限"
                  value={f[k]}
                  onChange={(e) => set({ ...f, [k]: e.target.value })}
                />
              </Field>
            ))}
          </div>
          <button className="linkbtn" onClick={() => set(defaults)}>
            清除筛选
          </button>
        </aside>
        <div>
          <div className="toolbar">
            <b>{found.length} 个岗位</b>
            {s.role === "学生" && (
              <div className="chips">
                <button
                  aria-pressed={sort}
                  onClick={() => {
                    rank(!sort);
                    if (!sort && match(s.jobs[0], s.prefs).pct === null)
                      configure(true);
                  }}
                >
                  <Sparkles size={15} />
                  为我推荐
                </button>
                <button onClick={() => configure(!edit)}>设置偏好</button>
              </div>
            )}
          </div>
          {edit && s.role === "学生" && (
            <PreferenceForm
              onDone={() => {
                configure(false);
                rank(true);
              }}
            />
          )}
          {found.length ? (
            <div className="results">
              {found.map(({ j, result }) => (
                <JobCard
                  key={j.id}
                  j={j}
                  result={sort && s.role === "学生" ? result : null}
                />
              ))}
            </div>
          ) : (
            <Empty>
              没有符合这些条件的岗位。{" "}
              <button onClick={() => set(defaults)}>清除筛选</button>
            </Empty>
          )}
        </div>
      </div>
    </section>
  );
}
export function Detail() {
  const { s, change } = useApp(),
    { id } = useParams(),
    nav = useNavigate(),
    [warn, setWarn] = useState("");
  const j = s.jobs.find((j) => j.id === id);
  if (!j)
    return (
      <section className="page">
        <Heading title="找不到这个岗位" />
        <More to="/jobs">返回岗位广场</More>
      </section>
    );
  const a = appFor(s, j),
    pending = conflicts(s, j, student, "待确认"),
    confirmed = conflicts(s, j, student, "已确认"),
    occupied = closed(s, j);
  function submit(force = false) {
    if (!confirmed.length && pending.length && !force) {
      setWarn(id);
      return;
    }
    if (
      change((n) => {
        n.role = "学生";
        apply(n, j, force);
      }, "已报名，等待商家确认。")
    ) {
      setWarn("");
      nav("/mine");
    }
  }
  return (
    <section className="page detail">
      <Link to="/jobs" className="back">
        <ArrowLeft size={16} />
        岗位广场
      </Link>
      <div className="detailtop">
        <div>
          <span className="tag">{j.category}</span>
          <Heading
            title={j.title}
            sub={j.owner + " · 信誉分 " + credit(s, j.owner)}
          />
        </div>
        {j.image && (
          <img src={picture(j.image)} alt={j.category + "工作场景"} />
        )}
      </div>
      <div className="detailgrid">
        <div className="panel">
          <h2>班次信息</h2>
          <dl>
            {[
              [
                "工作时间",
                j.date + " " + dayName(j.date) + " " + j.start + "–" + j.end,
              ],
              ["工作地点", j.place + " · 距学校 " + j.distance + " km"],
              [
                "招聘人数",
                j.capacity + " 人 · 剩余 " + remaining(s, j) + " 人",
              ],
              ["岗位要求", j.requirements],
              ["岗位福利", j.benefits || "未注明"],
            ].map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        </div>
        <aside className="panel price">
          <h2>班次报酬</h2>
          <p className="rate">
            <b>¥{j.wage}</b> / 小时
          </p>
          <p>
            预计收入{" "}
            <strong>
              ¥
              {
                +((j.wage * (minutes(j.end) - minutes(j.start))) / 60).toFixed(
                  2,
                )
              }
            </strong>
          </p>
          <p>结算方式　{j.settlement}</p>
        </aside>
      </div>
      <div className="safety">
        <ShieldCheck />
        <div>
          <b>安全提示</b>
          <p>
            上岗前核对工作地点和结算方式。请勿缴纳押金、垫付款项或提供短信验证码。
          </p>
        </div>
      </div>
      <div className="applybar">
        {warn === id && !a && (
          <p>
            与待确认班次重叠：
            {pending
              .map((k) => k.title + " " + k.start + "–" + k.end)
              .join("、")}
            。<button onClick={() => setWarn("")}>取消</button>
          </p>
        )}
        {a && s.role === "学生" ? (
          <Link className="btn" to="/mine">
            {a.status} · 查看报名
          </Link>
        ) : (
          <button
            className="btn"
            disabled={occupied}
            onClick={() => submit(warn === id)}
          >
            {occupied
              ? "报名已截止"
              : warn === id
                ? "仍要报名"
                : s.role === "商家"
                  ? "切换为学生并报名"
                  : "立即报名"}
          </button>
        )}
      </div>
    </section>
  );
}
