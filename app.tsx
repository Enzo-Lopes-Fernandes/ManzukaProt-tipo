import "./theme.css";
import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  House,
  CalendarPlus,
  CalendarDays,
  User,
  Scissors,
  ChevronRight,
  Eye, EyeOff, Check,
  ArrowLeft,
  Users,
  Settings,
  Clock,
  MapPin,
  CheckCircle,
  Plus,
  Menu,
} from "lucide-react";
import {
  day,
  time,
  stamp,
  clients,
  service,
  staff,
  states,
  entry,
  seed,
  repo,
  busy,
  free, priceText, duration, lunchAllowed,
  Row,
} from "./data";

const date = (d: string) =>
  new Date(d + "T12:00").toLocaleDateString("pt-BR", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
const range = (a: number, b: number, k = 1) =>
  Array.from(
    { length: Math.max(0, Math.ceil((b - a) / k)) },
    (_, i) => a + i * k,
  );
let db = repo.load(),
  role = 0,
  page = 0,
  s = 0,
  p = -1,
  d = day(),
  t = -1,
  c = 0,
  old = -1,
  filter = -1,
  query = "",
  login = "",
  toast = "",
  timer: any,
  edit = -1,
  draft: any,
  selected = -1;
const labels = [
  "Início",
  "Agendar",
  "Meus horários",
  "Perfil",
  "Agenda",
  "Serviços",
  "Equipe",
  "Clientes",
  "Ajustes",
  "Profissional",
  "Data e horário",
  "Identificação",
  "Confira a reserva",
  "Reserva confirmada",
  "Minha conta",
  "Informações",
  "Detalhes",
];
const icons = [
  House,
  CalendarPlus,
  CalendarDays,
  User,
  CalendarDays,
  Scissors,
  Users,
  Users,
  Settings,
];
const accounts = [
  { label: "Cliente", email: "cliente@manzuka.test", password: "Cliente123!" },
  { label: "Barbeiro", email: "barbeiro@manzuka.test", password: "Barbeiro123!" },
  { label: "Administrador", email: "admin@manzuka.test", password: "Admin123!" },
  { label: "Francisco", email: "francisco@manzuka.test", password: "Francisco123!" },
];
let signedIn = false;
function App() {
  const [error, setError] = useState("");
  const [visible, setVisible] = useState(false);
  const [recovery, setRecovery] = useState(false);
  const [requested, setRequested] = useState(false);
  const [preferred, setPreferred] = useState(0);
  const [, refreshClock] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => refreshClock(value => value + 1), 60000);
    return () => clearInterval(timer);
  }, []);
  function exitDemo() {
    signedIn = false;
    login = "";
    p = -1;
    go(0);
  }

  const [, render] = useState(0),
    update = () => render((x) => x + 1);
  const { team, services, rows, cfg: g } = db,
    worker = role > 0,
    nav = role === 2 ? [0, 4, 5, 6, 7, 8] : worker ? [0, 4] : [0, 1, 2, 3];
  function go(i: number) {
    toast = "";
    page = i;
    edit = -1;
    query = "";
    update();
    window.scrollTo(0, 0);
  }
  function message(m: string) {
    toast = m;
    update();
    clearTimeout(timer);
    timer = setTimeout(() => {
      toast = "";
      update();
    }, 2500);
  }
  function save(i: number) {
    repo.save(db);
    go(i);
    message("Alterações salvas");
  }
  function start(i = -2, j = -1) {
    old = j;
    c = rows[j]?.c ?? (worker ? 1 : 0);
    t = -1;
    if (!worker || d < day()) d = day();
    if (!worker) p = -1;
    s = i;
    go(i === -2 ? 1 : i === -1 ? 10 : 9);
  }
  const btn = (name: string, click: () => void, cls = "", disabled = false) => (
    <button key={name} className={cls} disabled={disabled} onClick={click}>
      {name}
    </button>
  );
  const indices = team.map((_, i) => i).filter((i) => p < 0 || i === p);
  const available = (v: number) =>
    indices.find((i) => free(db, d, v, i, s, old, worker));
  const times = range(g.start, g.end, g.step);
  const slots = page === 10 ? times.filter((v) => available(v) != null) : [];
  const prof = page === 12 ? p : (available(t) ?? p);
  const item =
    s < 0
      ? { ...service, name: "Bloqueio", price: 0, len: g.step }
      : services[s];
  const summary = (r: Row) => (
    <article>
      <small>
        {date(r.d)} • {time(r.t)} – {time(r.t + r.len)}
      </small>
      <h2>{r.name}</h2>
      {team[r.p]?.name} · {duration(r)}
      {r.s >= 0 && (
        <p>
          {priceText(r)} · Pagamento presencial
          <br />
          {clients[r.c]}
        </p>
      )}
    </article>
  );
  function book() {
    if (page !== 12) return;
    const fresh = repo.load();
    if (
      prof < 0 ||
      !free(fresh, d, t, prof, s, old, worker) ||
      (old >= 0 && fresh.rows[old].status !== 0)
    ) {
      db = fresh;
      t = -1;
      go(10);
      return message("Escolha outro horário");
    }
    db = fresh;
    if (old >= 0) db.rows[old].status = 5;
    db.rows.push(entry(d, t, prof, s, c, s < 0 ? 4 : 0, item));
    p = prof;
    filter = -1;
    repo.save(db);
    go(worker ? 4 : 13);
  }
  const dayOffset = Math.round((stamp(d, 0) - stamp(day(), 0)) / 86400000);
  const weekOffset = Math.floor(dayOffset / 7) * 7;
  function selectDate(value: string) {
    d = value;
    t = -1;
    update();
  }
  const calendar = (
    <>
      <label>
        Data
        <input
          type="date"
          min={worker ? "" : day()}
          value={d}
          onChange={(e) => {
            if (e.target.value && (worker || e.target.value >= day())) {
              selectDate(e.target.value);
            }
          }}
        />
      </label>
      <div className="week-tools">
        <button aria-label="Semana anterior" disabled={!worker && weekOffset <= 0} onClick={() => selectDate(day(dayOffset - 7))}><ArrowLeft /></button>
        <strong>{date(day(weekOffset))} – {date(day(weekOffset + 6))}</strong>
        <button aria-label="Próxima semana" onClick={() => selectDate(day(dayOffset + 7))}><ArrowLeft style={{transform:"rotate(180deg)"}} /></button>
      </div>
      <section className="days">
        {range(weekOffset, weekOffset + 7).map((i) => (
          <button
            key={i}
            className={d === day(i) ? "active" : ""}
            onClick={() => {
              selectDate(day(i));
            }}
          >
            {i ? date(day(i)).slice(0, 3) : "Hoje"}
            <strong>{day(i).slice(-2)}</strong>
          </button>
        ))}
      </section>
    </>
  );
  const catalog = services.map(
    (v, i) =>
      v.on &&
      (s !== -3 || page === 0 || team[p]?.skills.includes(i)) && (
        <button
          className="row"
          key={i}
          disabled={!v.len}
          onClick={() => {
            if (s === -3 && !worker) {
              s = i;
              go(10);
            } else start(i);
          }}
        >
          <i>
            <Scissors />
          </i>
          <span>
            {v.name}
            <sub>
              {duration(v)}{page === 1 && " · " + v.desc}
            </sub>
          </span>
          {priceText(v)}
          <ChevronRight />
        </button>
      ),
  );
  const people = team.map(
    (v, i) =>
      v.on &&
      (role !== 1 || i === p) &&
      (page !== 9 || v.skills.includes(s)) && (
        <button
          className="row"
          key={i}
          onClick={() => {
            p = i;
            if (page === 9) go(10);
            else {
              s = -3;
              p = i;
              old = -1;
              c = 0;
              d = day();
              t = -1;
              go(1);
            }
          }}
        >
          <i>{v.name[0]}</i>
          <span>
            {v.name}
            <sub>Barbeiro</sub>
          </span>
          <ChevronRight />
        </button>
      ),
  );
  const minute = Math.floor((Date.now() - stamp(day(), 0)) / 60000);
  const isOpen = day() !== g.holiday && minute >= g.start && minute < g.end;
  const status = <span className={"shop-status" + (isOpen ? " open" : "")}>{isOpen ? "Aberto agora" : "Fechado agora"}</span>;
  const info = (
    <article className="shop-info">
      <h2>Manzuka Barbershop</h2>
      {page === 15 && status}
      <p><Clock /> {time(g.start)} às {time(g.end)}</p>
      <div className="contact-links">
        <a href="https://www.google.com/maps/search/?api=1&query=Manzuka+Barbershop+São+Luís+MA" target="_blank" rel="noreferrer"><MapPin /> Maps</a>
        <button onClick={() => message("Número do WhatsApp ainda não informado.")}>
          <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M21 11.6a9 9 0 0 1-13.2 8L3 21l1.4-4.7A9 9 0 1 1 21 11.6Z"/><path fill="currentColor" stroke="none" d="M8 6.9c-.6 0-1.3.7-1.2 1.9.2 3.5 5.2 8.5 8.7 7.5.8-.2 1.4-1 1.3-1.9l-2.5-1.3-1.1 1c-1.5-.5-3-1.9-3.7-3.3l.9-1.1-1.2-2.8Z"/></svg> WhatsApp
        </button>
        <button onClick={() => message("Perfil do Instagram ainda não informado.")}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.3" cy="6.8" r="1" fill="currentColor" stroke="none"/></svg> Instagram</button>
      </div>
    </article>
  );
  const homeService = services[preferred]?.on ? preferred : services.findIndex(v => v.on);
  const serviceGrid = (featured:boolean) => (
              <div className="service-grid">
                {services.map((v, i) => v.on && v.featured === featured && (
                  <button key={i} aria-pressed={homeService === i} onClick={() => setPreferred(i)}>
                    <img alt="" src={"/" + (["corte", "barba", "combo"][i] || "corte") + ".jpg"} />
                    <span>{v.name}<sub>{duration(v)} · {priceText(v)}</sub></span>{homeService === i && <Check aria-hidden="true" />}
                  </button>
                ))}
              </div>
  );
  function nextSlots() {
    const upcoming = [];
    for (let offset = 0; offset < 60 && upcoming.length < 3; offset++) {
      const dateKey = day(offset);
      for (const minute of times) {
        if (homeService < 0) break;
        const barber = team.findIndex((_, i) => free(db, dateKey, minute, i, homeService));
        if (barber < 0) continue;
        upcoming.push(<button key={dateKey + minute} onClick={() => {
          start(homeService);
          d = dateKey;
          p = barber;
          t = minute;
          go(10);
        }}><strong>{time(minute)}</strong><span>{offset ? date(dateKey) : "Hoje"} · {team[barber].name}</span></button>);
        if (upcoming.length === 3) break;
      }
    }
    return upcoming.length ? upcoming : <p>Nenhum horário disponível para agendamento.</p>;
  }
  const sorted = rows
    .map((r, j) => ({ ...r, j }))
    .sort((a, b) => stamp(a.d, a.t) - stamp(b.d, b.t));
  const future = (r: Row) => !r.status && stamp(r.d, r.t) > Date.now();
  const card = (r: (typeof sorted)[number]) => (
    <button
      key={r.j}
      data-state={r.status === 4 ? "blocked" : r.status === 0 ? "booked" : "history"}
      className="row"
      onClick={() => {
        selected = r.j;
        go(16);
      }}
    >
      <small>{time(r.t)}</small>
      <span>
        {worker && r.s >= 0 ? clients[r.c] + " · " : ""}
        {r.name}
        <sub>
          {date(r.d)} · {team[r.p].name} · {duration(r)}{r.s >= 0 && " · " + priceText(r)}
        </sub>
        <sub>{states[r.status]}</sub>
      </span>
      <ChevronRight />
    </button>
  );
  function history(id: number) {
    const list = sorted.filter((r) => r.c === id && r.s >= 0);
    return [true, false].map((b) => {
      const a = list.filter((r) => future(r) === b);
      return (
        <div key={String(b)}>
          <h3>{b ? "Próximos horários" : "Histórico"}</h3>
          {a.length ? (
            (b ? a : a.reverse()).map(card)
          ) : (
            <p>Nenhum atendimento.</p>
          )}
        </div>
      );
    });
  }
  const pick = (
    label: string,
    options: string[],
    value: number,
    set: (n: number) => void,
    all = false,
  ) => (
    <label>
      {label}
      <select
        value={value}
        onChange={(e) => {
          set(+e.target.value);
          update();
        }}
      >
        {all && <option value="-1">Todos</option>}
        {options.map((x, i) => (
          <option key={i} value={i}>
            {x}
          </option>
        ))}
      </select>
    </label>
  );
  const chooser = role === 1 ? <p>{team[p]?.name}</p> : pick(
    "Profissional",
    team.map((a) => a.name),
    p,
    (n) => (p = n),
    role === 2,
  );
  const today = sorted.filter((r) => indices.includes(r.p) && r.d === day()),
    next = sorted.find((r) => indices.includes(r.p) && future(r));
  const open = (i: number, v: number) => free(db, day(), v, i, -1, -1, true);
  const capacity = indices.flatMap((i) =>
    range(g.start, g.end)
      .filter(
        (v) =>
          team[i].on &&
          day() !== g.holiday &&
          v >= team[i].start &&
          v < team[i].end &&
          lunchAllowed(db, day(), i, v, v + 1),
      )
      .map((v) =>
        today.some((r) => busy(r) && r.p === i && r.t <= v && v < r.t + r.len),
      ),
  );
  const r = rows[selected];
  function change(status: number) {
    if (confirm("Confirmar alteração deste horário?")) {
      r.status = status;
      save(worker ? 4 : 2);
    }
  }
  const names: Record<string, string> = {
    featured:"Serviço em destaque", estimated:"Duração estimada (a confirmar)", from:"Preço a partir de",
    lunchStart:"Início do almoço", lunchEnd:"Fim do almoço",
    name: "Nome",
    desc: "Descrição",
    price: "Preço (R$)",
    len: "Duração em minutos (0 = a confirmar)",
    start: "Início",
    end: "Fim",
    pause: "Início da pausa",
    resume: "Fim da pausa",
    step: "Grade (min)",
    lead: "Antecedência (min)",
    limit: "Prazo para cancelar (min)",
    holiday: "Feriado",
    on: "Ativo",
  };
  const list = page === 5 ? services : team;
  function form() {
    return (
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (
            draft.start >= draft.end || draft.lunchStart > draft.lunchEnd ||
            draft.pause > draft.resume ||
            (draft.name !== undefined && !draft.name.trim())
          )
            return message("Confira o nome e os horários");
          if (page === 8) db.cfg = draft;
          else list[edit] = draft;
          save(page);
        }}
      >
        {Object.keys(draft).filter(k => page !== 8 || !["pause","resume"].includes(k)).map((k) => {
          const type = ["start", "end", "pause", "resume","lunchStart","lunchEnd"].includes(k)
            ? "time"
            : k === "holiday"
              ? "date"
              : typeof draft[k] === "number"
                ? "number"
                : typeof draft[k] === "boolean"
                  ? "checkbox"
                  : "text";
          return k === "skills" ? (
            <fieldset key={k}>
              <legend>Serviços</legend>
              {services.map((a, i) => (
                <label key={i}>
                  <input
                    type="checkbox"
                    checked={draft.skills.includes(i)}
                    onChange={(e) => {
                      draft.skills = e.target.checked
                        ? [...draft.skills, i]
                        : draft.skills.filter((n: number) => n !== i);
                      update();
                    }}
                  />
                  {a.name}
                </label>
              ))}
            </fieldset>
          ) : (
            <label key={k}>
              {names[k]}
              <input
                type={type}
                required={type !== "checkbox" && !["on", "holiday", "desc"].includes(k)}
                min={k === "step" ? 5 : 0}
                max={k === "step" ? 180 : undefined}
                defaultChecked={type === "checkbox" ? draft[k] : undefined}
                defaultValue={type === "checkbox" ? undefined : type === "time" ? time(draft[k]) : draft[k]}
                onChange={(e) => {
                  const v = e.target.value;
                  draft[k] =
                    type === "time"
                      ? +v.slice(0, 2) * 60 + +v.slice(3)
                      : type === "number"
                        ? +v
                        : type === "checkbox"
                          ? e.target.checked
                          : v;
                }}
              />
            </label>
          );
        })}
        <button className="primary">Salvar</button>
      </form>
    );
  }
  function enter(i: number) {
    setVisible(false);
    setPreferred(0);
    signedIn = true;
    login = accounts[i].email;
    setError("");
    c = 0;
    old = -1;
    selected = -1;
    s = 0;
    t = -1;
    role = i === 3 ? 1 : i;
    p = role === 1 ? (i === 3 ? 1 : 0) : -1;
    d = day();
    filter = -1;
    go(0);
  }
  function lunchPanel(i:number) {
    const person = team[i];
    const key = d + ":" + i;
    const toggle = (start:number,end:number) => {
      const fresh = repo.load();
      const released = new Set(fresh.releases[key] || []);
      const closing = lunchAllowed(fresh,d,i,start,end);
      for(let m=start;m<end;m++) {
        if (closing) released.delete(m); else released.add(m);
      }
      fresh.releases[key] = [...released];
      repo.save(fresh);
      db = fresh;
      update();
    };
    if (person.lunchEnd <= person.lunchStart) return null;
    const all = lunchAllowed(db,d,i,person.lunchStart,person.lunchEnd);
    return <article className="lunch-panel"><h3>Almoço · {time(person.lunchStart)} – {time(person.lunchEnd)}</h3>
      <p>{person.name} · {date(d)}</p>
      <button disabled={d < day()} onClick={() => toggle(person.lunchStart,person.lunchEnd)}>{all ? "Fechar intervalo inteiro" : "Liberar intervalo inteiro"}</button>
      <details><summary>Horários específicos · opção em avaliação</summary>
        {range(person.lunchStart,person.lunchEnd,g.step).map(start => {
          const end = Math.min(start+g.step,person.lunchEnd);
          const released = lunchAllowed(db,d,i,start,end);
          return <button key={start} disabled={d < day()} className={released ? "active" : ""} aria-pressed={released} onClick={() => toggle(start,end)}>
            {time(start)} – {time(end)} · {released ? "Liberado" : "Fechado"}</button>;
        })}
      </details></article>;
  }
  function view() {
    switch (page) {
      case 0:
        return worker ? (
          <>
            {role === 2 && chooser}
            <p className="dashboard-date">{date(day())}</p>
            <article className="next-visit">
              <small>Próximo atendimento</small>
              {next ? <>
                <h2>{clients[next.c]}</h2>
                <strong>{time(next.t)} – {time(next.t + next.len)}</strong>
                <p>{date(next.d)} · {next.name} · {duration(next)} · {priceText(next)}{role === 2 && " · " + team[next.p].name}</p>
                {btn("Ver detalhes", () => { selected = next.j; go(16); })}
              </> : <p>Nenhum atendimento agendado para os próximos horários.</p>}
            </article>
            <section className="metrics">
              {Object.entries({
                Agendados: today.filter((a) => busy(a) && a.s >= 0).length,
                Concluídos: today.filter((a) => a.status === 1).length,
                Restantes: today.filter(a => a.s >= 0 && a.status === 0).length,
                Cancelados: today.filter((a) => a.status === 2).length,
                "Horários livres": indices.reduce(
                  (n, i) => n + times.filter((v) => open(i, v)).length,
                  0,
                ),
                Ocupação:
                  Math.round(
                    (capacity.filter(Boolean).length * 100) /
                      (capacity.length || 1),
                  ) + "%",
                Disponíveis: indices.filter((i) =>
                  times.some((v) => open(i, v)),
                ).length,
              }).map(([k, v]) => (
                <article key={k} data-metric={k}>
                  <strong>{v}</strong>
                  {k}
                </article>
              ))}
            </section>
            {btn(
              "Abrir agenda",
              () => {
                d = next?.d || day();
                go(4);
              },
              "primary",
            )}
          </>
        ) : (
          <>
            <section className="hero">
              {status}
              <h1>Seu corte,<br />no seu horário<span>.</span></h1>
              <button className="primary" onClick={() => start()}>Agendar horário ↗</button>
            </section>
            <section id="servicos" className="booking-panel">
              <h2>Escolha os serviços</h2>
              {serviceGrid(true)}
              <details><summary>Outros serviços</summary>{serviceGrid(false)}</details>
            </section>
            <section className="booking-panel"><h2>Horários disponíveis</h2>
              {homeService >= 0 && <p>{services[homeService].name} · {duration(services[homeService])} · {priceText(services[homeService])}</p>}
              {services[homeService]?.desc && <p>{services[homeService].desc}</p>}
              <div className="upcoming">{homeService >= 0 && !services[homeService].len ? <p>Agendamento após avaliação da duração.</p> : nextSlots()}</div>
              {services[homeService]?.len > 0 && btn("Ver outras datas e profissionais", () => start(homeService), "more-times")}
            </section>
            {info}
          </>
        );
      case 1:
        return (
          <>
            {s === -3 && <p>Com {team[p]?.name}</p>}
            {catalog.filter((_, i) => services[i].featured)}
            <details><summary>Outros serviços</summary>{catalog.filter((_, i) => !services[i].featured)}</details>
          </>
        );
      case 9:
        return (
          <>
            {role !== 1 && btn(
              "Qualquer profissional disponível",
              () => {
                p = -1;
                go(10);
              },
              "primary",
            )}
            {people}
          </>
        );
      case 10:
        return (
          <>
            <p>
              {item.name} · {duration(item)} ·{" "}
              {team[p]?.name || "Qualquer profissional"}
            </p>
            {calendar}
            {!slots.length && (
              <p>Sem horários disponíveis. Escolha outra data.</p>
            )}
            {["Manhã", "Tarde", "Noite"].map((a, i) => (
              <div key={a}>
                <h3>{a}</h3>
                <section className="time-grid">
                  {times
                    .filter((v) => (v < 720 ? 0 : v < 1080 ? 1 : 2) === i)
                    .map(v => {
                      const barber = available(v);
                      return <button key={v} disabled={barber == null} aria-pressed={t === v && barber != null}
                        className={v === t ? "active" : ""} onClick={() => { t = v; update(); }}>
                        <span>{time(v)}</span><sub>{barber == null ? "Indisponível" : team[barber].name}</sub>
                      </button>;
                    })}
                </section>
              </div>
            ))}
            <footer>
              {btn(
                t < 0 ? "Selecione um horário" : "Continuar · " + time(t),
                () => {
                  p = prof;
                  go(12);
                },
                "primary",
                !slots.includes(t),
              )}
            </footer>
          </>
        );
      case 12:
        return (
          <>
            {worker &&
              s >= 0 &&
              pick("Cliente", clients, c, (n) => (c = n))}
            {summary(entry(d, t, prof, s, c, 0, item))}
            <footer>
              {btn(
                s < 0 ? "Confirmar bloqueio" : "Confirmar reserva",
                book,
                "primary",
              )}
            </footer>
          </>
        );
      case 13:
        return (
          <>
            <CheckCircle size={48} />
            {summary(rows.at(-1)!)}
            {btn("Meus horários", () => go(2), "primary")}
            {btn("Sobre a barbearia", () => go(15))}
            {btn("Voltar ao início", () => go(0))}
          </>
        );
      case 15:
        return info;
      case 2:
        return (
          <>
            {history(0)}
            {btn("Novo agendamento", () => start(), "primary")}
          </>
        );
      case 3:
        return (
          <>
            <h2>{clients[0]}</h2>
            <p>{login}</p>
            {btn("Sair", () => {
              exitDemo();
            })}
            {history(0)}
          </>
        );
      case 4:
        return (
          <>
            {chooser}
            {calendar}
            {pick("Status", states, filter, (n) => (filter = n), true)}
            <div className="agenda-actions">
            {btn("+ Atendimento manual", () => start(), "primary")}
            {btn("Bloquear horário", () => start(-1))}
            </div>
            {indices.map((i) => {
              const a = sorted.filter(
                (x) =>
                  x.d === d && x.p === i && (filter < 0 || x.status === filter),
              );
              return (
                <div className="agenda-timeline" key={i}>
                  <h2>{team[i].name}</h2>
                  {lunchPanel(i)}
                  {[...new Set([...times, ...a.map((x) => x.t)])]
                    .sort((a, b) => a - b)
                    .map((v) => (
                      <React.Fragment key={v}>
                        {a.filter((x) => x.t === v).map(card)}
                        {(filter < 0 || filter === 6) &&
                          free(db, d, v, i, -1, -1, true) && (
                            <p className="free-row"><time>{time(v)}</time><span>Livre</span></p>
                          )}
                      </React.Fragment>
                    ))}
                </div>
              );
            })}
          </>
        );
      case 16: {
        const allowed =
          worker || stamp(r.d, r.t) >= Date.now() + g.limit * 60000;
        return (
          <>
            {summary(r)}
            <h3>{states[r.status]}</h3>
            {r.status === 0 ? (
              <>
                {worker && (
                  <>
                    {btn("Concluir", () => change(1), "primary")}
                    {btn("Não compareceu", () => change(3))}
                  </>
                )}
                {allowed ? (
                  <>
                    {btn("Reagendar", () => start(r.s, selected))}
                    {btn("Cancelar reserva", () => change(2))}
                  </>
                ) : (
                  <p>Prazo para alterações encerrado.</p>
                )}
              </>
            ) : r.status === 4 ? (
              btn("Desbloquear", () => change(2))
            ) : (
              r.s >= 0 && btn("Agendar novamente", () => start(r.s))
            )}
          </>
        );
      }
      case 5:
      case 6:
        return edit >= 0 ? (
          form()
        ) : (
          <>
            {[...list, null].map((x, i) =>
              btn(
                x ? x.name + (x.on ? "" : " · Inativo") : "+ Cadastrar",
                () => {
                  edit = i;
                  draft = { ...(x || (page === 5 ? service : staff)) };
                  update();
                },
              ),
            )}
          </>
        );
      case 7:
        return (
          <>
            <label>
              Buscar cliente
              <input
                value={query}
                onChange={(e) => {
                  query = e.target.value;
                  update();
                }}
              />
            </label>
            {clients.map(
              (x, i) =>
                x.toLowerCase().includes(query.toLowerCase()) && (
                  <details key={i}>
                    <summary>{x}</summary>
                    {"cliente" + i + "@example.org"}
                    {history(i)}
                  </details>
                ),
            )}
          </>
        );
      case 8:
        return form();
      case 14:
        return (
          <>
            <p>{login}</p>
            {btn("Sair da conta", exitDemo)}
            {role === 2 && btn("Restaurar dados originais", () => {
              if (confirm("Restaurar os dados originais e descartar as alterações?")) {
                db = seed();
                repo.save(db);
                exitDemo();
              }
            })}
          </>
        );
    }
  }
  if (!signedIn)
    return (
      <main className="gate">
        <div className="cover">
          <img src="/logo.webp" alt="Manzuka Barbershop" />
        </div>
        <div className="panel">
          <h1>{recovery ? "Recuperar senha" : "Entrar na Manzuka"}</h1>
          <form onSubmit={(event) => {
            event.preventDefault();
            if (recovery) { setRequested(true); return; }
            const data = new FormData(event.currentTarget);
            const email = String(data.get("email")).trim().toLowerCase();
            const index = accounts.findIndex(account =>
              account.email === email && account.password === data.get("password"));
            if (index < 0) setError("E-mail ou senha incorretos.");
            else enter(index);
          }}>
            <label>E-mail<input type="email" name="email" autoComplete="username" required /></label>
            {!recovery && <>
              <label htmlFor="password">Senha</label>
              <div className="password-field"><input id="password" type={visible ? "text" : "password"} name="password" autoComplete="current-password" required />
                <button type="button" aria-label={visible ? "Ocultar senha" : "Mostrar senha"} aria-pressed={visible} onClick={() => setVisible(!visible)}>{visible ? <EyeOff /> : <Eye />}</button>
              </div>
              <button type="button" className="auth-link" onClick={() => { setRecovery(true); setError(""); setVisible(false); }}>Esqueci minha senha</button>
            </>}
            {requested && <p role="status">Solicitação simulada. Nenhum e-mail foi enviado e sua senha continua a mesma.</p>}
            {error && <p role="alert">{error}</p>}
            <button className="primary" type="submit">{recovery ? "Solicitar recuperação" : "Entrar"}</button>
          </form>
          {recovery ? <button className="auth-link" onClick={() => { setRecovery(false); setRequested(false); }}>Voltar ao login</button> : <button className="google-login" onClick={() => enter(0)}><img src="/google.webp" alt="" />Continuar com Google</button>}
        </div>
      </main>
    );
  return (
    <>
      <header id="top" className={!worker && page === 0 ? "landing-header" : undefined}>
        <img src="/logo.webp" alt="Manzuka Barbershop" />
        {!worker && page === 0 && <div className="landing-links"><a href="#top">Início</a><a href="#servicos">Serviços</a><button onClick={() => go(15)}>Localização</button></div>}
        {!worker && page === 0 && <button className="bookings" aria-label="Meus agendamentos" onClick={() => go(2)}><CalendarDays/><span>Meus agendamentos</span></button>}
        <button aria-label="Menu da conta" onClick={() => go(14)}>
          <Menu />
        </button>
      </header>
      <main>
        {(page > 0 || worker) && (
          <h1>
            {page > 0 && (
              <button
                aria-label="Voltar"
                onClick={() =>
                  go(
                    edit >= 0
                      ? page
                      : page === 16
                        ? worker
                          ? 4
                          : 2
                        : page === 9
                          ? 1
                          : page === 10 && s >= 0
                            ? 9
                            : page === 11
                              ? 10
                              : page === 12
                                ? 10
                                : 0,
                  )
                }
              >
                <ArrowLeft />
              </button>
            )}
            {page
              ? labels[page]
              : role === 1
                ? "Olá, " + team[p]?.name
                : "Visão geral"}
          </h1>
        )}
        {view()}
      </main>
      {![10, 12].includes(page) && (
        <nav>
          {nav.map((i) => {
            const Icon = icons[i];
            return (
              <button
                key={i}
                className={page === i ? "current" : ""}
                onClick={() => {
                  if (i === 8) draft = { ...g };
                  i === 1 ? start() : go(i);
                }}
              >
                <Icon />
                {i === 8 ? "Ajustes" : labels[i]}
              </button>
            );
          })}
        </nav>
      )}
      {toast && <output>{toast}</output>}
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);

