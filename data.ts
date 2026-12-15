export const day = (n = 0) =>
  new Date(Date.now() - 10800000 + n * 86400000).toISOString().slice(0, 10);
export const time = (m: number) =>
  [Math.floor(m / 60), m % 60].map((x) => String(x).padStart(2, "0")).join(":");
export const stamp = (d: string, t: number) =>
  Date.parse(d + "T00:00:00-03:00") + t * 60000;
export const clients = [
  "Lucas Lima",
  "Caio Alves",
  "Pedro Costa",
  "João Silva",
  "Rui Santos",
];
export const service = {
  name: "Corte",
  desc: "Tesoura ou máquina, com acabamento",
  price: 45,
  len: 45,
  on: true,
};
export const staff = {
  name: "André",
  start: 540,
  end: 1200,
  skills: [0, 1, 2],
  on: true,
};
export const config = {
  start: 540,
  end: 1200,
  pause: 720,
  resume: 810,
  step: 30,
  lead: 15,
  limit: 60,
  holiday: "",
};
export const states = [
  "Confirmado",
  "Concluído",
  "Cancelado",
  "Não veio",
  "Bloqueado",
  "Reagendado",
  "Livre",
];
export function entry(
  d = day(),
  t = 540,
  p = 0,
  s = 0,
  c = 0,
  status = 0,
  item = service,
) {
  return { d, t, p, s, c, status, ...item };
}
export type Row = ReturnType<typeof entry>;
export function seed() {
  const services = [
    service,
    {
      ...service,
      name: "Barba",
      desc: "Desenho e alinhamento",
      price: 30,
      len: 30,
    },
    {
      ...service,
      name: "Corte + barba",
      desc: "Atendimento completo",
      price: 70,
      len: 75,
    },
  ];
  return {
    services,
    team: [staff, { ...staff, name: "Diego" }, { ...staff, name: "Bruno" }],
    cfg: config,
    rows: [
      entry(day(-2), 600, 0, 0, 0, 1),
      entry(day(), 540, 0, 0, 2, 1),
      entry(day(), 900, 1, 0, 3, 2),
      entry(day(), 1110, 0, 0, 1),
      entry(day(1), 600, 0, 0, 3),
      entry(day(1), 840, 1, 0, 2),
      entry(day(1), 960, 0, 0, 4, 4),
    ],
  };
}
export type DB = ReturnType<typeof seed>;
export const repo = {
  load: (): DB => JSON.parse(localStorage.manzuka || "null") || seed(),
  save: (db: DB) => (localStorage.manzuka = JSON.stringify(db)),
};
export const busy = (r: Row) => [0, 1, 4].includes(r.status);
export function free(
  db: DB,
  d: string,
  t: number,
  p: number,
  s: number,
  old = -1,
  manual = false,
) {
  const a = db.team[p],
    g = db.cfg,
    b = s < 0 ? { len: g.step, on: true } : db.services[s],
    end = t + b.len;
  return (
    a?.on &&
    b?.on &&
    (s < 0 || a.skills.includes(s)) &&
    d !== g.holiday &&
    stamp(d, t) >= Date.now() + (manual ? 0 : g.lead) * 60000 &&
    t >= Math.max(a.start, g.start) &&
    end <= Math.min(a.end, g.end) &&
    (end <= g.pause || t >= g.resume) &&
    !db.rows.some(
      (r, i) =>
        i !== old &&
        busy(r) &&
        r.d === d &&
        r.p === p &&
        r.t < end &&
        r.t + r.len > t,
    )
  );
}
