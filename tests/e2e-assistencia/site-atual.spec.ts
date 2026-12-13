import { expect, test, type BrowserContext, type Page } from "@playwright/test";

/* ============================================================================
   E2E do produto público atual: assistência técnica, e só isso

   Cobre a jornada anúncio → landing/home → equipamento → sintoma → detalhes →
   revisão → Jeferson ou Jackson → WhatsApp, nas quatro larguras do config
   (320, 390, 1440 e 1920), mais o que cerca essa jornada: metadados das 17
   landings, sitemap e robots, 410 da loja removida, admin protegido,
   consentimento, PageView por documento e medição do clique.

   Medição: a validação final grava identificadores FICTÍCIOS de GA4, Google
   Ads e Meta no banco efêmero, e aqui toda requisição a Google e Meta é
   interceptada e respondida com um script vazio. Nada sai para a internet, e
   o que o site mandaria fica em `dataLayer` e na fila do `fbq`, onde o teste
   lê. Sem destinos configurados (CI com banco sem IDs), os testes de medição
   se declaram pulados — a menos que `E2E_EXIGE_MEDICAO=1`, que é o que a
   validação final usa para que "pulado" nunca vire "verde".
   ============================================================================ */

const LANDINGS = [
  { rota: "/autoclave", nome: "Autoclave", defeito: "Não pressuriza" },
  { rota: "/compressor", nome: "Compressor odontológico", defeito: "Não liga" },
  { rota: "/bomba-de-vacuo", nome: "Bomba de vácuo", defeito: "Sem sucção" },
  { rota: "/cadeira-odontologica", nome: "Cadeira odontológica", defeito: "Não sobe ou não desce" },
  { rota: "/seladora", nome: "Seladora", defeito: "Não sela direito" },
  { rota: "/destilador", nome: "Destilador de água", defeito: "Não destila" },
  { rota: "/lavadora-ultrassonica", nome: "Lavadora ultrassônica", defeito: "Não vibra" },
  { rota: "/incubadora-biologica", nome: "Incubadora biológica", defeito: "Não liga" },
  { rota: "/pecas-de-mao", nome: "Peças de mão", defeito: "Perdeu força" },
  { rota: "/raio-x", nome: "Raio-X odontológico", defeito: "Não liga" },
  { rota: "/ultrassom-profilaxia", nome: "Ultrassom e profilaxia", defeito: "Não vibra" },
  { rota: "/fotopolimerizador", nome: "Fotopolimerizador", defeito: "Não liga" },
  { rota: "/amalgamador", nome: "Amalgamador", defeito: "Não liga" },
  { rota: "/equipo", nome: "Equipo odontológico", defeito: "Sem ar nos terminais" },
  { rota: "/refletor", nome: "Refletor odontológico", defeito: "Não acende" },
  { rota: "/mocho", nome: "Mocho odontológico", defeito: "Assento desce sozinho" },
  { rota: "/articulador", nome: "Articulador", defeito: "Folga na articulação" },
] as const;

/** Páginas institucionais do renderizador público, com o H1 esperado. */
const INSTITUCIONAIS = [
  ["/sobre", /Assistência técnica odontológica/],
  ["/contato", /Fale com a JB/],
  ["/orcamento", /Como funciona o orçamento/],
  ["/infraestrutura-odontologica", /Água e esgoto para consultório odontológico/],
  ["/assistencia-autorizada-evoxx", /Assistência técnica autorizada EVOXX/],
] as const;

const REMOVIDAS = ["/loja", "/carrinho", "/checkout", "/seminovos", "/comparar", "/loja/autoclave-21-litros"] as const;

const JEFERSON = "5511963417994";
const JACKSON = "5511986038421";
/* Fixo desativado em 06/11/2026: não pode reaparecer em lugar nenhum. */
const FIXO_DESATIVADO = "37156362"; // o que sobra do número em `tel:`
const CHAVE_CONSENTIMENTO = "jb:consentimento-medicao";
const TERCEIROS = /googletagmanager\.com|google-analytics\.com|googleadservices\.com|doubleclick\.net|facebook\.net|facebook\.com/;

/* ------------------------------------------------------------------ apoio */

function errosDeConsole(page: Page) {
  const erros: string[] = [];
  page.on("console", (mensagem) => {
    if (mensagem.type() === "error") erros.push(mensagem.text());
  });
  page.on("pageerror", (erro) => erros.push(erro.message));
  return erros;
}

/** Google e Meta nunca saem do navegador de teste: scripts vazios, e a lista do que foi pedido. */
async function isolarTerceiros(context: BrowserContext) {
  const pedidos: string[] = [];
  await context.route(TERCEIROS, (rota) => {
    pedidos.push(rota.request().url());
    return rota.fulfill({ status: 200, contentType: "text/javascript", body: "/* terceiro isolado no e2e */" });
  });
  /* O WhatsApp abre em outra aba: responde em branco para o clique não sair do teste. */
  await context.route(/^https:\/\/wa\.me\//, (rota) =>
    rota.fulfill({ status: 200, contentType: "text/html", body: "<title>wa.me</title>" }),
  );
  return pedidos;
}

async function semVazamentoHorizontal(page: Page) {
  const largura = await page.evaluate(() => ({
    documento: document.documentElement.scrollWidth,
    viewport: document.documentElement.clientWidth,
  }));
  expect(largura.documento).toBeLessThanOrEqual(largura.viewport + 1);
}

async function jsonLd(page: Page) {
  const blocos = await page.locator('script[type="application/ld+json"]').allTextContents();
  return blocos.flatMap((bloco) => {
    const dado = JSON.parse(bloco) as unknown;
    if (dado && typeof dado === "object" && "@graph" in dado && Array.isArray(dado["@graph"])) return dado["@graph"];
    return Array.isArray(dado) ? dado : [dado];
  }) as { "@type": string | string[] }[];
}

function tipos(dados: { "@type": string | string[] }[]) {
  return dados.flatMap((dado) => (Array.isArray(dado["@type"]) ? dado["@type"] : [dado["@type"]]));
}

/** Leva um link absoluto do site para o servidor do teste (o build publica a origem de `NEXT_PUBLIC_SITE_URL`). */
function noServidorDoTeste(url: string, baseURL: string | undefined) {
  const alvo = new URL(url);
  return new URL(`${alvo.pathname}${alvo.search}`, baseURL).toString();
}

async function avisoDeMedicao(page: Page) {
  return page.getByRole("region", { name: "Medição de uso do site" });
}

/** Com o aviso na tela, decide a medição; sem destino configurado, pula o teste. */
async function exigirMedicao(page: Page) {
  const aviso = await avisoDeMedicao(page);
  const presente = await aviso
    .waitFor({ state: "visible", timeout: 4000 })
    .then(() => true)
    .catch(() => false);
  if (!presente) {
    expect(process.env.E2E_EXIGE_MEDICAO, "a validação final precisa de destinos de medição configurados").not.toBe("1");
    test.skip(true, "sem destinos de medição configurados neste banco");
  }
  return aviso;
}

async function eventosDoGoogle(page: Page) {
  return page.evaluate(() =>
    ((window as unknown as { dataLayer?: IArguments[] }).dataLayer ?? []).map((item) => Array.from(item)),
  ) as Promise<unknown[][]>;
}

async function eventosDaMeta(page: Page) {
  return page.evaluate(() => {
    const fbq = (window as unknown as { fbq?: { queue?: IArguments[] } }).fbq;
    return (fbq?.queue ?? []).map((item) => Array.from(item));
  }) as Promise<unknown[][]>;
}

const pageViews = (eventos: unknown[][]) => eventos.filter((e) => e[0] === "event" && e[1] === "page_view");

async function escolherTecnico(page: Page, nome: "Jackson" | "Jeferson") {
  await page.locator(`#assist [data-tech="${nome}"]`).check();
  const link = page.locator("#wa-triage");
  await expect(link).toBeVisible();
  await expect(link).toHaveAttribute("target", "_blank");
  const url = new URL((await link.getAttribute("href")) ?? "");
  expect(url.origin).toBe("https://wa.me");
  expect(url.pathname).toBe("/" + (nome === "Jeferson" ? JEFERSON : JACKSON));
  const mensagem = url.searchParams.get("text");
  expect(mensagem).toBe(await page.locator("#draft").inputValue());
  expect(mensagem).toContain(`Olá, ${nome}!`);
  return mensagem;
}

async function centralizar(page: Page, seletor: string) {
  await page.locator(seletor).evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
}

async function validarImagemSocial(page: Page, baseURL: string | undefined, caminho: string) {
  const og = (await page.locator('meta[property="og:image"]').getAttribute("content")) ?? "";
  expect(new URL(og).pathname).toBe(caminho);
  const imagem = await page.request.get(noServidorDoTeste(og, baseURL));
  expect(imagem.status()).toBe(200);
  expect(imagem.headers()["content-type"]).toContain("image/webp");
}

/* ============================================================== jornada */

test.describe("JB assistência — jornada pública atual", () => {
  /* Quem já decidiu sobre a medição: o aviso não cobre a página nos testes de
     jornada. Os testes de consentimento, mais abaixo, começam sem decisão. */
  test.beforeEach(async ({ context }) => {
    await isolarTerceiros(context);
    await context.addInitScript((chave) => {
      try {
        window.localStorage.setItem(chave, "recusado");
      } catch {
        /* navegador sem armazenamento: o aviso aparece e o teste segue */
      }
    }, CHAVE_CONSENTIMENTO);
  });

  test("home apresenta a assistência, a confiança e os dois técnicos", async ({ page }) => {
    const erros = errosDeConsole(page);
    const resposta = await page.goto("/");
    expect(resposta?.status()).toBe(200);
    await expect(page.locator(".jb-titan h1")).toHaveText(/Seu consultório\s*não pode parar\./);
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator("#inicio")).toContainText("Assistência técnica odontológica");
    for (const prova of ["Desde 2011", "Orçamento prévio", "Autorizada EVOXX", "São Paulo e região"]) {
      await expect(page.locator("#autorizada").getByText(prova, { exact: true })).toBeVisible();
    }
    for (const [nome, numero] of [["Jeferson", JEFERSON], ["Jackson", JACKSON]]) {
      const contato = page.locator(`#contato a[data-name="${nome}"]`);
      await expect(contato).toContainText(nome);
      await expect(contato).toBeVisible();
      const destino = new URL((await contato.getAttribute("href")) ?? "");
      expect(destino.origin + destino.pathname).toBe(`https://wa.me/${numero}`);
      expect(destino.searchParams.get("text")).toContain(`Olá, ${nome}!`);
      await expect(page.locator(`footer a[href="tel:+${numero}"]`)).toHaveCount(1);
    }
    await expect(page.locator(`a[href*="${FIXO_DESATIVADO}"]`)).toHaveCount(0);
    expect(await page.content()).not.toMatch(/3715[\s.-]?6362/);
    const texto = (await page.locator("body").innerText()).toLowerCase();
    for (const termo of ["carrinho", "checkout", "frete", "adicionar ao carrinho", "comprar agora"]) {
      expect(texto, termo).not.toContain(termo);
    }
    await semVazamentoHorizontal(page);
    expect(erros).toEqual([]);
  });

  test("primeira dobra do celular mostra as duas ações e permite contato direto", async ({ page }, testInfo) => {
    test.skip(!testInfo.project.name.startsWith("mobile"), "primeira dobra de celular");
    await page.goto("/");
    for (const seletor of ["#inicio h1", "#inicio [data-request]", "#inicio .actions .line", ".head-cta"]) {
      await expect(page.locator(seletor)).toBeInViewport({ ratio: 1 });
    }
    for (const acao of await page.locator("#inicio .actions a").all()) {
      expect((await acao.boundingBox())?.height ?? 0).toBeGreaterThanOrEqual(44);
    }
    await page.locator(".head-cta").click();
    await expect(page.locator("#step-label")).toHaveText("Contato direto");
    expect(await escolherTecnico(page, "Jackson")).toContain("Vim pelo site");
  });

  test("home e landing publicam canonical, Open Graph e JSON-LD próprios", async ({ page, baseURL }) => {
    await page.goto("/");
    const home = new URL((await page.locator('link[rel="canonical"]').getAttribute("href")) ?? "");
    expect(home.pathname).toBe("/");
    await validarImagemSocial(page, baseURL, "/assets/manutencao.webp");
    expect(tipos(await jsonLd(page))).toEqual(expect.arrayContaining(["LocalBusiness", "WebSite", "FAQPage"]));
    await page.goto("/autoclave");
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", home.origin + "/autoclave");
    await expect(page.locator('meta[property="og:url"]')).toHaveAttribute("content", home.origin + "/autoclave");
  });

  test("triagem em quatro etapas preserva dados e edição ao trocar de técnico", async ({ page }) => {
    await page.goto("/");
    await page.locator("#inicio [data-request]").click();
    await expect(page.locator("#pick")).toBeVisible();
    await page.locator("#pick-search").fill("autoclave");
    await page.locator('#assist [data-eq="autoclave"]').click();
    await page.locator(".t-options").getByRole("button", { name: "Não pressuriza", exact: true }).click();
    await expect(page.locator("#t-summary")).toHaveText("Autoclave · Não pressuriza");
    await page.locator("#t-brand").fill("EVOXX");
    await page.locator("#t-model").fill("Modelo A");
    await page.locator("#serial").fill("A-321");
    await page.locator("#other").fill("Desde ontem, em Osasco");
    await page.locator(".to-review").click();
    await expect(page.locator("#wa-triage")).toBeHidden();
    const mensagem = await escolherTecnico(page, "Jeferson");
    for (const trecho of ["Equipamento: Autoclave", "Problema: Não pressuriza", "Marca: EVOXX", "Modelo: Modelo A", "Código ou série: A-321", "Desde ontem, em Osasco"]) {
      expect(mensagem).toContain(trecho);
    }
    const editado = mensagem + "\nPosso enviar uma foto?";
    await page.locator("#draft").fill(editado);
    expect(await escolherTecnico(page, "Jackson")).toBe(editado.replace("Jeferson", "Jackson"));
    await page.locator("#draft").fill("   ");
    await expect(page.locator("#wa-triage")).not.toHaveAttribute("href", /./);
    await expect(page.locator("#t-empty")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.locator("#assist")).toBeHidden();
    await expect(page.locator("#inicio [data-request]")).toBeFocused();
  });

  test("catálogo expande, filtra e encontra peças de mão pelo apelido", async ({ page }) => {
    await page.goto("/");
    const fichas = page.locator("#equipamentos .card:visible");
    await page.locator("#expand").click();
    await expect(fichas).toHaveCount(LANDINGS.length);
    await page.locator('[data-filter="Esterilização"]').click();
    await expect(fichas.filter({ hasText: "Autoclave" })).toHaveCount(1);
    await expect(fichas.filter({ hasText: "Compressor" })).toHaveCount(0);
    await page.locator("#find").fill("caneta");
    await expect(fichas).toHaveCount(1);
    await expect(fichas).toHaveAttribute("data-key", "pecas-de-mao");
    await fichas.locator(".card-help").click();
    await expect(page.locator("#prompt")).toHaveText("Peças de mão");
  });

  test("simulador sincroniza os controles e sinaliza valores fora do intervalo", async ({ page }) => {
    await page.goto("/");
    const total = page.locator("#total");
    await expect(total).toHaveText("36");
    await page.locator("#patients-number").fill("15");
    await page.locator("#days").press("ArrowRight");
    await expect(page.locator("#days-number")).toHaveValue("4");
    await expect(total).toHaveText("60");
    await page.locator("#days-number").fill("31");
    await expect(total).toHaveText("—");
    await expect(page.locator("#formula")).toContainText("1 a 30 dias");
    await page.locator("#days-number").fill("1");
    await expect(total).toHaveText("15");
    await page.locator("#simulador [data-request]").click();
    await expect(page.locator("#pick")).toBeVisible();
  });

  test("visita para infraestrutura leva projeto e local ao WhatsApp", async ({ page }) => {
    await page.goto("/");
    await page.locator("#infraestrutura [data-request]").click();
    await page.locator(".t-options").getByText("Reforma ou adaptação", { exact: true }).click();
    await expect(page.locator("#equipment-id")).toBeHidden();
    await page.locator("#t-city").fill("Osasco, Centro");
    await page.locator(".to-review").click();
    const texto = await escolherTecnico(page, "Jackson");
    expect(texto).toContain("Projeto: Reforma ou adaptação");
    expect(texto).toContain("Local: Osasco, Centro");
    expect(texto).not.toContain("Equipamento:");
  });

  for (const landing of LANDINGS) {
    test(`${landing.rota} é uma landing de anúncio completa`, async ({ page, baseURL }) => {
      const erros = errosDeConsole(page);
      const resposta = await page.goto(landing.rota);
      expect(resposta?.status()).toBe(200);
      await expect(page.locator("h1")).toHaveCount(1);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(landing.nome);

      const chave = new RegExp(landing.nome, "i");
      await expect(page).toHaveTitle(chave);
      const descricao = (await page.locator('meta[name="description"]').getAttribute("content")) ?? "";
      expect(descricao).toMatch(chave);
      expect(descricao.length).toBeLessThanOrEqual(160);
      const canonico = await page.locator('link[rel="canonical"]').getAttribute("href");
      expect(new URL(canonico ?? "").pathname).toBe(landing.rota);
      await validarImagemSocial(page, baseURL, "/assets/equip" + landing.rota + ".webp");
      await expect(page.locator('meta[property="og:title"]')).toHaveAttribute("content", chave);
      await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute("content", "summary_large_image");
      const dados = await jsonLd(page);
      expect(tipos(dados)).toEqual(expect.arrayContaining(["Service", "BreadcrumbList", "FAQPage"]));
      const faq = dados.find((dado) => dado["@type"] === "FAQPage") as { mainEntity?: { name: string }[] } | undefined;
      const perguntas = (faq?.mainEntity ?? []).map((item) => item.name);
      expect(perguntas).toHaveLength(5);
      expect(new Set(perguntas).size).toBe(perguntas.length);
      if (landing.rota === "/autoclave") expect(perguntas.filter((p) => /marca/i.test(p))).toHaveLength(1);
      const cuidados = (await page.locator(".prep").innerText()).toLowerCase();
      expect(cuidados).toContain("evite abrir o equipamento");
      for (const proibido of ["desmonte o", "abra a carcaça e", "jumper", "bypass", "multímetro", "libere a pressão"]) {
        expect(cuidados, proibido).not.toContain(proibido);
      }

      await semVazamentoHorizontal(page);
      const sintoma = page.locator(".inline-choice").getByRole("button", { name: landing.defeito, exact: true });
      await sintoma.click();
      await expect(sintoma).toHaveAttribute("aria-pressed", "true");
      await page.locator(".equipment-intro [data-request]").click();
      await expect(page.locator("#t-summary")).toHaveText(landing.nome + " · " + landing.defeito);
      await page.locator(".to-review").click();
      const texto = await escolherTecnico(page, "Jeferson");
      expect(texto).toContain("Equipamento: " + landing.nome);
      expect(texto).toContain("Problema: " + landing.defeito);
      expect(erros).toEqual([]);
    });
  }

  test("320px mantém os dois atendentes na mesma linha sem colisão", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "mobile-compact", "extremo específico de 320px");
    await page.goto("/");
    await page.locator(".head-cta").click();
    const pessoas = page.locator("#assist .t-person");
    await expect(pessoas).toHaveCount(2);
    const [a, b] = await Promise.all([pessoas.first().boundingBox(), pessoas.last().boundingBox()]);
    expect(a).not.toBeNull();
    expect(b).not.toBeNull();
    expect(Math.abs((a?.y ?? 0) - (b?.y ?? 0))).toBeLessThan(4);
    expect((a?.x ?? 0) + (a?.width ?? 0)).toBeLessThanOrEqual(b?.x ?? 0);
    expect((b?.x ?? 0) + (b?.width ?? 0)).toBeLessThanOrEqual(320);
    await semVazamentoHorizontal(page);
  });

  test("desktop posiciona destaque e texto lado a lado e abre o menu completo", async ({ page }, testInfo) => {
    test.skip(!testInfo.project.name.startsWith("desktop"), "composição de desktop");
    await page.goto("/");
    const texto = await page.locator(".hero-text").boundingBox();
    const destaque = await page.locator(".spotlight").boundingBox();
    expect(texto).not.toBeNull();
    expect(destaque).not.toBeNull();
    expect(destaque?.x ?? 0).toBeGreaterThan((texto?.x ?? 0) + (texto?.width ?? 0));
    expect(texto?.width ?? 0).toBeLessThan((page.viewportSize()?.width ?? 0) * 0.55);
    await expect(page.locator(".spotlight")).toBeInViewport();
    await page.locator("#equip-toggle").click();
    await expect(page.locator("#equip-menu .menu-cols a")).toHaveCount(LANDINGS.length);
    await expect(page.locator("#equip-menu")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.locator("#equip-menu")).toBeHidden();
    await semVazamentoHorizontal(page);
  });

  test("barra do celular aparece no catálogo, preserva a triagem e recolhe no contato", async ({ page }, testInfo) => {
    test.skip(!testInfo.project.name.startsWith("mobile"), "comportamento específico de tela pequena");
    await page.goto("/");
    const barra = page.locator(".quick");
    await expect(barra).toBeHidden();
    await centralizar(page, "#equipamentos .catalog-list");
    await expect(barra).toBeInViewport();
    await barra.locator("[data-request]").click();
    await page.locator('#assist [data-eq="autoclave"]').click();
    await page.locator(".t-options").getByText("Não pressuriza", { exact: true }).click();
    await page.locator(".to-review").click();
    expect(await escolherTecnico(page, "Jackson")).toContain("Problema: Não pressuriza");
    await page.keyboard.press("Escape");
    await centralizar(page, "#contato");
    await expect(barra).toBeHidden();
  });

  test("barra da ficha no celular mantém o sintoma selecionado", async ({ page }, testInfo) => {
    test.skip(!testInfo.project.name.startsWith("mobile"), "comportamento específico de tela pequena");
    await page.goto("/autoclave");
    await page.locator(".inline-choice").getByText("Não pressuriza", { exact: true }).click();
    await centralizar(page, ".related .catalog-list");
    await page.locator(".quick [data-request]").click();
    await expect(page.locator("#t-summary")).toHaveText("Autoclave · Não pressuriza");
  });

  test("páginas legais não recebem a barra fixa de conversão", async ({ page }, testInfo) => {
    test.skip(!testInfo.project.name.startsWith("mobile"), "comportamento específico de tela pequena");
    for (const rota of ["/privacidade", "/termos"]) {
      const resposta = await page.goto(rota);
      expect(resposta?.status()).toBe(200);
      await expect(page.locator(".quick")).toHaveCount(0);
      await page.mouse.wheel(0, 2000);
      await expect(page.locator(".quick")).toHaveCount(0);
    }
  });

  for (const [rota, titulo] of INSTITUCIONAIS) {
    test(`${rota} tem H1, canonical, JSON-LD e os dois técnicos`, async ({ page }) => {
      const erros = errosDeConsole(page);
      const resposta = await page.goto(rota);
      expect(resposta?.status(), rota).toBe(200);
      await expect(page.locator("h1")).toHaveCount(1);
      await expect(page.locator("h1")).toHaveText(titulo);
      const canonical = new URL((await page.locator('link[rel="canonical"]').getAttribute("href")) ?? "");
      expect(canonical.pathname).toBe(rota);
      expect(tipos(await jsonLd(page))).toEqual(expect.arrayContaining(["LocalBusiness", "WebSite", "BreadcrumbList"]));
      for (const numero of [JEFERSON, JACKSON]) {
        await expect(page.locator(`#contato a[href^="https://wa.me/${numero}"]`)).toHaveCount(1);
      }
      await expect(page.locator(`a[href*="${FIXO_DESATIVADO}"]`)).toHaveCount(0);
      if (rota === "/assistencia-autorizada-evoxx") {
        /* A credencial aponta para a lista oficial do fabricante, não para um selo. */
        await expect(page.locator('main a[href^="https://evoxx.com.br/assistencia/"]').first()).toBeVisible();
      }
      await semVazamentoHorizontal(page);
      expect(erros).toEqual([]);
    });
  }

  test("perguntas frequentes sem item publicado respondem 404 de verdade", async ({ request }) => {
    /* A biblioteca editorial ainda não tem FAQ publicada: a rota não pode
       devolver 200 com página vazia (soft 404). */
    const resposta = await request.get("/perguntas-frequentes");
    expect(resposta.status()).toBe(404);
  });

  test("artigo ou case que não existe responde 404 de verdade", async ({ request }) => {
    /* Antes era 200 com noindex: o notFound() da página chegava depois do
       shell de Cache Components. O proxy decide antes do streaming. */
    for (const rota of ["/central-tecnica/nao-existe-e2e", "/cases/nao-existe-e2e"]) {
      const resposta = await request.get(rota);
      expect(resposta.status(), rota).toBe(404);
    }
    expect((await request.get("/central-tecnica")).status()).toBe(200);
  });

  test("endereços do site em PHP levam à página equivalente", async ({ request }) => {
    for (const antigo of ["/empresa", "/estrutura"]) {
      const resposta = await request.get(antigo, { maxRedirects: 0 });
      expect(resposta.status(), antigo).toBe(308);
      expect(new URL(resposta.headers()["location"] ?? "", "http://origem.test").pathname).toBe("/sobre");
    }
  });

  test("llms.txt sai da mesma fonte do site e só lista páginas canônicas", async ({ request }) => {
    const resposta = await request.get("/llms.txt");
    expect(resposta.status()).toBe(200);
    expect(resposta.headers()["content-type"]).toContain("text/plain");
    const texto = await resposta.text();
    expect(texto.startsWith("# JB Soluções Odontológicas")).toBe(true);
    for (const rota of ["/autoclave", "/sobre", "/infraestrutura-odontologica", "/privacidade"]) {
      expect(texto).toContain(`${rota})`);
    }
    expect(texto).not.toMatch(/\/(admin|api|avaliar)\b/);
    expect(texto).not.toMatch(/3715[\s.-]?6362/);
  });

  test("sitemap e robots descrevem só o site de assistência", async ({ page }) => {
    const sitemap = await page.request.get("/sitemap.xml");
    expect(sitemap.status()).toBe(200);
    const xml = await sitemap.text();
    for (const landing of LANDINGS) expect(xml).toContain(`${landing.rota}</loc>`);
    for (const [rota] of INSTITUCIONAIS) expect(xml).toContain(`${rota}</loc>`);
    for (const rota of REMOVIDAS) expect(xml).not.toContain(`${rota}</loc>`);
    /* Rota fixa não ganha data inventada: só o que vem de publicação real. */
    expect(xml).not.toMatch(/<loc>[^<]*\/autoclave<\/loc>\s*<lastmod>/);

    /* Fora de produção o robots fecha tudo, e o cabeçalho reforça o noindex. */
    const robots = await page.request.get("/robots.txt");
    expect(robots.status()).toBe(200);
    expect(await robots.text()).toMatch(/Disallow: \//);
    const home = await page.request.get("/");
    expect(home.headers()["x-robots-tag"] ?? "").toContain("noindex");
  });

  for (const rota of REMOVIDAS) {
    test(`${rota} informa remoção definitiva com HTTP 410`, async ({ page, request }) => {
      const resposta = await page.goto(rota);
      expect(resposta?.status()).toBe(410);
      expect(resposta?.headers()["x-robots-tag"] ?? "").toContain("noindex");
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
      await expect(page.getByRole("heading", { level: 1 })).toContainText(/A loja saiu/i);
      const assistencia = page.getByRole("link", { name: /Ir para a assistência técnica/i });
      await expect(assistencia).toBeVisible();
      await expect(assistencia).toHaveAttribute("href", "/");

      /* Não é redirecionamento disfarçado: a resposta crua já é 410. */
      const crua = await request.get(rota, { maxRedirects: 0 });
      expect(crua.status()).toBe(410);
    });
  }

  test("admin sem sessão nunca expõe a área privada", async ({ page, request }) => {
    await page.goto("/admin");
    await expect(page).toHaveURL(/\/admin\/entrar/);

    const crua = await request.get("/admin/assistencia", { maxRedirects: 0 });
    expect([307, 308]).toContain(crua.status());
    const entrar = await request.get("/admin/entrar");
    expect(entrar.headers()["x-robots-tag"] ?? "").toContain("noindex");
    expect(entrar.headers()["cache-control"] ?? "").toContain("no-store");
  });
});

/* ======================================================== consentimento */

test.describe("JB assistência — consentimento e medição", () => {
  /* Um projeto basta para a lógica de medição; o comportamento em celular tem
     teste próprio abaixo. */
  test("nenhum script de terceiro carrega antes do sim", async ({ page, context }) => {
    const pedidos = await isolarTerceiros(context);
    await page.goto("/autoclave?utm_source=google&gclid=Cj0teste");
    const aviso = await exigirMedicao(page);

    await expect(aviso.getByRole("button", { name: "Pode medir" })).toBeVisible();
    await expect(aviso.getByRole("button", { name: "Não medir" })).toBeVisible();
    await page.waitForTimeout(1200);
    expect(pedidos).toEqual([]);
    expect(await page.evaluate(() => "dataLayer" in window || "fbq" in window)).toBe(false);
    expect(await page.evaluate(() => sessionStorage.getItem("jb:campanha-medida"))).toBeNull();

    /* Recusar também não carrega nada. */
    await aviso.getByRole("button", { name: "Não medir" }).click();
    await expect(aviso).toHaveCount(0);
    await page.waitForTimeout(800);
    expect(pedidos).toEqual([]);
  });

  test("aceite mede PageView na chegada e em cada navegação, sem duplicar nem vazar query", async ({ page, context }, testInfo) => {
    test.skip(testInfo.project.name !== "desktop", "lógica de medição, um projeto basta");
    await isolarTerceiros(context);
    await page.goto(
      "/autoclave?utm_source=Google&utm_medium=cpc&utm_campaign=Autoclave%20SP&gclid=Cj0teste_1&email=ana%40clinica.com&telefone=11999990000",
    );
    const aviso = await exigirMedicao(page);
    await aviso.getByRole("button", { name: "Pode medir" }).click();

    await expect.poll(async () => pageViews(await eventosDoGoogle(page)).length).toBe(1);
    const [primeira] = pageViews(await eventosDoGoogle(page));
    const localizacao = new URL((primeira[2] as { page_location: string }).page_location);
    expect(localizacao.pathname).toBe("/autoclave");
    expect(Object.fromEntries(localizacao.searchParams)).toEqual({
      utm_source: "google",
      utm_medium: "cpc",
      utm_campaign: "autoclave-sp",
      gclid: "Cj0teste_1",
    });
    await expect
      .poll(async () => (await eventosDaMeta(page)).filter((e) => e[0] === "track" && e[1] === "PageView").length)
      .toBe(1);

    const gravado = await page.evaluate(() => sessionStorage.getItem("jb:campanha-medida"));
    expect(gravado).toContain("autoclave-sp");
    expect(gravado).not.toContain("Cj0teste_1");
    const chegada = JSON.stringify(await eventosDoGoogle(page)) + JSON.stringify(await eventosDaMeta(page));
    expect(chegada).not.toContain("ana@clinica");
    expect(chegada).not.toContain("11999990000");

    /* Âncoras normais carregam um novo documento e novas filas de medição. */
    await page.locator("#equip-toggle").click();
    await page.locator('#equip-menu a[href="/compressor"]').click();
    await expect(page).toHaveURL(/\/compressor$/);
    await expect.poll(async () => pageViews(await eventosDoGoogle(page)).length).toBe(1);
    const [segunda] = pageViews(await eventosDoGoogle(page));
    expect((segunda[2] as { page_location: string }).page_location).toMatch(/\/compressor$/);
    await expect
      .poll(async () => (await eventosDaMeta(page)).filter((e) => e[0] === "track" && e[1] === "PageView").length)
      .toBe(1);

    await page.goBack();
    await expect(page).toHaveURL(/\/autoclave/);
    await expect.poll(async () => pageViews(await eventosDoGoogle(page)).length).toBe(1);
    await page.waitForTimeout(600);
    expect(pageViews(await eventosDoGoogle(page))).toHaveLength(1);
    expect((await eventosDaMeta(page)).filter((e) => e[0] === "track" && e[1] === "PageView")).toHaveLength(1);

    const tudo = JSON.stringify(await eventosDoGoogle(page)) + JSON.stringify(await eventosDaMeta(page));
    expect(tudo).not.toContain("ana@clinica");
    expect(tudo).not.toContain("11999990000");

    /* Uma nova campanha na mesma aba deve ser medida na chegada, uma única vez. */
    await page.goto("/compressor?utm_source=Google&utm_campaign=Compressor");
    await expect.poll(async () => pageViews(await eventosDoGoogle(page)).length).toBe(1);
    const [nova] = pageViews(await eventosDoGoogle(page));
    expect((nova[2] as { page_location: string }).page_location).toMatch(/\/compressor\?utm_source=google&utm_campaign=compressor$/);
    await page.reload();
    await expect.poll(async () => pageViews(await eventosDoGoogle(page)).length).toBe(1);
    const [recarregada] = pageViews(await eventosDoGoogle(page));
    expect((recarregada[2] as { page_location: string }).page_location).toMatch(/\/compressor$/);
  });

  test("clique no WhatsApp é intenção de contato, com campos controlados", async ({ page, context }, testInfo) => {
    test.skip(testInfo.project.name !== "desktop", "lógica de medição, um projeto basta");
    await isolarTerceiros(context);
    await page.goto("/autoclave");
    const aviso = await exigirMedicao(page);
    await aviso.getByRole("button", { name: "Pode medir" }).click();
    await expect.poll(async () => pageViews(await eventosDoGoogle(page)).length).toBe(1);

    await page.locator(".inline-choice").getByText("Não pressuriza", { exact: true }).click();
    await page.locator(".equipment-intro [data-request]").click();
    await page.locator("#other").fill("Osasco");
    await page.locator(".to-review").click();
    expect(await escolherTecnico(page, "Jeferson")).toContain("Osasco");
    const aba = context.waitForEvent("page");
    await page.locator("#wa-triage").click();
    await (await aba).close();

    await expect
      .poll(async () => (await eventosDoGoogle(page)).some((e) => e[0] === "event" && e[1] === "conversion"))
      .toBe(true);
    const google = await eventosDoGoogle(page);
    const conversao = google.find((e) => e[0] === "event" && e[1] === "conversion");
    expect((conversao?.[2] as { send_to?: string })?.send_to).toMatch(/^AW-\d+\/[A-Za-z0-9_-]+$/);
    const clique = google.find((e) => e[0] === "event" && e[1] === "whatsapp_click");
    expect(clique?.[2]).toMatchObject({ etapa: "diagnostico", categoria: "autoclave", rota: "/autoclave" });

    const meta = await eventosDaMeta(page);
    expect(meta).toContainEqual(["track", "Contact", { content_name: "whatsapp:diagnostico", content_category: "autoclave" }]);

    /* Nada do que a pessoa escreveu, nem a mensagem, vai para Google ou Meta. */
    const tudo = JSON.stringify(google) + JSON.stringify(meta);
    for (const livre of ["Osasco", "Vim pelo site", "Olá", "wa.me"]) expect(tudo, livre).not.toContain(livre);
  });

  test("revogar para a medição na hora", async ({ page, context }, testInfo) => {
    test.skip(testInfo.project.name !== "desktop", "lógica de medição, um projeto basta");
    await isolarTerceiros(context);
    await page.goto("/?utm_campaign=Autoclave");
    let aviso = await exigirMedicao(page);
    await aviso.getByRole("button", { name: "Pode medir" }).click();
    await expect.poll(async () => pageViews(await eventosDoGoogle(page)).length).toBe(1);

    expect(await page.evaluate(() => sessionStorage.getItem("jb:campanha-medida"))).toContain("autoclave");
    await page.getByRole("button", { name: "Cookies e medição" }).click();
    aviso = await avisoDeMedicao(page);
    await aviso.getByRole("button", { name: "Não medir" }).click();

    await expect
      .poll(async () =>
        (await eventosDoGoogle(page)).some(
          (e) => e[0] === "consent" && e[1] === "update" && (e[2] as { analytics_storage?: string }).analytics_storage === "denied",
        ),
      )
      .toBe(true);
    expect(await eventosDaMeta(page)).toContainEqual(["consent", "revoke"]);
    await expect.poll(() => page.evaluate(() => sessionStorage.getItem("jb:campanha-medida"))).toBeNull();
  });

  test("no celular, o aviso tem prioridade e não cobre a barra do WhatsApp", async ({ page, context }, testInfo) => {
    test.skip(!testInfo.project.name.startsWith("mobile"), "comportamento específico de tela pequena");
    await isolarTerceiros(context);
    await page.goto("/");
    const aviso = await exigirMedicao(page);

    const pode = aviso.getByRole("button", { name: "Pode medir" });
    const nao = aviso.getByRole("button", { name: "Não medir" });
    const [a, b] = await Promise.all([pode.boundingBox(), nao.boundingBox()]);
    /* Aceitar e recusar com o mesmo peso e alvo de toque confortável. */
    expect(a?.height ?? 0).toBeGreaterThanOrEqual(44);
    expect(b?.height ?? 0).toBeGreaterThanOrEqual(44);
    expect(Math.abs((a?.width ?? 0) - (b?.width ?? 0))).toBeLessThan(4);

    await centralizar(page, "#equipamentos .catalog-list");
    const barra = page.locator(".quick");
    await expect(barra).toHaveCount(1);
    /* A barra existe, mas fica recolhida enquanto o aviso está aberto. */
    await expect(barra).not.toBeInViewport();

    await nao.click();
    await expect(aviso).toHaveCount(0);
    await expect(barra).toBeInViewport();
    await expect(barra.locator('a[data-request]')).toBeVisible();
  });
});
