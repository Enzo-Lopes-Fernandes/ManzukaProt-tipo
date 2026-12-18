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
  len: 30,
  featured: true,
  estimated: false,
  from: false,
  on: true,
};
export const staff = {
  name: "Manzuka",
  lunchStart: 780,
  lunchEnd: 900,
  start: 540,
  end: 1200,
  skills: Array.from({length:13}, (_, i) => i),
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
  const offer = (name: string, price: number, len: number, extra: Partial<typeof service> = {}) =>
    ({ ...service, name, price, len, desc: "", featured: false, ...extra });
  const services = [
    service,
    offer("Barbaterapia", 40, 30, {featured:true}),
    offer("Corte + Barbaterapia", 85, 45, {featured:true}),
    offer("Corte Premium", 120, 60, {featured:true, desc:"Corte, barbaterapia, limpeza de pele e sobrancelha."}),
    offer("Sobrancelha", 10, 10),
    offer("Barba Express", 30, 20),
    offer("Limpeza facial", 25, 30),
    offer("Hidratação capilar", 25, 20),
    offer("Alinhamento térmico (botox ou selagem)", 100, 0, {from:true, desc:"Preço definido após avaliação do tamanho do cabelo."}),
    offer("Descoloração (nevou ou platinado)", 150, 60, {estimated:true}),
    offer("Luzes/Reflexo", 150, 60, {estimated:true}),
    offer("Corte infantil (até 3 anos)", 50, 45),
    offer("Lavar e secar", 25, 20),
  ];
  return {
    releases: {} as Record<string, number[]>,
    services,
    team: [staff, { ...staff, name: "Francisco", lunchStart:720, lunchEnd:810 }],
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
  load: (): DB => {
    const saved = JSON.parse(localStorage.manzuka || "null") as DB | null;
    if (!saved) return seed();
    if (saved.releases) return saved;
    const updated = seed();
    updated.cfg = saved.cfg;
    // Keep appointment snapshots and indices of older custom services/professionals.
    updated.services.push(...saved.services.slice(3).map(v => ({...service, ...v, featured:false})));
    const serviceId = (i:number) => i < 3 ? i : i + 10;
    updated.team = saved.team.map((person,i) => ({
      ...staff, ...person,
      ...((i < 2) ? {name: updated.team[i].name, lunchStart:updated.team[i].lunchStart,
        lunchEnd:updated.team[i].lunchEnd, skills:[...staff.skills,...person.skills.filter(s=>s>=3).map(serviceId)]}
        : { lunchStart:saved.cfg.pause, lunchEnd:saved.cfg.resume, on:false, skills:person.skills.map(serviceId) })
    }));
    updated.rows = saved.rows.map(row => ({...row,s:serviceId(row.s)}));
    return updated;
  },
  save: (db: DB) => (localStorage.manzuka = JSON.stringify(db)),
};
export const busy = (r: Row) => [0, 1, 4].includes(r.status);
export const priceText = (v: typeof service) => (v.from ? "A partir de " : "") + "R$ " + v.price;
export const duration = (v: typeof service) => v.len ? v.len + " min" + (v.estimated ? " (a confirmar)" : "") : "Duração a confirmar";
export function lunchAllowed(db: DB, d:string, p:number, start:number, end:number) {
  const person = db.team[p];
  const released = db.releases[d + ":" + p] || [];
  for (let minute = Math.max(start,person.lunchStart); minute < Math.min(end,person.lunchEnd); minute++) {
    if (!released.includes(minute)) return false;
  }
  return true;
}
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
    end = t + (b?.len || 0);
  return (
    a?.on &&
    b?.on && b.len > 0 &&
    (s < 0 || a.skills.includes(s)) &&
    d !== g.holiday &&
    stamp(d, t) >= Date.now() + (manual ? 0 : g.lead) * 60000 &&
    t >= Math.max(a.start, g.start) &&
    end <= Math.min(a.end, g.end) &&
    lunchAllowed(db,d,p,t,end) &&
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
