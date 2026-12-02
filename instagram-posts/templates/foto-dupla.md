# Template `foto-dupla`

> **Nível de criatividade:** 3 · Ousado. Fonte de exibição própria (Fraunces) no título, com uma palavra em contorno, e efeito de imagem (duas fotos como cartões inclinados em sentidos opostos, com selo de seta no encontro).

Duas fotos **inteiras** como cartões brancos inclinados, cada uma com seu rótulo, ligadas por um selo terracota com seta, sobre lilás profundo. Título enorme em Fraunces no topo. Slide único, para mostrar uma relação: antes e depois, canteiro e frasco, planta e produto.

## Preview

| Único |
|---|
| ![](previews/foto-dupla/slide-01.png) |

HTML em `previews/foto-dupla/`.

## Quando usar

- Duas fotos que **se explicam juntas**: planta e hidrolato, canteiro e destilação, a chácara de ontem e de hoje, frente e verso de um vale-presente.
- Pilar **Bastidores**, **Produto** ou **Educativo** quando a comparação é o conteúdo.
- Quando as duas fotos são verticais (celular) e nenhuma pode ser cortada.

**Não use quando** são mais de duas fotos em sequência: é `bastidores` ou `colagem-de-gotas` (carrossel). **Não use** para uma foto só: é `foto-em-moldura` ou `foto-e-titulo`. Para comparar mito e verdade em texto, é `mito-ou-verdade`.

## Estrutura de slides

| Slide | Tema | Papel |
|---|---|---|
| 1 | Escuro `#291945` | Logo e handle no topo, título gigante, dois cartões inclinados com rótulo, selo no meio, apoio. |

## Capa

```css
.box { position: absolute; top: 500px; width: 450px; height: 640px; border: 10px solid #fff; border-radius: 20px;
  overflow: hidden; box-shadow: 0 24px 50px rgba(0,0,0,0.38); background: #fff; }
.box.a { left: 78px; transform: rotate(-4deg); }   .box.b { left: 552px; transform: rotate(3.5deg); }
.box .bg { position: absolute; inset: -40px; width: calc(100% + 80px); height: calc(100% + 80px);
  object-fit: cover; filter: blur(28px) brightness(0.92); }                  /* a mesma foto, desfocada */
.box .fg { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: contain; }  /* inteira */
.chip { position: absolute; left: 14px; bottom: 14px; background: #fff; color: #503484; font-size: 20px; font-weight: 800;
  letter-spacing: 0.1em; text-transform: uppercase; padding: 12px 22px; border-radius: 999px; }
.badge { position: absolute; left: 484px; top: 780px; width: 112px; height: 112px; border-radius: 50%;
  background: #cd632d; color: #fff; border: 6px solid #291945; z-index: 2; }  /* Lucide arrow-right, 48px */
h1 { position: absolute; left: 70px; top: 190px; font-size: 108px; line-height: 0.94; }  /* Fraunces */
```

Blob lilás `radial-gradient(circle, rgba(137,97,199,0.34), transparent 66%)` atrás dos cartões. Logo branco (280px) e handle no topo.

## Slides internos

Não tem.

## Fecho

Não tem. O CTA vai na legenda.

## Imagens

- **Exige duas fotos**: `foto-a.jpg` e `foto-b.jpg`, em qualquer proporção, **sem recorte**. Mínimo 900px na maior dimensão cada uma.
- Cada foto vai em dois `<img>` (`.bg` e `.fg`), como no `foto-e-titulo`.
- As duas passam pela edição básica de luz e cor (Passo 3.6 da skill), com a **mesma força**, para parecerem do mesmo conjunto.

## Tipografia própria

Exceção ao `BRAND.md`: o **título** deste template usa **Fraunces** (Google Fonts), em vez do Petrona. Rótulos, apoio e handle seguem o `BRAND.md`.

```css
.display { font-family: 'Fraunces', serif; font-variation-settings: 'SOFT' 100, 'WONK' 1, 'opsz' 144;
  font-weight: 800; letter-spacing: -0.04em; }
.outline { color: transparent; -webkit-text-stroke: 3px #dacbf9; }
```

O `<link>` do Google Fonts é o mesmo do `foto-e-titulo` e do `frase-gigante`.

## Escala tipográfica

| Elemento | Tamanho |
|---|---|
| Título | 100–116px Fraunces 800, 2 linhas, até 12 letras por linha |
| Palavra em contorno | mesmo tamanho, itálico 700 |
| Rótulo (chip) | 20px Archivo 800 caixa alta |
| Apoio | 28px Archivo, até 2 linhas |

## Variações permitidas

- Palavra em contorno: a última do título (padrão) ou outra, **uma só**.
- Cor do contorno: `#dacbf9` (padrão) ou `#f0c8ae`.
- Inclinação dos cartões: -4° e +3,5° (padrão), ou -2° e +2°; sempre em sentidos opostos.
- Selo do meio: seta (`arrow-right`, padrão), `plus` (soma) ou nenhum.
- Fundo `#291945` (padrão) ou `#503484`.
- Apoio presente ou ausente (o conjunto sobe e centraliza).
- Posição do rótulo: canto inferior esquerdo (padrão) ou superior esquerdo.

## Travas

- **As duas fotos inteiras, sem corte, no mesmo tamanho de cartão.** Tamanhos diferentes viram hierarquia onde não há.
- **Cartões inclinados em sentidos opostos, no máximo 5°.** A inclinação é o efeito do template; igual nos dois lados parece erro, e mais que 5° tira a leitura do rótulo.
- **Rótulo em cada foto.** Sem ele o leitor não sabe o que está comparando e a seta perde o sentido.
- **Um selo só no meio, terracota, circular.** É o que faz as duas fotos lerem como par; terracota nunca vira fundo grande.
- **Fraunces só no título (e na palavra em contorno).** Rótulos, apoio e handle ficam em Archivo; texto corrido na fonte de exibição cansa e quebra a unidade do feed.
- **Texto sobre as fotos só no rótulo,** chip branco sólido, contraste AA.
- Herdadas do `BRAND.md`: `background` no `body` (slide escuro), logo branco, sem marcador de carrossel, nada de emoji, ícone Lucide real, no máximo 1 travessão.

## Posts de referência

Nenhum ainda.
