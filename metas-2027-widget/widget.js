// Metas 2027 da Sphera: clientes fechados contra o plano, receita mensal e marcos do ano.
const DOC = "https://claude.ai/artifact/6Ta9aL8SNDrzCyHN5q1RZZ";   // o artifact "Planejamento 2027"
const GOAL = 30, PRICE_EMP = 3000, PRICE_PME = 120, MRR_GOAL = 93600;
const PLAN_EMP = [0, 1, 2, 4, 6, 9, 12, 15, 18, 22, 26, 30];
const PLAN_PME = [1, 2, 4, 6, 8, 10, 13, 16, 19, 23, 27, 30];
const MES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
const MARCOS = [
  "CNPJ, contador, 1ª cobrança", "1ª empresa, WhatsApp na Meta", "2 empresas e 4 PMEs pagando",
  "Streaming, 1º caso real", "6 empresas, régua do Clientes", "9 empresas, 10 PMEs, App Store",
  "Avisa sozinha, Max à venda", "15 empresas, equipe no ar", "18 empresas, 19 PMEs, 2º caso",
  "2ª pessoa, outro ERP", "26 empresas, implantar em 2 sem.", "30 + 30, R$ 93,6 mil/mês",
];
const MEET = [["2027-01-05", "5 jan"], ["2027-04-06", "6 abr"], ["2027-07-06", "6 jul"], ["2027-10-05", "5 out"], ["2027-12-07", "7 dez"]];

const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o }), pill = (label, color, { icon, font = 15, ...o }) => HStack({ spacing: 6, clip: "capsule", ...o }, icon ? Icon(icon, { font: 17, weight: "semibold", color }) : null, t(label, font, "semibold", { color, padding: { trailing: icon ? 4 : 0 } }));
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    main: (label, action, args, o) => Button({ action, args, hidden: o?.hidden }, pill(label, ground, { height: 40, padding: { horizontal: 16 }, background: ink, ...o, hidden: undefined })),
    quiet: (label, action, args, o) => Button({ action, args, hidden: o?.hidden }, pill(label, ink, { height: 32, padding: { horizontal: 12 }, border: { color: { color: ink, opacity: 0.2 }, width: 1 }, ...o, hidden: undefined })),
    root: { containerBackground: { linear: [ground, ground] }, tint: accent, color: ink, lineGap: 3, padding: 4, ...FULL } }; };
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });

const P = (light, dark) => ({ light, dark });
const { t, second, main, root, ground, well, ink, accent, muted } = system({ ground: P("#121214", "#121214"), well: P("#232326", "#232326"), ink: P("#FFFFFF", "#FFFFFF"), gray: P("#FFFFFFB3", "#FFFFFFB3"), accent: P("#FEC394", "#FEC394"), muted: P("#FFFFFF8C", "#FFFFFF8C") });
const TRACK = { color: "#FFFFFF", opacity: 0.15 };
const key = (ms, tz) => new Intl.DateTimeFormat("en-CA", { timeZone: tz }).format(new Date(ms));
const monthIdx = ctx => { const k = key(ctx.now, ctx.timeZone), y = +k.slice(0, 4); return y < 2027 ? -1 : y > 2027 ? 12 : +k.slice(5, 7) - 1; };
const money = v => "R$ " + new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 1 }).format(v / 1000) + " mil";
const mrr = s => s.emp * PRICE_EMP + s.pme * PRICE_PME;
const nextMeet = ctx => { const k = key(ctx.now, ctx.timeZone); return MEET.find(([d]) => d >= k); };
const target = (ctx, plan) => plan[Math.max(0, Math.min(11, monthIdx(ctx)))];
const bump = (ctx, k, by) => { const s = ctx.state; s[k] = Math.max(0, s[k] + by); const d = key(ctx.now, ctx.timeZone); s.log = Object.fromEntries([...Object.entries(s.log).filter(([x]) => x !== d).slice(-59), [d, [s.emp, s.pme]]]); };

widget = {
  layout: 2,
  initialState: { emp: 0, pme: 0, log: {} }, refreshMinutes: 720,
  timeline(ctx) { return midnights(ctx.now); },
  actions: {
    addEmp(ctx) { bump(ctx, "emp", 1); }, subEmp(ctx) { bump(ctx, "emp", -1); },
    addPme(ctx) { bump(ctx, "pme", 1); }, subPme(ctx) { bump(ctx, "pme", -1); },
  },
  leftOut: { small: ["addPme", "subPme"] },
  render(ctx) {
    const f = ctx.family, s = ctx.state, W = ctx.width, H = ctx.height, wide = f === "extraWide";
    const minus = (k, action, label) => Button({ action, hidden: s[k] === 0 }, Icon("minus", { label, font: 17, weight: "semibold", color: ink, width: 32, height: 32, border: { color: "#FFFFFF33", width: 1 }, clip: "circle" }));
    const plus = (action, label) => main("+1", action, undefined, { icon: "plus", height: 32, padding: 0, maxWidth: "infinity", label });
    const bar = (n, goal, w) => Dots({ data: Array.from({ length: GOAL }, (_, j) => (j < n ? 1 : 0)), columns: 15, gap: 0.3, color: accent, empty: TRACK, today: goal > 0 ? goal - 1 : undefined, width: w, height: Math.ceil((w / 19.2) * 2.3), label: n + " de " + GOAL + ", meta do mês " + goal });
    const col = (name, k, plan, w, add, sub) => { const goal = target(ctx, plan); return VStack({ align: "leading", spacing: 0, width: w, maxHeight: f === "medium" ? "infinity" : undefined },
      Link(DOC, VStack({ align: "leading", spacing: 0, width: w }, HStack({ spacing: 4, width: w, height: 18 }, second(name), Spacer({ minLength: 4 }), Icon("flag", { font: 17, color: muted, label: "Meta do mês" }), t(goal, 15, "regular", { color: muted, label: "Meta do mês " + goal })),
      t(s[k] + " de " + GOAL, 28, "bold", { contentTransition: "numericText", accentable: true, minScale: 0.7, height: 34, padding: { top: 2, bottom: 2 } }),
      f === "medium" ? Spacer({ minLength: 0 }) : null,
      bar(s[k], goal, w))),
      HStack({ spacing: 8, padding: { top: 8 }, margin: { leading: -4, bottom: f === "medium" ? -4 : 0 } }, minus(k, sub, "Tirar 1 " + name.toLowerCase()), plus(add, "Mais 1 " + name.toLowerCase()))); };
    const board = w => { const c = (w - 20) / 2; return HStack({ spacing: 20, align: "top", maxHeight: f === "medium" ? "infinity" : undefined }, col("Empresas", "emp", PLAN_EMP, c, "addEmp", "subEmp"), col("PMEs", "pme", PLAN_PME, c, "addPme", "subPme")); };
    const meet = nextMeet(ctx);
    const money2 = w => HStack({ spacing: 8, width: w },
      t(money(mrr(s)) + " de " + money(MRR_GOAL) + "/mês", 15, "semibold", { contentTransition: "numericText", minScale: 0.8, height: 18, maxWidth: "infinity", frameAlign: "leading" }),
      second("Sócios " + (meet ? meet[1] : "—"), 15, { fixedSize: true, height: 18 }));
    if (f === "small") return VStack({ ...root, align: "leading", spacing: 0 },
      second("Empresas 2027"),
      HStack({ spacing: 6, align: "baseline", padding: { top: 2 } }, t(s.emp, 28, "bold", { contentTransition: "numericText", accentable: true, minScale: 0.7 }), second("de " + GOAL, 15, { fixedSize: true })),
      second(s.pme + " de " + GOAL + " PMEs", 15, { padding: { top: 4 } }),
      Spacer({ minLength: 8 }),
      HStack({ spacing: 8, margin: { horizontal: -4, bottom: -4 } }, minus("emp", "subEmp", "Tirar 1 empresa"), main("+1", "addEmp", undefined, { icon: "plus", height: 36, padding: 0, maxWidth: "infinity", label: "Mais 1 empresa" })));

    const room = W - 40;
    if (f === "medium") return VStack({ ...root, align: "leading", spacing: 0 }, board(room));

    const i = monthIdx(ctx), from = Math.max(0, Math.min(12, i));
    const items = MARCOS.map((m, j) => ({ m, j })).slice(from);
    const rowH = wide ? Math.floor((H - 72) / 6) : f === "extraLarge" ? 35 : 33;
    const row = ({ m, j }) => Link(DOC, HStack({ spacing: 12, height: rowH, maxWidth: "infinity", frameAlign: "leading" },
      t(MES[j], 13, "bold", { color: j === i ? ground : ink, background: j === i ? accent : well, cornerRadius: 8, width: 40, height: 26, textAlign: "center" }),
      t(m, 13, "regular", { maxWidth: "infinity", frameAlign: "leading" })));
    const list = items.length ? List({ id: "marcos", spacing: 0 },
      Header({ height: 32 }, t(items.length === 1 ? "Último marco" : items.length + " marcos pela frente", 17, "semibold", { maxWidth: "infinity", frameAlign: "leading", minScale: 0.8 })),
      items.map(row))
      : VStack({ ...FULL, spacing: 6 }, Icon("flag", { font: 20, style: "duotone", color: ink, fill: accent }), second("Plano 2027 encerrado"));
    const chart = h => VStack({ align: "leading", spacing: 6, maxWidth: "infinity", maxHeight: h === "infinity" ? "infinity" : undefined },
      second("Plano de empresas por mês", 13),
      Chart({ type: "bar", data: PLAN_EMP.map((y, j) => ({ x: MES[j], y })), color: accent, highlight: i >= 0 && i < 12 ? i : undefined, barRadius: 3, yAxis: false, axisColor: muted, ...(h === "infinity" ? { maxHeight: h } : { height: h }) }));

    if (wide) { const half = (room - 32) / 2; return HStack({ ...root, spacing: 32, align: "top" },
      VStack({ align: "leading", spacing: 16, width: half, maxHeight: "infinity" }, board(half), Link(DOC, VStack({ align: "leading", spacing: 16, width: half, maxHeight: "infinity" }, money2(half), chart("infinity")))),
      VStack({ width: half, maxHeight: "infinity" }, list)); }
    if (f === "extraLarge") return VStack({ ...root, align: "leading", spacing: 12 }, board(room), Link(DOC, VStack({ align: "leading", spacing: 12, width: room }, money2(room), chart(120))), list);
    return VStack({ ...root, align: "leading", spacing: 12 }, board(room), money2(room), list);
  },
  extraWide: ctx => widget.render(ctx),
  lockScreen: {
    circular: ctx => Gauge({ value: Math.min(ctx.state.emp, GOAL), max: GOAL, valueLabel: String(ctx.state.emp), label: "Empresas", style: "circularCapacity" }),
    rectangular: ctx => VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" },
      Text("Metas 2027", { font: 15, weight: "semibold", lineLimit: 1 }),
      Text(ctx.state.emp + " de 30 empresas", { font: 15, lineLimit: 1, minScale: 0.6 }),
      Text(ctx.state.pme + " de 30 PMEs", { font: 15, lineLimit: 1, minScale: 0.6, color: "secondary" })),
    inline: ctx => Text("Emp " + ctx.state.emp + "/30 · PME " + ctx.state.pme + "/30", { lineLimit: 1 }),
  },
  control: ctx => ({ title: "Nova empresa", value: ctx.state.emp + " de 30", icon: "briefcase", action: "addEmp" }),
};
