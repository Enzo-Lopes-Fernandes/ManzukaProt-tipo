const { chromium } = require("playwright-core"),
  sharp = require("sharp"),
  fs = require("fs");
(async () => {
  const b = await chromium.launch({ channel: "chrome" }),
    p = await b.newPage();
  p.on("pageerror", console.error);
  p.on("console", (m) => {
    if (m.type() === "error") console.log(m.text());
  });
  p.setDefaultTimeout(10000);
  let shots = [];
  const click = (x) => p.getByText(x, { exact: true }).first().click();
  async function signIn(name, password = name + "123!") {
    await p.getByLabel("E-mail", {exact:true}).fill(name.toLowerCase() + "@manzuka.test");
    await p.getByLabel("Senha", {exact:true}).fill(password);
    await click("Entrar");
  }
  for (let width of [360, 375, 390, 414, 430, 1366]) {
    await p.setViewportSize({ width, height: 820 });
    await p.goto("http://localhost:4173/");
    const snap = async (n) => {
      await p.waitForTimeout(90);
      if (
        await p.evaluate(
          () => document.documentElement.scrollWidth > innerWidth,
        )
      )
        throw Error("overflow " + width + n);
      if (width === 390 || width === 1366) {
        let path = "telas/" + width + n + ".png";
        await p.screenshot({ path });
        shots.push(path);
      }
    };
    await snap("login");
    await signIn("Cliente", "incorreta");
    await p.getByRole("alert").waitFor();
    for (const name of ["Admin", "Barbeiro"]) {
      await signIn(name);
      await p.locator("header button").click();
      await click("Sair da conta");
    }
    await signIn("Cliente");
    await snap("inicio");
    await p.getByRole("button", {name:/Agendar horário/}).click();
    await snap("servicos");
    await p.locator(".row").first().click();
    await snap("profissional");
    await click("Qualquer profissional disponível");
    await p.locator(".days button").nth(1).click();
    await snap("agenda");
    if (width !== 390 && width !== 1366) continue;
    await click("09:00");
    await click("Continuar · 09:00");

    await snap("resumo");
    await click("Confirmar reserva");
    await snap("sucesso");
    await p.reload();
    await signIn("Cliente");
    await click("Meus horários");
    await snap("reservas");
    await p.getByLabel("Menu da conta").click();
    await click("Sair da conta"); await signIn("Barbeiro");
    await snap("barbeiro");
    await click("Agenda");
    await p.locator(".days button").nth(1).click();
    await snap("dia");
    await p
      .getByText(/Lucas Lima · Corte/)
      .first()
      .click();
    await snap("detalhes");
    p.once("dialog", (a) => a.accept());
    await click("Concluir");
    await p.getByLabel("Menu da conta").click();
    await click("Sair da conta"); await signIn("Cliente");
    await click("Meus horários");
    if ((await p.getByText("Concluído").count()) < 2) throw Error("status");
    await p.getByLabel("Menu da conta").click();
    await click("Sair da conta"); await signIn("Admin");
    await snap("admin");
    for (let n of ["Serviços", "Equipe", "Clientes", "Ajustes"]) {
      await click(n);
      await snap(n);
    }
    await click("Agenda");
    await p.locator(".days button").nth(1).click();
    await p.locator(".lunch-panel").first().getByText("Liberar intervalo inteiro").click();
    await click("Bloquear horário");
    await p.locator(".time-grid button").filter({has:p.getByText("14:00",{exact:true})}).click();
    await click("Continuar · 14:00");
    await click("Confirmar bloqueio");
    await p.locator(".row").getByText("Bloqueado").first().waitFor();
    await p.getByLabel("Menu da conta").click();
    await click("Sair da conta"); await signIn("Cliente");
    async function reserve() {
      await p.getByRole("button", {name:/Agendar horário/}).click();
      await p.locator(".row").first().click();
      await p.locator(".row").first().click();
      await p.locator(".days button").nth(1).click();
    }
    async function confirmSlot(h) {
      await click(h);
      await click("Continuar · " + h);

      await click("Confirmar reserva");
      await click("Meus horários");
      await click(h);
    }
    await reserve();
    if (!(await p.locator(".time-grid button").filter({hasText:"14:00"}).isDisabled()))
      throw Error("block");
    await confirmSlot("11:00");
    await click("Reagendar");
    await p.locator(".row").first().click();
    await p.locator(".days button").nth(1).click();
    await confirmSlot("15:00");
    p.once("dialog", (a) => a.accept());
    await click("Cancelar reserva");
    await click("Início");
    await reserve();
    for (const h of ["11:00", "15:00"])
      if (await p.locator(".time-grid button").filter({hasText:h}).isDisabled())
        throw Error("release");
    await p.evaluate(() => localStorage.clear());
  }
  await sharp({
    create: {
      width: 960,
      height: Math.ceil(shots.length / 6) * 290,
      channels: 3,
      background: "black",
    },
  })
    .composite(
      await Promise.all(
        shots.map(async (f, i) => ({
          input: await sharp(f)
            .resize(160, 290, { fit: "contain" })
            .png()
            .toBuffer(),
          left: (i % 6) * 160,
          top: Math.floor(i / 6) * 290,
        })),
      ),
    )
    .jpeg()
    .toFile("check.jpg");
  await b.close();
  console.log("OK");
})().catch((e) => {
  console.error(e);
  process.exit(1);
});

