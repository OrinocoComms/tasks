import { useState } from "react";
import { doDate, niceDate, todayStr } from "../lib/logic.js";
import { AreaIcon, Back, Icon } from "../ui.jsx";

// Find any task, subtask or outcome. With nothing typed, shows what was added most recently.
export default function Search({ db }) {
  const [q, setQ] = useState("");
  const term = q.trim().toLowerCase();
  const hit = (x) => [x.title, x.description].some((t) => t && t.toLowerCase().includes(term));

  const areaOf = (id) => db.areas.find((a) => a.id === id);
  const where = (i) => {
    const parent = i.parent_id && db.items.find((p) => p.id === i.parent_id);
    const outcome = db.outcomes.find((o) => o.id === (i.outcome_id || parent?.outcome_id));
    const area = areaOf(i.area_id || parent?.area_id);
    const d = doDate(i);
    const when = i.done ? "Done" : d ? (d < todayStr() ? "Today (overdue)" : niceDate(d)) : "No date";
    const home = parent ? `Part of ${parent.title}` : outcome ? outcome.title : area ? area.name : "Unallocated";
    return { when, home, icon: area?.icon };
  };

  let tasks, outcomes;
  if (term) {
    tasks = db.items.filter(hit).sort((a, b) => Number(a.done) - Number(b.done) || b.created_at.localeCompare(a.created_at)).slice(0, 40);
    outcomes = db.outcomes.filter(hit);
  } else {
    tasks = [...db.items].filter((i) => !i.done).sort((a, b) => b.created_at.localeCompare(a.created_at)).slice(0, 10);
    outcomes = [];
  }

  return (
    <div className="page">
      <div className="topbar" style={{ gap: 6 }}>
        <Back />
        <div style={{ flex: 1, position: "relative" }}>
          <span style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", display: "grid", color: "var(--faint)" }}><Icon name="search" size={17} /></span>
          <input className="input" type="search" autoFocus placeholder="Search tasks and outcomes" value={q} onChange={(e) => setQ(e.target.value)}
            aria-label="Search" style={{ paddingLeft: 36, minHeight: 44 }} />
        </div>
      </div>
      <div className="scroll" style={{ padding: "8px 20px 120px", gap: 12 }}>
        {outcomes.length > 0 && (
          <section className="panel">
            <div className="kicker" style={{ padding: "14px 16px 4px" }}>Outcomes</div>
            {outcomes.map((o, n) => {
              const area = areaOf(o.area_id);
              return (
                <a key={o.id} href={`#/outcome/${o.id}`} className="result" style={{ borderTop: n ? "1px solid var(--line2)" : 0 }}>
                  {area ? <AreaIcon icon={area.icon} size={24} /> : <span style={{ width: 24 }} />}
                  <span className="rt"><span>{o.title}</span><span className="small">{o.achieved_at ? "Achieved" : area ? area.name : "No area"}</span></span>
                </a>
              );
            })}
          </section>
        )}
        <section className="panel">
          <div className="kicker" style={{ padding: "14px 16px 4px" }}>{term ? "Tasks" : "Recently added"}</div>
          {tasks.length === 0 && <div className="empty">{term ? "Nothing matches." : "Nothing yet."}</div>}
          {tasks.map((i, n) => {
            const w = where(i);
            return (
              <a key={i.id} href={`#/task/${i.id}`} className="result" style={{ borderTop: n ? "1px solid var(--line2)" : 0, opacity: i.done ? 0.55 : 1 }}>
                {w.icon ? <AreaIcon icon={w.icon} size={24} /> : <span style={{ width: 24 }} />}
                <span className="rt">
                  <span style={{ textDecoration: i.done ? "line-through" : "none" }}>{i.title}</span>
                  <span className="small">{w.when} · {w.home}</span>
                </span>
              </a>
            );
          })}
        </section>
      </div>
    </div>
  );
}
