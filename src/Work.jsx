import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Heading, Field, Empty, More, useApp } from "./ui";
import {
  merchant,
  student,
  categories,
  settlements,
  iso,
  weekday,
  offset,
  dayName,
} from "./data/jobs";
import { transition, review, reputation, remaining, cancelApplication, closeJob } from "./model";
export function Publish() {
  const { change, notify } = useApp(),
    nav = useNavigate(),
    today = iso(new Date()),
    sat = offset(today, (6 - weekday(today) + 7) % 7);
  function post(e) {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget));
    for (const k in f) f[k] = f[k].trim();
    if (!f.title || !f.place || !f.requirements)
      return notify("请填写岗位名、地点和岗位要求。");
    if (![0, 6].includes(weekday(f.date))) return notify("请选择周六或周日。");
    if (f.start >= f.end || new Date(f.date + "T" + f.start) <= new Date())
      return notify("请选择尚未开始且结束晚于开始的班次。");
    const j = {
      ...f,
      id: crypto.randomUUID(),
      wage: Number(f.wage),
      distance: Number(f.distance),
      capacity: Number(f.capacity),
      posted: today,
      owner: merchant,
    };
    if (change((n) => n.jobs.unshift(j), "岗位已发布，学生现在可以报名。"))
      nav("/jobs/" + j.id);
  }
  const input = (label, name, type = "text", props = {}) => (
    <Field label={label}>
      <input name={name} required type={type} {...props} />
    </Field>
  );
  const select = (label, name, options) => (
    <Field label={label}>
      <select name={name}>
        {options.map((v) => (
          <option key={v}>{v}</option>
        ))}
      </select>
    </Field>
  );
  return (
    <section className="page narrow">
      <Heading
        title="发布岗位"
        sub={merchant + " · 发布后，学生可在岗位广场查看并报名。"}
      >
        <More to="/manage">商家后台</More>
      </Heading>
      <form className="panel form" onSubmit={post}>
        <h2>岗位与班次</h2>
        {input("岗位名称", "title", "text", {
          maxLength: 48,
          placeholder: "例如：周末咖啡店店员",
        })}
        <div className="inputs">
          {select("岗位类别", "category", categories)}
          {input("周末日期", "date", "date", { min: today, defaultValue: sat })}
          {input("开始时间", "start", "time", { defaultValue: "09:00" })}
          {input("结束时间", "end", "time", { defaultValue: "13:00" })}
        </div>
        <h2>地点与报酬</h2>
        {input("工作地点", "place")}
        <div className="inputs">
          {input("距学校（km）", "distance", "number", { min: 0, step: 0.1 })}
          {input("时薪（元）", "wage", "number", { min: 0.01, step: 0.01 })}
          {input("招聘人数", "capacity", "number", { min: 1, step: 1 })}
          {select("结算方式", "settlement", settlements)}
        </div>
        <Field label="岗位要求">
          <textarea name="requirements" required rows="3" />
        </Field>
        <Field label="岗位福利（选填）">
          <input name="benefits" />
        </Field>
        <button className="btn">发布岗位</button>
      </form>
    </section>
  );
}
function Evaluation({ a }) {
  const { s, change } = useApp(),
    existing = s.reviews.find((r) => r.id === a.id && r.role === s.role),
    [open, set] = useState(false);
  if (existing)
    return (
      <p className="reviewed">
        已评价 · {existing.stars} 星 {existing.note}
      </p>
    );
  if (!open)
    return (
      <button className="smallbtn" onClick={() => set(true)}>
        评价{s.role === "商家" ? "学生" : "商家"}
      </button>
    );
  return (
    <form
      className="evaluation"
      onSubmit={(e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        if (
          change(
            (n) =>
              review(n, a.id, Number(f.get("stars")), f.get("note").trim()),
            "评价已保存，演示评价记录已更新。",
          )
        )
          set(false);
      }}
    >
      <b>
        {s.role === "商家"
          ? "是否准时到岗并完成约定工作？"
          : "工时和岗位描述是否属实？"}
      </b>
      <Field label="星级">
        <select defaultValue="5" name="stars">
          {[5, 4, 3, 2, 1].map((v) => (
            <option key={v} value={v}>
              {v} 星
            </option>
          ))}
        </select>
      </Field>
      <Field label="评价说明（选填）">
        <input name="note" maxLength="200" />
      </Field>
      <div className="actions">
        <button className="smallbtn">提交评价</button>
        <button type="button" onClick={() => set(false)}>
          取消
        </button>
      </div>
    </form>
  );
}
export function Mine() {
  const { s, change } = useApp(),
    apps = s.applications
      .filter((a) => a.student === student)
      .map((a) => ({ a, j: s.jobs.find((j) => j.id === a.job) }))
      .reverse();
  return (
    <section className="page">
      <Heading
        title="我的兼职"
        sub={student + " · 大学城大学 · " + reputation(s, student)}
      >
        <More to="/jobs">去找兼职</More>
      </Heading>
      <h2>周末日程</h2>
      <p className="muted">按具体日期排列，报名与已确认班次均显示。</p>
      <div className="schedule">
        {["周六", "周日"].map((d) => {
          const list = apps
            .filter(
              ({ a, j }) =>
                dayName(j.date) === d &&
                ["待确认", "已确认"].includes(a.status),
            )
            .sort((x, y) =>
              (x.j.date + x.j.start).localeCompare(y.j.date + y.j.start),
            );
          return (
            <div className="panel" key={d}>
              <h3>{d}</h3>
              {list.length ? (
                list.map(({ j, a }) => (
                  <Link className="shift" key={a.id} to={"/jobs/" + j.id}>
                    <b>
                      {j.date.slice(5)}　{j.start}–{j.end}
                    </b>
                    {j.title}
                    <span className="tag">{a.status}</span>
                  </Link>
                ))
              ) : (
                <p>暂无班次</p>
              )}
            </div>
          );
        })}
      </div>
      <h2>报名记录</h2>
      {apps.length ? (
        apps.map(({ j, a }) => (
          <article className="panel record" key={a.id}>
            <div>
              <span className="tag">{a.status}</span>
              <h3>
                <Link to={"/jobs/" + j.id}>{j.title}</Link>
              </h3>
              <p>
                {j.owner} · {j.date} {j.start}–{j.end}
              </p>
            </div>
            {a.status === "已完成" && <Evaluation a={a} />}
            {["待确认", "已确认"].includes(a.status) && new Date(j.date + "T" + j.start) > new Date() && <button className="smallbtn" onClick={() => change((n) => cancelApplication(n, a.id), "报名已取消，名额已释放。")}>取消报名</button>}
          </article>
        ))
      ) : (
        <Empty>还没有报名记录。</Empty>
      )}
    </section>
  );
}
export function Manage() {
  const { s, change } = useApp();
  return (
    <section className="page">
      <Heading
        title="商家后台"
        sub={merchant + " · " + reputation(s, merchant)}
      >
        <Link to="/publish" className="btn">
          发布岗位
        </Link>
      </Heading>
      <h2>我发布的岗位</h2>
      {s.jobs
        .filter((j) => j.owner === merchant)
        .map((j) => {
          const list = s.applications.filter((a) => a.job === j.id);
          return (
            <article className="panel managed" key={j.id}>
              <div className="sectionhead">
                <div>
                  <h3>
                    <Link to={"/jobs/" + j.id}>{j.title}</Link>
                  </h3>
                  <p>
                    {j.date} {j.start}–{j.end} · {j.place}
                  </p>
                </div>
                <span className="tag">
                  剩余 {remaining(s, j)} / {j.capacity} 人
                </span>
                {!j.closed && new Date(j.date + "T" + j.start) > new Date() && <button className="smallbtn" onClick={() => change((n) => closeJob(n, j.id), "岗位已关闭，待确认报名已拒绝。")}>关闭岗位</button>}
                {j.closed && <span className="tag">已关闭</span>}
              </div>
              {list.length ? (
                list.map((a) => (
                  <div className="applicant" key={a.id}>
                    <div>
                      <b>{a.student}</b>　
                      <span className="tag">{a.status}</span>
                      <p>
                        {a.school} · {reputation(s, a.student)}
                      </p>
                    </div>
                    <div className="actions">
                      {(a.status === "待确认"
                        ? [
                            ["确认", "已确认"],
                            ["拒绝", "已拒绝"],
                          ]
                        : a.status === "已确认"
                          ? new Date(j.date + "T" + j.end) <= new Date() ? [["标记完工", "已完成"]] : []
                          : []
                      ).map(([l, v]) => (
                        <button
                          key={v}
                          className="smallbtn"
                          onClick={() =>
                            change(
                              (n) => transition(n, a.id, v),
                              "报名状态已更新。",
                            )
                          }
                        >
                          {l}
                        </button>
                      ))}
                      {a.status === "已完成" && <Evaluation a={a} />}
                    </div>
                  </div>
                ))
              ) : (
                <p className="muted">暂无学生报名</p>
              )}
            </article>
          );
        })}
    </section>
  );
}
