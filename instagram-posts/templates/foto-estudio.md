# Template `foto-estudio`

> **Nível de criatividade:** 1 · Base. Composição fixa, sem texto e sem efeito sobre a foto.

A foto de estúdio do produto, refeita com IA, ocupa o slide inteiro. O único elemento fixo é o
logo completo em branco no canto superior direito.

## Preview

![](previews/foto-estudio/slide-01.png)

HTML em `previews/foto-estudio/`.

## Quando usar

- Mostra de um produto (óleo, hidrolato, sabonete, pomada, spray) em cenário de estúdio, com a
  planta ou os ingredientes em volta, gerado por IA a partir da foto real do produto.
- O rótulo já diz o que é; o resto (uso, cuidados, onde reservar) vai na legenda.

**Não use quando** a foto é real da chácara ou de um momento (é `foto-selo`, com a gota no canto),
ou quando o produto precisa de explicação em slides (é `ficha-do-produto` ou `ficha-da-planta`).

## Estrutura de slides

Slide único, 1080×1350. Duas camadas: a foto sangrada e o logo.

## Capa

```css
.photo { position: absolute; inset: 0; width: 1080px; height: 1350px; object-fit: cover; }
.logo  { position: absolute; top: 18px; right: 25px; width: 418px; height: auto; }
/* <img class="logo" src="../../assets/logos/logo-linhas-branco.png" alt="Gota de Cura"> */
```

Só quando o canto é claro demais e o logo some, um véu entre a foto e o logo:

```css
.veu { position: absolute; top: 0; right: 0; width: 820px; height: 440px;
  background: radial-gradient(ellipse 100% 100% at top right, rgba(48,28,12,0.62) 0%,
    rgba(48,28,12,0.48) 35%, rgba(48,28,12,0) 72%); }
```

## Slides internos

Não tem.

## Fecho

Não tem. O logo assina; handle e CTA vão na legenda, com o fecho de mostra de produto do
`BRAND.md` (`🛒 ...` e a assinatura `💖`).

## Imagens

- **Exige** 1 foto de estúdio em 4:5 (9:16 serve: o recorte se ajusta com `--foco`), `foto.jpg` na pasta do post, 1080×1350 no mínimo, **sem logo
  nem texto aplicado** (o logo é do template).
- Ao pedir a imagem à IA: partir da foto real do produto, produto no centro ocupando de metade a
  dois terços da altura, ingrediente verdadeiro da planta em volta, luz quente e suave, fundo
  desfocado em tom médio, canto superior direito calmo e sem folhas ou frutos.
- **Conferir antes de montar o post**, ampliando: nome popular, nome científico, diluição, volume,
  marca e slogan do rótulo, formato do frasco e da tampa, e se a planta e a flor são as certas.
  IA costuma deformar letras pequenas. Errou, gere de novo ou recomponha o rótulo da foto real.
- Edição leve: `melhorar-foto.py --forca 0.5` (a luz já vem pronta; o script recorta em 4:5 e
  remove metadados).

## Escala tipográfica

Não se aplica: o slide não tem texto.

## Variações permitidas

- Cenário, superfície e props (pedra, madeira, tecido, a planta do produto).
- Paleta do fundo, acompanhando a cor da planta.
- Um produto ou um pequeno conjunto da mesma linha.
- Largura do logo entre 390 e 440 px.
- Véu suave no canto, só quando necessário.

## Travas

- **Logo de linhas (`logo-linhas-branco.png`), branco e sem filtro, no canto superior direito.** Não
  trocar por `logo.png` com filtro: a gota vira uma mancha chapada.
  É a assinatura da série; mudar de lugar
  quebra o conjunto no feed.
- **Sem título, faixa, selo ou handle no slide.** A foto é uma peça de estúdio; o texto é do rótulo
  e da legenda. É exceção declarada ao handle de post único do `BRAND.md`.
- **A foto ocupa o slide inteiro**, sem moldura.
- **Produto fiel ao real.** Rótulo, frasco e planta iguais aos verdadeiros: a marca se apoia em o
  que está no rótulo ser o que tem no frasco.
- **Nunca usar a gota roxa (`selo-gota.png`) junto do logo.**

## Posts de referência

post-29 a post-35 (sprays de Natal). Origem do formato: arte do óleo essencial de lima-da-pérsia em cenário de estúdio.
