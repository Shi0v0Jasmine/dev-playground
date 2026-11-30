import React, { createContext, useContext, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Clock3,
  MapPin,
  Wallet,
  Package,
  BookOpen,
  ClipboardList,
  BriefcaseBusiness,
  ArrowUpRight,
} from "lucide-react";
import { read, key, closed, earnings, remaining, appFor } from "./model";
import { dayName, student } from "./data/jobs";
const Context = createContext(null);
export const useApp = () => useContext(Context);
export function Provider({ children }) {
  const [s, set] = useState(read),
    [message, notify] = useState("");
  useEffect(() => {
    const sync = (e) => {
      if (e.key === key) set(read());
    };
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);
  useEffect(() => {
    if (message) {
      const id = setTimeout(() => notify(""), 6500);
      return () => clearTimeout(id);
    }
  }, [message]);
  function change(fn, msg) {
    try {
      const next = read();
      fn(next);
      localStorage.setItem(key, JSON.stringify(next));
      set(next);
      notify(msg || "");
      return true;
    } catch (error) {
      notify(error.message);
      return false;
    }
  }
  return (
    <Context.Provider value={{ s, change, notify }}>
      {children}
      {message && (
        <div role="status" className="toast">
          {message}
          <button aria-label="关闭提示" onClick={() => notify("")}>
            ×
          </button>
        </div>
      )}
    </Context.Provider>
  );
}
export const picture = (name) =>
  import.meta.env.BASE_URL + "images/" + name + ".webp";
export function JobCard({ j, result }) {
  const { s } = useApp(),
    Icon =
      { 搬运: Package, 家教: BookOpen, 问卷调查: ClipboardList }[j.category] ||
      BriefcaseBusiness;
  return (
    <Link className="jobcard" to={"/jobs/" + j.id}>
      {j.image ? (
        <img src={picture(j.image)} alt="" />
      ) : (
        <div className="picstub">
          <Icon size={34} />
          <small>{j.category}</small>
        </div>
      )}
      <div className="cardcopy">
        <small className="carddate">{j.date} {dayName(j.date)} · {j.start}–{j.end}</small>
        <h3>{j.title}</h3>
        <p className="rate">
          <b>约 ¥{earnings(j)}</b> / 班 · ¥{j.wage}/小时
        </p>
        <small>
          <Clock3 />{j.owner} · 剩余 {Math.max(0, remaining(s, j))} 人
        </small>
        <small>
          <MapPin />
          距演示校区约 {j.distance} km
        </small>
        <small>
          <Wallet />
          {j.settlement}
        </small>
        {closed(s, j) && <em>已截止</em>}
        {appFor(s, j) && <em>{appFor(s, j).status}</em>}
        {result?.score != null && <em>{result.reasons.join("、") || "与已设偏好不符"}</em>}
      </div>
    </Link>
  );
}
export function Heading({ title, sub, children }) {
  return (
    <div className="heading">
      <div>
        <h1>{title}</h1>
        {sub && <p>{sub}</p>}
      </div>
      {children}
    </div>
  );
}
export function Field({ label, children }) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
    </label>
  );
}
export function More({ to, children }) {
  return (
    <Link className="more" to={to}>
      {children}
      <ArrowUpRight size={17} />
    </Link>
  );
}
export function Empty({ children }) {
  return <div className="empty">{children}</div>;
}
