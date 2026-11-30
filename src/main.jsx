import React, { useEffect } from "react";
import { createRoot } from "react-dom/client";
import {
  HashRouter,
  Routes,
  Route,
  Link,
  NavLink,
  useLocation,
  useNavigate,
  Navigate,
} from "react-router-dom";
import { Provider, useApp, JobCard, More, picture } from "./ui";
import { iso, offset, weekday, dayName } from "./data/jobs";
import { closed } from "./model";
import { Board, Detail } from "./Browse";
import { Mine, Manage, Publish } from "./Work";
import "./style.css";
function Home() {
  const { s, change } = useApp(),
    nav = useNavigate(),
    today = iso(new Date()),
    monday = offset(today, -((weekday(today) + 6) % 7));
  const available = s.jobs.filter((j) => !closed(s, j)),
    heroJob = available.find((j) => j.image === "coffee") || available[0],
    count = s.jobs.filter(
      (j) => j.posted >= monday && j.posted <= today,
    ).length;
  function enter(role, path) {
    if (
      change((n) => {
        n.role = role;
      })
    )
      nav(path);
  }
  return (
    <>
      <section className="hero">
        <div className="herotext">
          <h1>
            这个周末，
            <br />
            在校园附近找份兼职。
          </h1>
          <div className="actions">
            <button className="btn" onClick={() => enter("学生", "/jobs")}>
              我想找兼职
            </button>
            <button
              className="btn yellow"
              onClick={() => enter("商家", "/publish")}
            >
              我要招学生
            </button>
          </div>
        </div>
        <div className="heroimage">
          <img src={picture("hero")} alt="校园咖啡店里，店员正在给拿铁拉花" />
          <Link to={heroJob ? "/jobs/" + heroJob.id : "/jobs"}>{heroJob ? heroJob.title + " · " + dayName(heroJob.date) + " " + heroJob.start : "查看岗位"}</Link>
        </div>
      </section>
      <div className="stats">
        <div>
          本周新增岗位 <b>{count}</b>
        </div>
        <div>
          平均时薪{" "}
          <b>
            {available.length
              ? "¥" +
                Math.round(
                  available.reduce((v, j) => v + j.wage, 0) / available.length,
                )
              : "—"}
          </b>
        </div>
      </div>
      <section className="featured">
        <div className="sectionhead">
          <h2>本周可报名</h2>
          <More to="/jobs">全部岗位</More>
        </div>
        <div className="cards">
          {available.slice().sort((a, b) => a.date.localeCompare(b.date) || a.distance - b.distance).slice(0, 3).map((j) => (
            <JobCard key={j.id} j={j} />
          ))}
          {!available.length && <p>当前没有可报名岗位，请稍后再来查看。</p>}
        </div>
      </section>
    </>
  );
}
function Shell() {
  const { s, change } = useApp(),
    nav = useNavigate(),
    { pathname } = useLocation(),
    business = s.role === "商家";
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  function switchRole(role) {
    if (role === s.role) return;
    if (
      change((n) => {
        n.role = role;
      })
    ) {
      if (["/mine", "/manage", "/publish"].includes(pathname))
        nav(role === "商家" ? "/manage" : "/mine");
    }
  }
  return (
    <>
      <header>
        <div className="navwrap">
          <Link className="brand" to="/">
            周末有班
          </Link>
          <nav>
            <NavLink end to="/">
              首页
            </NavLink>
            <NavLink to="/jobs">岗位广场</NavLink>
            {business ? (
              <>
                <NavLink to="/publish">发布岗位</NavLink>
                <NavLink to="/manage">商家后台</NavLink>
              </>
            ) : (
              <NavLink to="/mine">我的兼职</NavLink>
            )}
          </nav>
          <div className="roles" aria-label="切换角色">
            {["学生", "商家"].map((r) => (
              <button
                aria-pressed={r === s.role}
                key={r}
                onClick={() => switchRole(r)}
              >
                {r}
              </button>
            ))}
          </div>
        </div>
      </header>
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/jobs" element={<Board />} />
          <Route path="/jobs/:id" element={<Detail />} />
          <Route
            path="/mine"
            element={business ? <Navigate to="/manage" replace /> : <Mine />}
          />
          <Route
            path="/manage"
            element={business ? <Manage /> : <Navigate to="/mine" replace />}
          />
          <Route
            path="/publish"
            element={business ? <Publish /> : <Navigate to="/jobs" replace />}
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <footer>
        周末有班 <span>校园兼职演示 · 数据仅保存在当前浏览器</span>
      </footer>
    </>
  );
}
createRoot(document.getElementById("root")).render(
  <HashRouter>
    <Provider>
      <Shell />
    </Provider>
  </HashRouter>,
);
