# Template `foto-e-titulo`

> **Nível de criatividade:** 3 · Ousado. Fonte de exibição própria (Fraunces) no título, com uma palavra em contorno, e efeito de imagem (borda ondulada entre foto e bloco, selo terracota inclinado sobre a foto).

Foto **inteira** na metade de cima, sobre uma cópia desfocada dela mesma, separada do bloco lilás por uma borda ondulada. No bloco, um título enorme em Fraunces com uma palavra em contorno. Um selo terracota inclinado marca a foto. Slide único.

## Preview

| Único |
|---|
| ![](previews/foto-e-titulo/slide-01.png) |

HTML em `previews/foto-e-titulo/`.

## Quando usar

- Uma foto que precisa de **um título forte e uma linha de explicação**: a nova bancada da loja, a equipe numa visita, um lote novo, um evento.
- Foto em qualquer proporção (retrato, paisagem, quadrada): o fundo desfocado preenche o que a foto não ocupa.
- Pausa ousada entre posts mais explicativos do feed.

**Não use quando** o assunto é um post do blog: é `chamada-blog` (foto de fundo, botão de CTA). **Não use** quando a foto basta sozinha: é `foto-selo` ou `foto-em-moldura`. **Não use** para dado ou laudo: é `destaque-faixa` ou `rotulo-laudo`.

## Estrutura de slides

| Slide | Tema | Papel |
|---|---|---|
| 1 | Foto + lilás `#503484` | Foto no topo (770px), borda ondulada, bloco de texto, selo sobre a foto. |

## Capa

```css
.photo { position: absolute; top: 0; left: 0; right: 0; height: 770px; overflow: hidden; }
.photo .bg { position: absolute; inset: -40px; width: calc(100% + 80px); height: calc(100% + 80px);
  object-fit: cover; filter: blur(28px) brightness(0.92); }                  /* mesma foto, desfocada */
.photo .fg { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: contain; }  /* inteira */
.wave { position: absolute; top: 676px; left: 0; width: 1080px; height: 96px; }  /* SVG path fill #503484 */
.block { position: absolute; left: 0; right: 0; top: 770px; bottom: 0; background: #503484; padding: 20px 88px 0; }
h1 { font-size: 124px; line-height: 0.92; }                                  /* Fraunces, ver abaixo */
h1 em { font-style: italic; font-weight: 700; }                              /* + .outline: uma só palavra */
.sticker { position: absolute; top: 70px; right: 70px; width: 190px; height: 190px; border-radius: 50%;
  background: #cd632d; color: #291945; transform: rotate(-10deg);
  font-size: 30px; font-weight: 800; letter-spacing: 0.1em; text-transform: uppercase; }
```

Onda: `M0 52 C 160 6 340 6 520 46 S 900 98 1080 34 L1080 96 L0 96 Z`. Logo branco (250px) e handle na base do bloco.

## Slides internos

Não tem.

## Fecho

Não tem. O CTA vai na legenda.

## Imagens

- **Exige** `foto.jpg`, em qualquer proporção, **sem recorte**. Mínimo 1080px na maior dimensão.
- Dois `<img>` com o mesmo arquivo: `.bg` (cobre e desfoca) e `.fg` (contém, inteira).
- Passa pela edição básica de luz e cor (Passo 3.6 da skill), sem o recorte 4:5.
- `alt` descritivo da cena real.

## Tipografia própria

Exceção ao `BRAND.md`: o **título** deste template usa **Fraunces** (Google Fonts), em vez do Petrona. Apoio, selo, rótulos e handle seguem o `BRAND.md`.

```html
<link href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght,SOFT,WONK@0,9..144,300..900,0..100,0..1;1,9..144,300..900,0..100,0..1&family=Petrona:ital,wght@0,400;0,500;0,600;0,700;1,400&family=Archivo:wght@400;500;600;700;800&display=swap" rel="stylesheet">
```

```css
.display { font-family: 'Fraunces', serif; font-variation-settings: 'SOFT' 100, 'WONK' 1, 'opsz' 144;
  font-weight: 800; letter-spacing: -0.04em; }
.outline { color: transparent; -webkit-text-stroke: 3px #f0c8ae; }
```

## Escala tipográfica

| Elemento | Tamanho |
|---|---|
| Título | 116–130px Fraunces 800, 2 linhas, até 12 letras por linha |
| Palavra em contorno | mesmo tamanho, itálico 700 |
| Apoio | 28px Archivo, até 2 linhas |
| Selo | 28–32px Archivo 800 caixa alta |

## Variações permitidas

- Palavra em contorno: a última do título (padrão) ou outra, **uma só**.
- Cor do contorno: `#f0c8ae` (padrão) ou `#dacbf9`.
- Selo: texto ("Novo", "Chegou", "Hoje"), canto superior direito (padrão) ou esquerdo, inclinação entre -14° e +14°; ou nenhum.
- Altura da foto: 700 a 820px; a onda e o bloco acompanham.
- Fundo do bloco: `#503484` (padrão) ou `#291945`.
- Apoio presente ou ausente (o título sobe e o bloco respira).

## Travas

- **Foto inteira, sempre.** O desfoque existe para isso: nunca troque `contain` por `cover` no `.fg`.
- **Fraunces só no título (e na palavra em contorno).** Apoio, selo, rótulos, handle e legenda ficam em Archivo/Petrona; a fonte de exibição em texto corrido cansa e quebra a unidade do feed.
- **Uma só palavra em contorno.** Duas viram ruído e o contorno some em tela pequena.
- **Texto sobre a foto só no selo,** sólido terracota com texto `#291945`, que garante contraste. Título e apoio ficam no bloco.
- **Borda ondulada entre foto e bloco, e um selo terracota só.** São a assinatura do template; terracota nunca vira fundo grande.
- Herdadas do `BRAND.md`: `background` no `body`, logo branco, sem marcador de carrossel, nada de emoji, no máximo 1 travessão.

## Posts de referência

Nenhum ainda.
