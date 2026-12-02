# Template `foto-em-moldura`

> **Nível de criatividade:** 2 · Expressivo. Mesmas fontes da marca; composição fora do padrão (moldura de papel inclinada, fita terracota), sem efeito sobre a foto.

A foto aparece **inteira**, como um objeto: impressa numa moldura de papel branca estilo
Polaroid, levemente inclinada, com uma fita terracota no topo e uma legenda curta em itálico
na margem de baixo. Slide único, fundo lilás liso.

## Preview

| Único |
|---|
| ![](previews/foto-em-moldura/slide-01.png) |

HTML em `previews/foto-em-moldura/`.

## Quando usar

- Uma foto que **não pode ser cortada**: um vale-presente, um rótulo, uma mesa de produtos, um
  cartão, um bilhete escrito à mão, um objeto sobre a bancada.
- Pilar **Produto** ou **Bastidores** quando a foto é "uma lembrança" mais que "uma cena".
- Post de respiro entre posts densos, com legenda curta no próprio slide.

**Não use quando** a foto é forte o bastante para sangrar na tela inteira: é `foto-selo`. **Não use**
para foto vertical da chácara com título grande ao lado: é `janela-em-arco` (a moldura não corta,
o arco corta). Se a foto pede título e apoio, é `foto-e-titulo`.

## Estrutura de slides

| Slide | Tema | Papel |
|---|---|---|
| 1 | Claro `#f3ecff` | Logo e handle no topo, moldura inclinada ao centro com a foto inteira e a legenda. |

## Capa

```css
.stage { position: absolute; left: 0; right: 0; top: 200px; bottom: 70px; display: flex; align-items: center; justify-content: center; }
.frame { position: relative; width: 780px; background: #fff; padding: 40px 40px 0; border-radius: 6px;
  transform: rotate(-2.5deg); box-shadow: 0 24px 60px rgba(41,25,69,0.22), 0 4px 12px rgba(41,25,69,0.10); }
.frame img { display: block; width: 700px; height: auto; }          /* a altura segue a foto: nunca corta */
.cap { height: 140px; display: flex; align-items: center; justify-content: center; text-align: center;
  font-family: 'Petrona', serif; font-style: italic; font-weight: 500; font-size: 46px; color: #503484; }
.tape { position: absolute; top: -28px; left: 50%; width: 200px; height: 56px; margin-left: -100px;
  background: rgba(205,99,45,0.88); transform: rotate(3deg); }
```

Logo à esquerda no topo (280px, sem filtro) e handle à direita na mesma linha.

## Slides internos

Não tem.

## Fecho

Não tem. O CTA vai na legenda do post.

## Imagens

- **Exige** uma foto, `foto.jpg`, que vai **inteira** na moldura. Largura de 700px no slide:
  entregue pelo menos 1400px de largura.
- Proporções aceitas: **4:5** (700×875, padrão), **3:2** (700×467) ou **1:1** (700×700). Acima de 4:5 de
  altura a moldura estoura o slide; recorte antes.
- Passa pela edição básica de luz e cor (Passo 3.6 da skill), mas **sem recorte 4:5 forçado**: o
  enquadramento da foto original é o enquadramento do post.

## Escala tipográfica

| Elemento | Tamanho |
|---|---|
| Legenda | 42–48px Petrona itálico, até 2 linhas |
| Logo | 280px |

## Variações permitidas

- Inclinação: `-2.5deg` (padrão), `+2.5deg` ou `-1deg`.
- Proporção da foto: 4:5, 3:2 ou 1:1 (a moldura acompanha; o conjunto continua centralizado).
- Fundo: `#f3ecff` (padrão), `#faf8fc` ou `#f1eef6`.
- Fita terracota `#cd632d` ou lilás `#dacbf9`, no topo ou no canto superior esquerdo.
- Legenda: presente (padrão) ou ausente (a margem de baixo fica em branco).
- Duas molduras sobrepostas (uma foto atrás, uma na frente), só com duas fotos do mesmo assunto.

## Travas

- **A foto nunca é cortada.** É a razão de ser do template; foto que não cabe vira outro template ou
  é recortada antes, fora do slide.
- **Moldura branca com margem de baixo maior que as laterais.** É o que faz parecer papel impresso,
  não um cartão.
- **Inclinação de no máximo 3°.** Mais que isso o conjunto parece bagunçado e a legenda perde a leitura.
- **Fita terracota pequena (até 200×56px).** Terracota nunca vira fundo grande.
- **Sem texto sobre a foto.** A legenda mora na margem da moldura, onde o contraste é AA garantido.
- Herdadas do `BRAND.md`: logo no topo, sem marcador de carrossel, nada de emoji, no máximo 1 travessão.

## Posts de referência

Nenhum ainda. Candidato: `post-22` (vales-presente impressos, hoje em `janela-em-arco`).
