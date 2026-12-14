# Instagram — Gota de Cura (@gotadecura_artesanais)

Regras de identidade visual e voz para posts do Instagram. A skill `instagram-post`
(genérica, mora em `~/Projects/claude-skills`) lê este arquivo como fonte de verdade — tudo que
é específico da Gota de Cura está aqui, não na skill.

Os posts espelham a identidade do site gotadecura.com.br: paleta lilás da marca com terracota,
serifa Petrona, voz artesanal e acolhedora. Não é um template genérico de "post de marca".

---

## Conta e marca

- Handle: **@gotadecura_artesanais**.
- Óleos essenciais e hidrolatos artesanais, destilados na chácara com plantas cultivadas sem
  agrotóxico e água de nascente. Laudos e cromatografias publicados como diferencial de confiança.
- **Toda a renda sustenta os trabalhos assistenciais da Morada Espírita Prof. Lairi Hans** —
  vale mencionar quando o post fala da marca como um todo, sem transformar em apelo.
- Referência de marca: `PRODUCT.md` na raiz do projeto.

---

## Templates

Esqueletos visuais em `instagram-posts/templates/` (índice: `templates/TEMPLATES.md`, com
previews e tabela de sugestão). A skill pergunta qual usar antes de desenhar.

| ID | Quando usar |
|---|---|
| `carrossel-educativo` | Explicar um conceito em partes (adaptação de post do blog). |
| `lista-ilustrada` | Lista de 3 a 5 itens do mesmo tipo, um por slide, com ícone grande. |
| `chamada-blog` | Slide único anunciando post novo do blog. |
| `destaque-faixa` | Slide único de confiança levando para uma página do site. |
| `ficha-da-planta` | Planta do catálogo em destaque (carrossel ou único). |
| `ficha-do-produto` | Produto pronto que não é uma planta só (sabonete, pomada, Gotinha). |
| `foto-selo` | Slide único com a foto sangrada e o selo da gota (sem círculo) no canto; texto só em faixa curta opcional. |
| `foto-estudio` | Foto de estúdio do produto (refeita com IA), sangrada, com o logo branco no canto superior direito e sem texto. |
| `foto-em-moldura` | Nível 2. Foto que não pode ser cortada, inteira numa moldura de papel inclinada com legenda curta. |
| `foto-e-titulo` | Nível 3. Foto inteira (qualquer proporção), borda ondulada e título gigante em Fraunces com uma palavra em contorno. |
| `foto-dupla` | Nível 3. Duas fotos inteiras em cartões inclinados, com rótulos, selo de seta e título em Fraunces. |
| `novidade-do-site` | Slide único anunciando uma novidade do site, com ilustração em cartões. |
| `bastidores` | Dia ou processo da chácara, alternando cena e explicação. |
| `mito-ou-verdade` | Nível 2. Slide diagonal: mito riscado em cima, verdade embaixo. |
| `receita-rapida` | Nível 2. Cartão de papel inclinado com ingredientes e até 3 passos. |
| `janela-em-arco` | Nível 2. Foto vertical em arco ao lado do título, com círculo terracota. |
| `frase-gigante` | Nível 3. Frase curta enorme, uma linha em contorno e uma palavra com foto. |
| `recorte-botanico` | Nível 3. Planta recortada na frente do nome gigante, com selo circular. |
| `colagem-de-gotas` | Nível 3. Carrossel numerado com fotos em forma de gota. |
| `rotulo-laudo` | Nível 3. Dado do laudo em número gigante, com moldura de etiqueta e régua. |

---

## Tipos de post

1. **Educativo** (o que é hidrolato, como ler um laudo, para que serve cada planta) — um
   conceito por slide, linguagem de leigo.
2. **Produto / lançamento** (novo hidrolato no catálogo, lote da última destilação) — a planta é
   a protagonista: nome popular e científico em destaque, origem, uso.
3. **Bastidores da chácara** (manhã de destilação, colheita, visita guiada) — mais fotográfico e
   narrativo.
4. **Dado / confiança** (cromatografias, sem agrotóxico, água de nascente) — ciência a serviço
   da confiança, sem tecnicismo intimidador.

---

## Voz da marca

- **Natural, artesanal, acolhedora.** Voz calorosa e próxima, de quem conhece cada planta pelo
  nome e tem orgulho do que cultiva. Nunca corporativa.
- **A planta é a protagonista.** Nome popular e origem sempre em destaque. Nome científico em
  itálico como apoio.
- **Ciência sem intimidar.** Laudos e cromatografias explicados em linguagem de leigo, nunca
  como jargão.
- **Óleo essencial e hidrolato têm o mesmo peso.** Os dois são resultado da destilação: o óleo
  leva as substâncias lipossolúveis, o hidrolato leva as hidrossolúveis. **Nunca** descreva o
  hidrolato como "o que sobra", "a água que resta" ou "subproduto". É um produto, não uma sobra.
- **Quem faz:** diga "voluntários Gota de Cura", nunca "voluntários da chácara".
- **Sem "bem-estar performático".** Nada de promessa de cura, linguagem de MLM de óleos, ou tom
  de farmácia industrial. Não prometemos efeito terapêutico que não podemos comprovar.
- **Frases curtas e concretas.** Nada de abertura genérica tipo "No mundo agitado de hoje...".
  Comece pela planta, pelo processo ou por uma cena da chácara.

### Regras de linguagem inegociáveis

- **Nunca** posicionar o hidrolato como subproduto (ver acima).
- **Nunca** prometer efeito terapêutico não comprovável.
- **Sem emojis nos slides HTML** (só na legenda).

### Português do Brasil correto

- **Acentuação obrigatória**: não, você, já, é, está, óleo, hidrolato (sem acento), destilação,
  também, à, às, água, saúde etc.
- **Concordância verbal e nominal** revisada.
- **Travessão (—) com moderação.** Preferir dois-pontos, vírgula ou nova frase. **No máximo 1
  travessão por slide.**
- **Ponto final** em frases declarativas dentro de cards e callouts.
- Antes de exportar, revisar cada slide procurando palavra sem acento: `nao → não` ·
  `voce → você` · `ja → já` · `e → é` (verbo) · `oleo → óleo` · `destilacao → destilação` ·
  `agua → água` · `saude → saúde` · `essencia → essência`.

---

## Paleta

Espelha os tokens de `src/app/globals.css`. Cores em hex (os slides HTML são standalone, sem
acesso aos tokens OKLCH do site).

### Claro (padrão)
| Papel | Hex |
|---|---|
| Fundo (canvas) | `#faf8fc` |
| Fundo afundado | `#f1eef6` |
| Card / superfície | `#ffffff` |
| Tinta (texto forte) | `#211c2b` |
| Tinta suave | `#54505f` |
| Tinta apagada | `#5f5b68` |
| Marca (lilás) | `#5d3b97` |
| Marca profunda | `#67449d` |
| Marca mais escura | `#503484` |
| Marca clara (realce) | `#8961c7` |
| Marca suave (fundo de selo) | `#dacbf9` |
| Marca tint (chip claro) | `#f3ecff` |
| Terracota (acento) | `#a24112` |
| Terracota clara | `#cd632d` |
| Linha / borda | `#dfdce6` |

### Escuro (slides de capa ou CTA)
| Papel | Hex |
|---|---|
| Fundo | `#503484` (ou `#291945` para mais grave) |
| Texto | `#ffffff` |
| Texto secundário | `rgba(255,255,255,0.75)` |
| Acento | `#cd632d` (terracota clara) ou `#dacbf9` (lilás suave) |

O roxo da marca é âncora, a terracota é o acento pontual (vem do solo vermelho das fotos da
chácara). **Não usar a terracota como cor de fundo grande.**

---

## Tipografia

Via Google Fonts:

```html
<link href="https://fonts.googleapis.com/css2?family=Petrona:ital,wght@0,400;0,500;0,600;0,700;1,400&family=Archivo:wght@400;500;600;700&display=swap" rel="stylesheet">
```

- **Títulos (headlines)**: `Petrona`, serifa, weight 600, `letter-spacing: -0.022em`, 64–84px.
  É a fonte de "monografia botânica" da marca.
- **Corpo**: `Archivo`, weight 400–500, `line-height: 1.6`, 30–38px.
- **Eyebrow / label**: `Archivo`, 15–17px, weight 700, `letter-spacing: 0.14em`,
  `text-transform: uppercase`, cor `#5f5b68`.
- **Nome científico**: `Petrona` itálico, cor `#54505f`.
- **Exceção (templates de nível 3)**: `frase-gigante`, `recorte-botanico`, `colagem-de-gotas`, `rotulo-laudo`, `foto-e-titulo` e `foto-dupla` usam **Fraunces** (800, `SOFT` 100, `WONK` 1) só em títulos de destaque, números e percentuais. Nunca em corpo, apoio, rótulos ou nos demais templates.
- **Cards**: título 24–28px Petrona weight 600, corpo 19–22px Archivo weight 400.

---

## Elementos de marca

Fonte da identidade: `marca/MARCA.md` (manual da marca). Os logos em vetor (`logo.svg`, `logo-negativo.svg`, `logo-mono.svg`, `simbolo.svg`, `avatar.svg`) estão em `assets/logos/`; os posts já feitos seguem usando `logo.png` e `mark.png`.

- **Logo** (obrigatório na capa e no slide final, e só nesses dois): o lockup completo
  `assets/logos/logo.png` (gota + "gota de cura" + "Cuidando com amor", 1641×535), na pasta de
  assets compartilhados. Referencie por path relativo (`../../assets/logos/logo.png` a partir de
  `html/post-NN/`), sem copiar para a pasta do post.
  - **Capa**: no topo, `width: 300px`, alinhado à esquerda. Substitui o eyebrow nesse slide.
  - **Slide final**: no topo ou acima do título, `width: 270px`. Substitui o eyebrow.
  - Sempre `height: auto`. Se o container for `display: flex`, ponha `align-self: flex-start`
    no logo, senão ele estica e distorce.
  - Capa e fecho são slides escuros: aplique `filter: brightness(0) invert(1)` para deixar o
    logo branco sólido. Em slide claro, use o logo sem filtro.
  - **Exceção `foto-estudio`**: `assets/logos/logo-linhas-branco.png` (gota em linhas), no canto superior direito,
    `width: 418px`, sem filtro e sem handle.
  - Nos slides de conteúdo **não** vai logo: a assinatura ali é o rule-mark + a gota no canto.
- **Gota** (assinatura dos slides de conteúdo do carrossel, no lugar do handle):
  `assets/logos/mark.png`, referenciado por path relativo.
  `position: absolute; right: 84px; bottom: 78px; width: 52px; opacity: 0.9`. Sobre foto
  escura, `filter: brightness(0) invert(1)`.
- **Rule-mark** (assinatura dos slides de conteúdo, uma vez por slide, acima do título): barra
  de `44px × 2px`, cor `currentColor` a `45%` de opacidade, `margin-bottom: 20px`. Espelha o
  `.rule-mark` do site.
- **Acento superior** (opcional, slides de capa): faixa de 5px no topo, `#5d3b97`.
- **Fundo**: violeta-off-white liso é o padrão. Para dar respiro, um blob suave:
  `radial-gradient(circle, rgba(93,59,151,0.10) 0%, transparent 70%)`. A fotografia da chácara é
  que carrega a cor quando houver foto. Margens largas, não encher o slide.
- **Handle**: `@gotadecura_artesanais`, `Archivo` 20px, `@` em `#5d3b97` (ou `#dacbf9` em slide
  escuro). Na capa, no fecho e no post único, no rodapé à direita. Quando um CTA em destaque
  ocupa o rodapé, o handle vai ao lado do logo, no topo à direita. Slides de conteúdo do
  carrossel levam a gota no lugar do handle.
- **CTA em destaque** (chamada para blog, catálogo ou visita): botão de pílula sólido,
  `background: #ffffff`, texto `#503484` weight 700 ~34–36px, `padding: 30px 46px`,
  `border-radius: 999px`, sombra `0 12px 38px rgba(41,25,69,0.48)`, com a seta `→`. O texto do
  botão é a URL (ex.: `gotadecura.com.br/blog`). É o elemento mais forte do slide depois do
  título.
- **Chamada para post do blog**: o título do slide é **o mesmo título do post** (campo `title`
  do frontmatter em `src/content/blog/.../index.md`), sem reescrever.
- **Marcador de slide** (carrossel): **círculos**, um por slide, `12px` de diâmetro
  (`border-radius: 50%`), `gap: 10px`. Inativos `#dfdce6`; ativo `#5d3b97`. Em slide escuro:
  inativos `rgba(255,255,255,0.3)`, ativo `#dacbf9`. Todos do mesmo tamanho. Post único não tem
  marcador.
- **Sombra**: violeta, nunca cinza neutro. `0 6px 20px rgba(41,25,69,0.10)`.

---

## Ícones

Apenas **SVG inline** em traço, da biblioteca **Lucide** (https://lucide.dev, pacote
`lucide-static`): copie os paths exatos, nunca desenhe à mão. Wrapper padrão da lib
(`viewBox="0 0 24 24"`, `stroke-width="2"`, caps redondos); só tamanho e cor mudam. Úteis:
`leaf`, `sprout`, `droplets`, `flask-conical`, `map-pin`, `clock`, `arrow-right`.
Cor via `currentColor`: `#5d3b97`, `#a24112` ou `#dacbf9` em slide escuro. **Nunca emojis nos slides.**

---

## Fotos (quando houver)

- Enquadrar a planta ou a cena da chácara, `object-fit: cover`.
- Sobre foto escura, texto branco com scrim: `rgba(41,25,69,0.35)` por cima.
- `alt` sempre descritivo da cena real.

---

## Acessibilidade

WCAG AA. Contraste mínimo 4.5:1 em corpo de texto. Texto branco só sobre `#503484`/`#291945` ou
sobre foto com scrim. **Nada de lilás claro (`#8961c7` ou mais claro) atrás de texto branco.**

---

## Formato

Todo slide é **1080×1350** (`"format": "1080x1350"` no `meta.json`), único ou carrossel. É o
padrão do feed do Instagram — não misturar formatos entre posts. Carrossel: **3 a 7 slides**.

### Estrutura HTML base

```html
<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8">
<link href="https://fonts.googleapis.com/css2?family=Petrona:ital,wght@0,400;0,500;0,600;0,700;1,400&family=Archivo:wght@400;500;600;700&display=swap" rel="stylesheet">
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body {
    width: 1080px; height: 1350px; overflow: hidden;
    background: #faf8fc;
    font-family: 'Archivo', sans-serif;
    color: #211c2b;
  }
  .slide { position: relative; width: 1080px; height: 1350px; padding: 96px 88px; overflow: hidden; }
  .blob { position: absolute; width: 640px; height: 640px; border-radius: 50%;
    background: radial-gradient(circle, rgba(93,59,151,0.10) 0%, transparent 70%);
    top: -160px; right: -140px; pointer-events: none; }
  .logo { width: 300px; height: auto; align-self: flex-start; filter: brightness(0) invert(1); }
  .rule-mark::before { content: ''; display: block; width: 44px; height: 2px;
    background: currentColor; opacity: 0.45; margin-bottom: 20px; }
  h1 { font-family: 'Petrona', serif; font-weight: 600; letter-spacing: -0.022em;
    font-size: 80px; line-height: 1.05; color: #503484; }
  .lead { font-size: 34px; line-height: 1.6; color: #54505f; margin-top: 28px; max-width: 20ch; }
  .eyebrow { font-size: 16px; font-weight: 700; letter-spacing: 0.14em;
    text-transform: uppercase; color: #5f5b68; }
  .handle { position: absolute; right: 88px; bottom: 88px; font-size: 20px; color: #5f5b68; }
  .handle em { color: #5d3b97; font-style: normal; }
  .progress { position: absolute; left: 88px; bottom: 90px; display: flex; gap: 10px; }
  .progress span { width: 12px; height: 12px; border-radius: 50%; background: #dfdce6; }
  .progress span.active { background: #5d3b97; }
</style>
</head>
<body>
<div class="slide">
  <div class="blob"></div>
  <!-- Só na capa e no slide final: <img class="logo" src="logo.png" alt="Gota de Cura"> -->
  <div class="content"><!-- conteúdo do slide --></div>
  <div class="progress"><span class="active"></span><span></span><span></span></div>
  <div class="handle"><em>@</em>gotadecura_artesanais</div>
</div>
</body>
</html>
```

Numa capa ou fecho com fundo escuro, o `.progress` usa cores claras
(`background: rgba(255,255,255,0.3)`, ativo `#dacbf9`).

**Slide escuro precisa declarar a cor no `body`**, não só no `.slide` — senão o screenshot do
Puppeteer sai em branco.

### Tipos de post

| Formato | Diretriz |
|---|---|
| **Post único** (1 slide) | Tudo num slide. Frase de impacto, dado, dica curta, chamada para o blog. Leva o logo no topo (é capa e fecho ao mesmo tempo). Sem marcador de slide. |
| **Carrossel** (3–7 slides) | Slide 1 = capa/gancho, **logo no topo**, geralmente escuro (`#503484`), precisa parar o scroll. Slides 2 a N-1 = desenvolvimento, um conceito por slide, sem logo (rule-mark + gota no canto). Slide N = fecho/CTA, **logo no topo**, `gotadecura.com.br` grande ou convite para a visita/catálogo. |

---

## meta.json

Lido por `instagram-posts/scripts/export.mjs` — o script é a autoridade sobre o formato.

```json
{
  "title": "Título do post",
  "date": "YYYY-MM-DD",
  "type": "carousel | single",
  "template": "carrossel-educativo | chamada-blog | destaque-faixa | ficha-da-planta | bastidores",
  "format": "1080x1350",
  "slides": [
    { "file": "slide-01.html", "title": "Nome do slide", "description": "O que contém" }
  ],
  "caption": "Legenda completa pronta para copiar...",
  "hashtags": ["oleosessenciais", "hidrolatos", "aromaterapia"]
}
```

---

## Legenda (caption)

- **Usar emojis** — enriquecem o engajamento e tornam o texto escaneável. (Emojis são
  exclusivos da legenda. **Nunca** nos slides HTML.)
- Começar com um emoji ou frase que prenda a atenção no feed, ancorada na planta ou no processo.
- Emojis como marcadores de lista (`🌿 item`) ou pontuação visual.
- Tom conversacional e caloroso, sem promessa terapêutica.
- **Sem hashtags nas legendas** (`hashtags: []` no `meta.json`).
- Fecho padrão: em post de mostra de produtos, `🛒 Acesse e faça sua reserva em gotadecura.com.br!`; em todos, a assinatura `Gota de Cura, cuidando com amor 💖` como última linha. Nos demais CTAs (`👇`, `💬`) vale o contexto do post.

Emojis úteis por contexto:
| Contexto | Emojis |
|---|---|
| Planta / natureza | 🌿 🌱 🌸 🪻 🍃 |
| Destilação / processo | ⚗️ 💧 🔥 |
| Chácara / origem | 🏡 ☀️ 🐝 |
| Confiança / laudo | ✅ 🔬 📋 |
| Cuidado / acolhimento | 💜 🤲 |
| CTA / engajamento | 👇 💬 🔔 |

---

## Estrutura de arquivos

| O quê | Caminho |
|---|---|
| HTML dos slides | `instagram-posts/html/post-NN/` |
| PNGs exportados + `caption.md` | `instagram-posts/output/post-NN/` |
| Assets compartilhados (logo, gota, bandeiras) + índice | `instagram-posts/assets/` · `ASSETS.md` |
| Origem do logo (já copiado para `assets/logos/`) | `public/images/logos/logo.png` |
| Script de export | `node instagram-posts/scripts/export.mjs post-NN` (`--slides 1,3` para alguns) |
| Instalar deps (uma vez) | `cd instagram-posts && npm install` |
| Índice de posts | `instagram-posts/POSTS.md` (tabela + "Detalhes por post" + "Última atualização") |
| Templates de post (índice + `.md` + previews) | `instagram-posts/templates/` |
| Exportar previews dos templates | `node instagram-posts/scripts/export-templates.mjs [id]` |
| Template de referência (legado) | `instagram-posts/html/_template/` |

Se o Chrome/Chromium não for encontrado no export, definir `PUPPETEER_EXECUTABLE_PATH`
(macOS: `/Applications/Google Chrome.app/Contents/MacOS/Google Chrome`).

O próximo ID (`post-NN`) sai de olhar `instagram-posts/html/`.

---

## Referências no repo

- `instagram-posts/templates/TEMPLATES.md` — catálogo de templates com previews.
- `instagram-posts/html/_template/` — slide de referência com o sistema visual montado (legado).
- Posts anteriores em `instagram-posts/html/` — referência de layout, tom e conteúdo.
- `PRODUCT.md` — marca, público, anti-referências, princípios de design.
- `src/app/globals.css` — tokens de cor e tipografia canônicos.

---

## Definições do cliente

Editáveis pelo cliente na aba Configurações da galeria; o `sincronizar` traz as mudanças para cá.

### Sobre o negócio

<!-- definicao:negocio -->
Óleos essenciais e hidrolatos artesanais, destilados na Chácara da Mãe Luzia com plantas cultivadas sem agrotóxico e água de nascente. Também sabonetes, pomadas, sprays, tinturas e a linha infantil Gotinha de Cura. Diferencial: laudos e cromatografias publicados, para o cliente conferir que o que está no rótulo é o que tem no frasco. Visitas guiadas à chácara. Toda a renda sustenta os trabalhos assistenciais da Morada Espírita Prof. Lairi Hans.
<!-- /definicao:negocio -->

### Público-alvo

<!-- definicao:publico -->
Clientes e curiosos que valorizam origem, transparência de processo e conexão com a natureza: quem usa ou quer começar a usar óleos essenciais e hidrolatos, aromaterapeutas, e quem procura produtos artesanais de confiança. Querem entender o produto, conferir a procedência e comprar com segurança.
<!-- /definicao:publico -->

### Voz da marca

<!-- definicao:voz -->
Natural, artesanal, acolhedora. Voz calorosa e próxima, de quem conhece cada planta pelo nome e tem orgulho do que cultiva.

- A planta é a protagonista: nome popular e origem em destaque, nome científico como apoio.
- Ciência sem intimidar: laudos e cromatografias em linguagem de leigo.
- Frases curtas e concretas. Começar pela planta, pelo processo ou por uma cena da chácara.
- Nunca: tom de farmácia industrial, e-commerce genérico, MLM de óleos ou "bem-estar performático".
<!-- /definicao:voz -->

### Temas e restrições

<!-- definicao:temas -->
Temas: educativo (o que é, como usar, como ler um laudo), plantas e produtos do catálogo, bastidores da chácara, confiança (laudos, sem agrotóxico, água de nascente) e a Morada.

Restrições:
- Nunca prometer efeito terapêutico ou cura que não possa ser comprovado.
- Nunca chamar o hidrolato de "o que sobra", "a água que resta" ou "subproduto": óleo essencial e hidrolato são resultados da mesma destilação (o óleo leva o que é lipossolúvel, o hidrolato o que é hidrossolúvel) e têm o mesmo peso.
- Incluir cuidados de segurança quando o assunto pedir (gestantes, crianças, gatos e cães, não ingerir).
- Sem emojis nos slides (só na legenda). No máximo 1 travessão por slide.
<!-- /definicao:temas -->

### Nível de criatividade

<!-- definicao:criatividade -->
Ousado

Visual limpo e reconhecível, com algumas composições diferentes (cartões ilustrados, faixa de foto). Ajustar se preferirem mais ou menos ousadia.
<!-- /definicao:criatividade -->

### Contato e CTA

<!-- definicao:contato -->
Site: gotadecura.com.br (blog em gotadecura.com.br/blog, versão em inglês em gotadecura.com.br/en). Link na bio. Perfil: @gotadecura_artesanais.

Visitas à chácara pela página /visitas do site.

Hashtags: não usar nas legendas.
<!-- /definicao:contato -->

### Datas e frequência

<!-- definicao:datas -->
- 12/10 — Dia das Crianças (linha Gotinha de Cura)
- Novembro e dezembro — Vale-presente de fim de ano
<!-- /definicao:datas -->
