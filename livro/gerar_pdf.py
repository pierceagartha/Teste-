import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from reportlab.lib.pagesizes import A5
from reportlab.platypus import (BaseDocTemplate, PageTemplate, Frame, Paragraph, Spacer,
                                PageBreak, Table, TableStyle, Image, KeepTogether, NextPageTemplate)
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib import colors
from reportlab.lib.enums import TA_JUSTIFY, TA_CENTER, TA_LEFT
from reportlab.lib.units import cm

IMG = "/tmp/claude-0/-home-user-Teste-/3432074c-e5bb-52d2-a164-a4d22b0fa20b/scratchpad/img/"
OUT = "/home/user/Teste-/livro/Vale_a_Pena_Estudar.pdf"

NAVY = "#14213d"; GOLD = "#e09f1f"; GREY = "#6b7280"; GREEN = "#2a9d8f"; RED = "#c0392b"

def brl(x):
    return "R$ " + f"{x:,.0f}".replace(",", ".")

# ---------- numbers ----------
SM = 1621
YEARS = 35
def total(m, years=YEARS):  # 13 salarios por ano, valores de hoje
    return m * 13 * years

# ---------- charts ----------
plt.rcParams.update({"font.size": 11, "axes.spines.top": False, "axes.spines.right": False})

# 1 OECD premium
fig, ax = plt.subplots(figsize=(6, 3.4), dpi=200)
names = ["Média da\nOCDE", "Brasil", "Colômbia", "África\ndo Sul"]
vals = [54, 148, 150, 251]
cols = [GREY, GOLD, "#bfa15a", "#bfa15a"]
b = ax.bar(names, vals, color=cols, width=0.6)
for r, v in zip(b, vals):
    ax.text(r.get_x() + r.get_width()/2, v + 5, f"+{v}%", ha="center", fontweight="bold", color=NAVY)
ax.set_ylabel("A mais que quem tem só ensino médio (%)")
ax.set_ylim(0, 290)
ax.set_title("Quanto a mais ganha quem tem ensino superior\n(25 a 64 anos) - OCDE, Education at a Glance 2025", fontsize=10, color=NAVY)
plt.tight_layout(); plt.savefig(IMG + "oecd.png"); plt.close()

# 2 cumulative
fig, ax = plt.subplots(figsize=(6, 3.6), dpi=200)
scen = [("Fica no salário mínimo", SM, GREY), ("Sobe para R$ 2.500", 2500, GREEN),
        ("Sobe para R$ 3.500", 3500, GOLD), ("Sobe para R$ 5.000", 5000, NAVY)]
for n, m, c in scen:
    xs = list(range(0, YEARS + 1))
    ys = [m * 13 * x / 1000 for x in xs]
    ax.plot(xs, ys, label=n, color=c, lw=2.4)
ax.set_xlabel("Anos de trabalho"); ax.set_ylabel("Total recebido (R$ mil)")
ax.legend(frameon=False, fontsize=9)
ax.set_title("Quanto você recebe ao longo da vida (valores de hoje)", fontsize=10, color=NAVY)
plt.tight_layout(); plt.savefig(IMG + "cum.png"); plt.close()

# 3 compound
def fv(pmt, years, r=0.005):
    n = years * 12
    return pmt * (((1 + r) ** n - 1) / r)
fig, ax = plt.subplots(figsize=(6, 3.4), dpi=200)
ys = list(range(0, 31))
for pmt, c in [(100, GREY), (300, GREEN), (600, GOLD), (1000, NAVY)]:
    ax.plot(ys, [fv(pmt, y) / 1000 if y else 0 for y in ys], color=c, lw=2.4, label=f"R$ {pmt}/mês")
ax.set_xlabel("Anos guardando"); ax.set_ylabel("Patrimônio (R$ mil)")
ax.legend(frameon=False, fontsize=9)
ax.set_title("Guardar todo mês (retorno real hipotético de 0,5% ao mês)", fontsize=10, color=NAVY)
plt.tight_layout(); plt.savefig(IMG + "fv.png"); plt.close()

# 4 hours
fig, ax = plt.subplots(figsize=(6, 3.2), dpi=200)
labs = ["30 min/dia", "1 h/dia", "2 h/dia"]
hrs = [30 * 365 // 60, 365, 730]
b = ax.bar(labs, hrs, color=[GREY, GOLD, NAVY], width=0.55)
for r, v in zip(b, hrs):
    ax.text(r.get_x() + r.get_width()/2, v + 12, f"{v} h/ano", ha="center", fontweight="bold", color=NAVY)
ax.set_ylabel("Horas de estudo por ano"); ax.set_ylim(0, 850)
ax.set_title("Pouco por dia vira muito por ano", fontsize=10, color=NAVY)
plt.tight_layout(); plt.savefig(IMG + "hours.png"); plt.close()

# ---------- styles ----------
body = ParagraphStyle("body", fontName="Helvetica", fontSize=10.3, leading=15.2, alignment=TA_JUSTIFY,
                      spaceAfter=7, textColor=colors.HexColor("#1f2937"))
h1 = ParagraphStyle("h1", fontName="Helvetica-Bold", fontSize=21, leading=25, textColor=colors.HexColor(NAVY),
                    spaceAfter=6, spaceBefore=4)
kick = ParagraphStyle("kick", fontName="Helvetica-Bold", fontSize=9, textColor=colors.HexColor(GOLD), spaceAfter=2)
h2 = ParagraphStyle("h2", fontName="Helvetica-Bold", fontSize=13, leading=16, textColor=colors.HexColor(NAVY),
                    spaceBefore=10, spaceAfter=5)
quote = ParagraphStyle("quote", parent=body, fontName="Helvetica-Oblique", fontSize=11.5, leading=16.5,
                       textColor=colors.HexColor(NAVY), leftIndent=12, rightIndent=8, alignment=TA_LEFT)
small = ParagraphStyle("small", parent=body, fontSize=8.3, leading=11.5, textColor=colors.HexColor(GREY))
cap = ParagraphStyle("cap", parent=small, alignment=TA_CENTER, spaceAfter=10)
bul = ParagraphStyle("bul", parent=body, leftIndent=14, bulletIndent=2, spaceAfter=3.5)
cell = ParagraphStyle("cell", parent=body, fontSize=8.8, leading=11.5, alignment=TA_LEFT, spaceAfter=0)
cellb = ParagraphStyle("cellb", parent=cell, fontName="Helvetica-Bold", textColor=colors.white)
box = ParagraphStyle("box", parent=body, fontSize=10, leading=14.5, alignment=TA_LEFT, spaceAfter=0,
                     textColor=colors.HexColor(NAVY))

story = []
def P(t, s=body): story.append(Paragraph(t, s))
def B(items):
    for t in items:
        story.append(Paragraph(t, bul, bulletText="•"))
def chapter(n, title):
    story.append(PageBreak())
    P(f"CAPÍTULO {n}", kick); P(title, h1)
    story.append(Spacer(1, 4))
def H(t): P(t, h2)
def Q(t):
    t_ = Table([[Paragraph(t, quote)]], colWidths=[10.2*cm])
    t_.setStyle(TableStyle([("LINEBEFORE", (0,0), (0,-1), 3, colors.HexColor(GOLD)),
                            ("TOPPADDING",(0,0),(-1,-1),6),("BOTTOMPADDING",(0,0),(-1,-1),6)]))
    story.append(t_); story.append(Spacer(1, 8))
def BOX(title, t):
    t_ = Table([[Paragraph(f"<b>{title}</b><br/>{t}", box)]], colWidths=[10.4*cm])
    t_.setStyle(TableStyle([("BACKGROUND",(0,0),(-1,-1),colors.HexColor("#fdf3dc")),
                            ("BOX",(0,0),(-1,-1),0.8,colors.HexColor(GOLD)),
                            ("LEFTPADDING",(0,0),(-1,-1),9),("RIGHTPADDING",(0,0),(-1,-1),9),
                            ("TOPPADDING",(0,0),(-1,-1),8),("BOTTOMPADDING",(0,0),(-1,-1),8)]))
    story.append(KeepTogether([t_, Spacer(1, 9)]))
def IMGF(f, caption, w=10.4*cm, ratio=0.58):
    story.append(KeepTogether([Image(IMG + f, width=w, height=w*ratio), Paragraph(caption, cap)]))
def TABLE(rows, widths, head=True):
    data = [[Paragraph(str(c), cellb if (head and i == 0) else cell) for c in r] for i, r in enumerate(rows)]
    t = Table(data, colWidths=widths, repeatRows=1)
    st = [("GRID",(0,0),(-1,-1),0.4,colors.HexColor("#d1d5db")),
          ("VALIGN",(0,0),(-1,-1),"MIDDLE"),
          ("TOPPADDING",(0,0),(-1,-1),4),("BOTTOMPADDING",(0,0),(-1,-1),4)]
    if head: st += [("BACKGROUND",(0,0),(-1,0),colors.HexColor(NAVY))]
    for i in range(1, len(rows)):
        if i % 2 == 0: st.append(("BACKGROUND",(0,i),(-1,i),colors.HexColor("#f3f4f6")))
    t.setStyle(TableStyle(st)); story.append(t); story.append(Spacer(1, 10))

# ---------- cover ----------
def cover(c, d):
    w, h = A5
    c.setFillColor(colors.HexColor(NAVY)); c.rect(0, 0, w, h, fill=1, stroke=0)
    c.setFillColor(colors.HexColor(GOLD)); c.rect(1.6*cm, h-4.2*cm, 2.2*cm, 0.25*cm, fill=1, stroke=0)
    c.setFillColor(colors.white); c.setFont("Helvetica-Bold", 31)
    for i, l in enumerate(["VALE A PENA", "ESTUDAR?"]):
        c.drawString(1.6*cm, h-6.2*cm - i*1.25*cm, l)
    c.setFillColor(colors.HexColor(GOLD)); c.setFont("Helvetica-Bold", 13)
    c.drawString(1.6*cm, h-9.6*cm, "A resposta, com números, para quem")
    c.drawString(1.6*cm, h-10.3*cm, "ganha pouco e duvida do estudo")
    c.setFillColor(colors.HexColor("#cbd5e1")); c.setFont("Helvetica", 10)
    c.drawString(1.6*cm, h-12.2*cm, "Dados reais, contas simples, exemplos concretos")
    c.drawString(1.6*cm, h-12.8*cm, "e um plano prático para ganhar mais.")
    c.setFillColor(colors.HexColor(GOLD)); c.rect(1.6*cm, 2.6*cm, w-3.2*cm, 0.05*cm, fill=1, stroke=0)
    c.setFillColor(colors.white); c.setFont("Helvetica", 9)
    c.drawString(1.6*cm, 1.9*cm, "Guia financeiro e motivacional  |  Edição 2026")

def pagefn(c, d):
    c.setFont("Helvetica", 8); c.setFillColor(colors.HexColor(GREY))
    c.drawCentredString(A5[0]/2, 1.0*cm, str(d.page - 1))
    c.drawString(1.6*cm, A5[1]-1.1*cm, "Vale a pena estudar?")

doc = BaseDocTemplate(OUT, pagesize=A5, leftMargin=1.9*cm, rightMargin=1.9*cm, topMargin=1.8*cm,
                      bottomMargin=1.8*cm, title="Vale a pena estudar?", author="Guia financeiro")
fr = Frame(1.9*cm, 1.8*cm, A5[0]-3.8*cm, A5[1]-3.6*cm, id="f")
frc = Frame(1.6*cm, 1.6*cm, A5[0]-3.2*cm, A5[1]-3.2*cm, id="c")
doc.addPageTemplates([PageTemplate("cover", [frc], onPage=cover), PageTemplate("main", [fr], onPage=pagefn)])
story.append(NextPageTemplate("main")); story.append(PageBreak())

# ---------- front ----------
P("ANTES DE COMEÇAR", kick); P("Uma conversa honesta", h1)
P("Se você pegou este livro, é provável que pense algo parecido com isto: <i>\"estudar é chato, demora, e no fim "
  "continuo ganhando a mesma coisa\"</i>. Talvez você ganhe um salário mínimo hoje, talvez conheça gente que fez "
  "faculdade e está desempregada ou trabalhando em algo que paga pouco. Esse pensamento não é burrice nem preguiça. "
  "Ele nasce de coisas que você viu de verdade.")
P("Este livro não vai tentar te convencer com frases bonitas. Vai fazer outra coisa: colocar <b>números reais</b> na mesa, "
  "fazer as contas na frente de você, admitir onde a crítica ao estudo tem razão e mostrar onde ela erra. "
  "No fim, a decisão continua sendo sua, mas ela vai ser tomada com informação, e não com impressão.")
P("O foco aqui é <b>financeiro</b>, como você pediu. Não vamos falar de \"realização pessoal\" nem de \"amor ao saber\". "
  "Vamos falar de salário, de renda, de oportunidade e de dinheiro no bolso no fim do mês.")
Q("Pergunta central do livro: o tempo e o esforço que eu colocar em estudar voltam para mim em dinheiro? "
  "Se voltam, quanto, e como eu começo sem me afundar?")
H("Como usar este livro")
B(["Leia na ordem. Cada capítulo responde a uma objeção que você provavelmente tem.",
   "Os capítulos 2 e 3 trazem os dados. O capítulo 4 traz as contas. Do capítulo 8 em diante está o plano prático.",
   "Quando um número for <b>hipotético</b> (uma simulação), isso estará escrito. Quando for <b>dado oficial</b>, a fonte vem junto. "
   "Nada aqui é inventado e apresentado como se fosse estatística."])
BOX("Aviso de honestidade",
    "Estudar <b>não é garantia</b> de enriquecer, e nenhum livro pode prometer isso. O que os dados mostram é que, na média, "
    "estudar <b>aumenta muito as chances</b> e o valor da renda. Seu objetivo não é uma promessa, é melhorar suas probabilidades.")

story.append(PageBreak()); H("Sumário")
TABLE([["Cap.", "Tema"],
       ["1", "A dúvida é legítima: o que você viu é real"],
       ["2", "O que os números dizem (dados oficiais)"],
       ["3", "O que é, de fato, um salário mínimo"],
       ["4", "A conta de uma vida: o preço de ficar parado"],
       ["5", "Por que o estudo paga mais: o mecanismo"],
       ["6", "Sete mitos que seguram você onde está"],
       ["7", "\"Mas estudar é chato\": como mudar isso"],
       ["8", "Os caminhos: do mais barato ao mais ambicioso"],
       ["9", "Dinheiro de estudo + dinheiro guardado"],
       ["10", "O plano dos 12 meses"],
       ["11", "Perguntas difíceis, respostas diretas"],
       ["12", "Seu primeiro passo (hoje)"],
       ["", "Fontes e notas metodológicas"]], [1.6*cm, 8.8*cm])

# ---------- ch1 ----------
chapter(1, "A dúvida é legítima: o que você viu é real")
P("Vamos começar dando razão a você onde você tem razão. Seria desonesto dizer que estudar <i>sempre</i> funciona. "
  "Existem situações reais em que o estudo não pagou:")
B(["Pessoas que fizeram uma faculdade em uma área com poucas vagas e pagamento baixo.",
   "Pessoas que se formaram, mas nunca aprenderam nada prático e não conseguem mostrar o que sabem fazer.",
   "Pessoas que se endividaram para pagar um curso caro e que não tem reconhecimento.",
   "Pessoas formadas que trabalham em funções que não exigem diploma, por falta de vagas na região."])
P("Tudo isso acontece. Só que há um erro de raciocínio escondido aí, um erro que todo mundo comete: olhamos para "
  "<b>alguns casos que chamam atenção</b> e concluímos sobre <b>todos</b>.")
H("O erro dos poucos casos")
P("Você lembra do colega de faculdade que não arrumou emprego. Mas provavelmente não lembra com a mesma força de todos os "
  "colegas que silenciosamente conseguiram um bom emprego, porque essas pessoas não viram \"história\". Elas simplesmente "
  "foram trabalhar, ganharam um pouco mais, e a vida seguiu. O cérebro grava o drama e esquece o normal.")
P("Por isso a pergunta certa não é \"existe alguém que estudou e não deu certo?\". Existe, sempre vai existir. "
  "A pergunta certa é: <b>na média, quem estuda mais ganha mais?</b> E para isso precisamos de números de milhões de pessoas, "
  "não de histórias de vizinhos.")
H("Um exemplo que ajuda a pensar")
P("Pense em quem fuma. Existe o tio que fumou a vida toda e viveu até os 95 anos. Isso prova que fumar faz bem? Não. "
  "A estatística mostra que, <i>na média</i>, fumar encurta a vida, mesmo havendo exceções. Com o estudo é igual: "
  "existem exceções nos dois sentidos (gente que enriqueceu sem estudar, gente que estudou e não enriqueceu). "
  "O que importa é o padrão geral e o que ele significa para suas chances.")
Q("Você não vai viver a média. Mas suas chances são decididas pela média.")

# ---------- ch2 ----------
chapter(2, "O que os números dizem")
P("Vamos aos dados. Duas fontes de peso: o <b>IBGE</b> (órgão oficial de estatística do Brasil) e a <b>OCDE</b> "
  "(organização internacional que compara a educação de dezenas de países).")
H("Dado 1: o salário de quem tem faculdade, comparado a quem só tem ensino médio")
P("No relatório <i>Education at a Glance 2025</i>, a OCDE estimou que brasileiros de 25 a 64 anos com ensino superior "
  "ganham, em média, cerca de <b>148% a mais</b> do que quem concluiu apenas o ensino médio. Em linguagem simples: "
  "<b>mais de 2 vezes e meia o salário</b>. Na média dos países da OCDE, essa diferença é de cerca de 54%.")
IMGF("oecd.png", "Fonte: OCDE, Education at a Glance 2025 (valores conforme divulgados pela imprensa; algumas matérias citam 140% para o Brasil).")
P("Veja o que isso significa: o Brasil é um dos países onde <b>estudar mais compensa mais</b>. A diferença aqui é quase "
  "<b>três vezes maior</b> do que a média dos países ricos. Em outras palavras, a pessoa que duvida do estudo mora justamente em "
  "um dos lugares onde o estudo mais diferencia a renda.")
BOX("Atenção ao detalhe",
    "A matéria que analisamos aponta 148%; algumas publicações citam 140%. Os dois números dizem a mesma coisa: "
    "a diferença é <b>enorme</b>. Neste livro usamos 148% por ser o valor mais citado, mas o ponto central não depende do decimal.")
H("Dado 2: os mais pobres em escolaridade ganham muito menos")
P("O IBGE, na PNAD Contínua, mostra um padrão que se repete há anos: quanto maior o nível de instrução, maior o rendimento. "
  "Na divulgação de 2017, por exemplo, quem não tinha instrução recebia em média <b>R$ 842</b>, e quem tinha superior completo "
  "ganhava <b>cerca de três vezes</b> o que ganhava quem tinha apenas o ensino médio. Os valores em reais mudaram com os anos, "
  "mas a lógica, <b>quanto mais escolaridade, mais renda</b>, aparece em todas as edições da pesquisa.")
H("Dado 3: a média de renda no país")
P("Em 2024, o rendimento médio real dos brasileiros chegou a <b>R$ 3.057</b>, o maior valor desde 2012, segundo o IBGE. "
  "Se você ganha um salário mínimo (R$ 1.621 em 2026), está bem abaixo dessa média. Esse é um bom lembrete: a média de renda "
  "não é uma fantasia inalcançável; ela é o resultado de milhões de pessoas que, em grande parte, <i>estudaram um pouco mais "
  "ou se qualificaram em algo</i>.")
H("O que dizem os três dados juntos")
TABLE([["Fonte", "O que mostra", "Por que importa para você"],
       ["OCDE (2025)", "Superior paga cerca de 148% a mais que o ensino médio", "Diferença maior que a de países ricos"],
       ["IBGE (PNAD)", "Quanto mais estudo, maior a renda, em todas as edições", "O padrão é estável, não é modismo"],
       ["IBGE (2024)", "Renda média de R$ 3.057", "É quase o dobro do salário mínimo de hoje"]],
      [2.6*cm, 4.2*cm, 3.6*cm])
Q("Não é opinião. É o mesmo resultado em pesquisas diferentes, de instituições diferentes, em anos diferentes.")

# ---------- ch3 ----------
chapter(3, "O que é, de fato, um salário mínimo")
P("Vamos olhar com carinho para o número que está na sua realidade: <b>R$ 1.621</b> por mês (salário mínimo de 2026, "
  "reajuste de 6,79% sobre os R$ 1.518 de 2025).")
H("Quanto isso rende por ano")
TABLE([["Item", "Valor"],
       ["Salário mensal", brl(SM)],
       ["Por ano, com 13º (13 salários)", brl(SM * 13)],
       ["Por 35 anos de trabalho, valores de hoje", brl(total(SM))]],
      [6.5*cm, 3.9*cm])
P("Parece muito dinheiro em 35 anos, mas lembre: é o que você precisa para pagar <b>tudo</b> durante esse tempo "
  "(moradia, comida, transporte, saúde, família e aposentadoria). Nesse patamar, sobra pouco ou nada para guardar, para "
  "emergências, para oportunidades. Qualquer imprevisto vira dívida.")
H("O problema real do salário mínimo: ele não tem escada")
P("O salário mínimo é um <b>piso</b>. Em muitos empregos, ele é o ponto de partida e também o ponto de chegada: "
  "você pode trabalhar 5 anos, 10 anos, e o salário só acompanha o reajuste do governo. Não existe \"promoção\" porque "
  "a função, por si, não tem como crescer. É nesse ponto que o estudo muda o jogo: <b>ele cria a escada</b>.")
BOX("Pense assim",
    "Se você ganha R$ 1.621 e passa a ganhar R$ 2.500, isso é um aumento de cerca de <b>54%</b>. Não precisa virar médico para "
    "isso: precisa de uma qualificação que o mercado valorize. A distância entre o mínimo e a média nacional é um espaço enorme, "
    "e é nesse espaço que a maioria das pessoas pode crescer.")
P("Perceba uma coisa importante: o objetivo <b>não precisa ser</b> \"ficar rico\". Isso assusta e paralisa. "
  "O objetivo realista e poderoso é <b>sair do piso</b>. Passar de R$ 1.621 para algo entre R$ 2.500 e R$ 4.000 já muda "
  "completamente a vida de uma família, e a próxima conta mostra o quanto.")

# ---------- ch4 ----------
chapter(4, "A conta de uma vida: o preço de ficar parado")
P("Agora vamos fazer o exercício mais importante do livro. Atenção: os valores abaixo são <b>simulações hipotéticas</b> "
  "(não são dados oficiais). Servem para você enxergar o efeito acumulado de um aumento de renda.")
P("Premissas: 13 salários por ano, 35 anos de trabalho, valores de hoje (sem inflação). Compare quatro cenários:")
rows = [["Cenário", "Mensal", "Por ano", "Em 35 anos", "A mais que o mínimo"]]
for n, m in [("Fica no mínimo", SM), ("Sobe para 2.500", 2500), ("Sobe para 3.500", 3500), ("Sobe para 5.000", 5000)]:
    rows.append([n, brl(m), brl(m * 13), brl(total(m)), "-" if m == SM else brl(total(m) - total(SM))])
TABLE(rows, [2.7*cm, 1.9*cm, 2.0*cm, 2.2*cm, 2.4*cm])
IMGF("cum.png", "Simulação hipotética, valores de hoje, 13 salários por ano.", ratio=0.6)
P(f"Veja o cenário do meio: ganhar <b>R$ 3.500</b> em vez de R$ 1.621 significa <b>{brl(total(3500) - total(SM))}</b> a mais ao longo da vida. "
  f"Mais de <b>{(total(3500) - total(SM)) / total(SM):.1f} vezes</b> tudo o que você receberia no mínimo. Isso é uma casa, uma "
  "aposentadoria tranquila, uma faculdade para seus filhos, uma vida com margem de erro.")
H("O custo do estudo comparado ao ganho")
P("Imagine que você invista <b>R$ 3.000</b> em um curso técnico ou de qualificação (pode ser menos, existem opções gratuitas, "
  "veremos no capítulo 8) e isso lhe ajude a ganhar apenas <b>R$ 500 a mais por mês</b>, uma melhora bem modesta.")
TABLE([["Item", "Valor"],
       ["Custo do curso (hipotético)", "R$ 3.000"],
       ["Ganho extra por mês (hipotético)", "R$ 500"],
       ["Tempo para recuperar o investimento", "6 meses"],
       ["Ganho extra em 10 anos", brl(500 * 13 * 10)],
       ["Retorno sobre o investimento", f"{500 * 13 * 10 / 3000:.0f} vezes o que foi gasto"]],
      [6.5*cm, 3.9*cm])
P("Nenhuma aplicação financeira comum chega perto desse retorno. O estudo é, talvez, o investimento mais subestimado "
  "de quem ganha pouco: <b>o custo é pequeno e visível, o ganho é grande e acontece aos poucos</b>, e por isso as pessoas não enxergam.")
Q("Ficar parado não é grátis. Ele custa, todo mês, a diferença entre onde você está e onde poderia estar.")

# ---------- ch5 ----------
chapter(5, "Por que o estudo paga mais: o mecanismo")
P("Dados mostram <i>que</i> funciona. Agora vamos entender <i>por que</i>, porque quem entende o mecanismo consegue "
  "aplicá-lo mesmo sem diploma universitário.")
H("1. O mercado paga por escassez")
P("O salário não mede o quanto alguém se esforça. Mede <b>o quanto aquela habilidade é difícil de encontrar e útil para quem paga</b>. "
  "Se qualquer pessoa pode fazer uma tarefa com um dia de treino, existem muitos candidatos e o salário tende ao piso. "
  "Se poucas pessoas sabem fazer algo que dá lucro a uma empresa, o salário sobe. Estudar é, simplesmente, <b>o caminho de "
  "se tornar menos substituível</b>.")
H("2. Habilidade vira produtividade, e produtividade vira salário")
P("Uma empresa só paga mais a quem produz mais valor. Quem sabe operar uma máquina complexa, analisar dados, vender com "
  "técnica, cuidar da parte elétrica de um prédio ou programar um sistema produz mais por hora. Esse valor extra "
  "é o que se converte em salário maior.")
H("3. A automação chegou, e atinge mais quem faz tarefas repetitivas")
P("Tarefas simples e repetitivas são as primeiras a serem substituídas por máquinas e programas. "
  "Já funções que exigem julgamento, trato com pessoas, resolução de problemas e conhecimento técnico são mais protegidas. "
  "Estudar é <b>seguro de empregabilidade</b>, além de aumento.")
H("4. Estudo abre portas que nem existem ainda")
P("Muitos dos melhores empregos não aparecem em placas \"precisa-se\". Estão em processos seletivos, concursos, "
  "indicações, plataformas e empresas que exigem uma certificação mínima para sequer te receber. "
  "O estudo é a <b>chave de entrada</b> para esses espaços.")
H("5. O efeito rede")
P("Quem estuda convive com quem estuda: colegas, professores, grupos. É nesse ambiente que surgem indicações, vagas "
  "e parcerias. Parte importante do valor financeiro do estudo vem das pessoas que ele coloca no seu caminho.")
BOX("Resumo do capítulo",
    "Estudo = habilidade rara = produtividade maior = salário maior + proteção contra demissão + acesso a vagas melhores.")

# ---------- ch6 ----------
chapter(6, "Sete mitos que seguram você onde está")
myths = [
 ("\"Quem estuda não ganha nada, vejo muito formado desempregado.\"",
  "Existem desempregados formados, mas os dados da OCDE mostram que, na média, quem tem ensino superior ganha cerca de 148% "
  "a mais que quem só tem ensino médio. A exceção chama atenção; a regra passa despercebida."),
 ("\"Preciso de faculdade para ganhar bem.\"",
  "Não necessariamente. Cursos técnicos, certificações, ofícios qualificados (eletricista, soldador, mecânico de refrigeração, "
  "técnico de enfermagem, operador de máquinas CNC) e concursos que exigem ensino médio ou técnico pagam acima do mínimo, com custo e tempo menores."),
 ("\"Estudar é caro, não tenho dinheiro.\"",
  "Existem muitos caminhos gratuitos ou baratos: cursos do Sistema S, cursos públicos online, bolsas, cursos técnicos em escolas "
  "públicas, ProUni e Sisu. O capítulo 8 lista caminhos concretos."),
 ("\"Não tenho tempo, trabalho o dia inteiro.\"",
  "Você não precisa de horas. Meia hora por dia já soma mais de 180 horas por ano. O gráfico logo abaixo mostra isso. "
  "O problema raramente é falta de tempo e quase sempre é falta de rotina."),
 ("\"Já sou velho(a) demais.\"",
  "A pessoa que começa aos 35 ou 40 ainda tem cerca de 25 a 30 anos de trabalho pela frente. A conta do capítulo 4 continua valendo, só com menos anos."),
 ("\"Não tenho cabeça para estudar.\"",
  "Capacidade de aprender se desenvolve com prática e método. A sensação de \"não levo jeito\" geralmente vem de experiências ruins "
  "na escola, não de uma limitação real. Estudar algo prático, ligado ao seu emprego futuro, é muito diferente de decorar matéria escolar."),
 ("\"Vai demorar demais para dar resultado.\"",
  "Alguns resultados chegam em meses: um curso curto pode abrir uma vaga melhor. Outros levam 2 a 4 anos. "
  "Mas o tempo vai passar de qualquer jeito. A pergunta é onde você quer estar daqui a 3 anos."),
]
for m, a in myths:
    BOX("Mito: " + m, "<b>Realidade:</b> " + a)
IMGF("hours.png", "Cálculo simples: minutos por dia x 365 dias.", ratio=0.54)
P("Um curso técnico costuma ter entre 800 e 1.200 horas. Com 1 hora por dia, você soma 365 horas por ano. "
  "Em dois a três anos, isso é <b>uma formação inteira</b>, sem largar o emprego.")

# ---------- ch7 ----------
chapter(7, "\"Mas estudar é chato\": como mudar isso")
P("Aqui está a parte mais honesta do livro: <b>você tem razão, estudar do jeito que a escola ensinou costuma ser chato</b>. "
  "Decorar conteúdo sem saber para que serve, em sala lotada, é desmotivante. Mas isso é <i>um tipo</i> de estudo, não é "
  "<i>todo</i> o estudo.")
H("Troque \"estudar\" por \"aprender a fazer algo que paga\"")
P("O cérebro rejeita aprender o que parece inútil. Mas aprende rápido o que tem uso imediato. "
  "Quem aprende a instalar um chuveiro ou a mexer em uma planilha de verdade, porque vai ganhar com isso, "
  "vê o estudo de modo bem diferente. Escolha algo conectado a um <b>emprego ou renda que você quer</b>.")
H("Cinco táticas para tornar o estudo suportável")
B(["<b>Comece pequeno.</b> Dez minutos por dia, todos os dias, vencem três horas uma vez por mês. O hábito vem antes da intensidade.",
   "<b>Amarre a um gatilho.</b> Estude sempre depois do café, no ônibus, ou logo após o jantar. Horário fixo reduz a necessidade de força de vontade.",
   "<b>Estude por projeto.</b> Em vez de \"estudar elétrica\", monte uma instalação simples. Aprender fazendo prende mais do que ler.",
   "<b>Torne visível.</b> Marque num calendário cada dia de estudo. Ver uma sequência crescendo motiva.",
   "<b>Tenha um parceiro.</b> Um amigo ou familiar estudando junto aumenta muito a chance de continuar."])
H("A motivação vem depois da ação")
P("Quase todo mundo espera \"ter vontade\" para começar. Só que a vontade costuma aparecer <b>depois</b> que você começa, "
  "quando percebe progresso. Esperar o \"tesão\" para agir é esperar uma coisa que normalmente nasce da própria ação. "
  "Você não precisa sentir vontade. Precisa de um começo pequeno demais para ser recusado.")
BOX("Regra dos 10 minutos",
    "Prometa a si mesmo apenas 10 minutos. Se depois disso quiser parar, pare. Quase sempre você continua, e mesmo quando não, "
    "o hábito de aparecer todos os dias já está construído.")
H("Sobre a falta de vontade de sair da situação")
P("Se você sente falta de desejo de mudar, isso é comum e tem explicação: quando a vida é apertada, o cérebro entra em modo "
  "de sobrevivência e foca no curto prazo (pagar a conta de amanhã), o que reduz a capacidade de planejar mais longe. "
  "Isso não é defeito de caráter. É um efeito conhecido da escassez. O remédio é tornar o primeiro passo <b>pequeno, barato e concreto</b>, "
  "e olhar de vez em quando para a conta do capítulo 4.")

# ---------- ch8 ----------
chapter(8, "Os caminhos: do mais barato ao mais ambicioso")
P("Você não precisa escolher o caminho mais difícil. Veja os principais, em ordem aproximada de custo e tempo. "
  "Os valores de salário variam por região, empresa e época, então use a tabela como <b>mapa de direções</b>, não como promessa.")
TABLE([["Caminho", "Tempo típico", "Custo", "Para quem serve"],
       ["Concluir ensino fundamental ou médio (EJA, Encceja)", "Meses a 2 anos", "Gratuito", "Quem ainda não tem o certificado e é barrado em vagas por isso"],
       ["Cursos curtos de qualificação (Sistema S, cursos públicos e gratuitos)", "1 a 6 meses", "Gratuito ou baixo", "Começar já, testar uma área, ganhar a primeira certificação"],
       ["Curso técnico (enfermagem, eletrotécnica, mecânica, TI, logística...)", "1,5 a 2 anos", "Gratuito em escolas públicas ou bolsas", "Ótima relação custo-benefício para sair do piso"],
       ["Ofícios qualificados (eletricista, soldador, instalador, refrigeração)", "6 meses a 2 anos", "Baixo", "Quem prefere trabalho prático; muitas vezes permite renda por conta própria"],
       ["Concursos públicos (nível médio ou técnico)", "6 meses a 2 anos de preparo", "Baixo (materiais gratuitos online)", "Quem busca estabilidade e salário inicial acima do mínimo"],
       ["Faculdade (bolsa, ProUni, Sisu, Fies, EAD)", "2 a 5 anos", "Varia: pode ser gratuita", "Quem quer o maior impacto médio de renda no longo prazo"],
       ["Idiomas (inglês principalmente)", "Contínuo", "Gratuito a baixo", "Amplia vagas e pode aumentar a renda em qualquer área"]],
      [3.6*cm, 2.0*cm, 2.2*cm, 2.6*cm])
H("Como escolher sem errar")
B(["<b>Procure vagas reais.</b> Abra um site de emprego e veja quais cursos aparecem nas vagas que pagam de R$ 2.500 para cima na sua cidade. Estude o que o mercado local pede.",
   "<b>Converse com 3 pessoas</b> que fazem aquele trabalho. Pergunte quanto ganham, o que acham, como entraram.",
   "<b>Desconfie de promessas milagrosas.</b> Curso que garante \"ganhe R$ 10 mil em 30 dias\" é golpe. Verifique se a instituição é reconhecida pelo MEC.",
   "<b>Evite dívida grande.</b> Comece pelas opções gratuitas e baratas. Só assuma um financiamento depois de calcular se o salário futuro cobre a parcela.",
   "<b>Combine.</b> Muita gente começa com um curso curto, consegue um aumento e financia o próximo passo com o próprio salário maior."])
H("Exemplos de trajetórias comuns (ilustrativos)")
P("Os casos abaixo são <b>exemplos ilustrativos</b> de trajetórias que acontecem no mercado, não histórias de pessoas específicas:")
B(["<b>Auxiliar de produção para técnico.</b> Quem trabalha em fábrica e faz um curso técnico (por exemplo, mecatrônica ou segurança do trabalho) costuma ser promovido a função técnica, com salário acima do piso.",
   "<b>Atendente para analista.</b> Quem faz cursos de planilhas, dados e atendimento qualificado pode migrar de atendimento básico para funções administrativas ou de análise.",
   "<b>Ajudante para eletricista.</b> Quem aprende elétrica residencial passa a cobrar por serviço, e a renda deixa de ter teto fixo.",
   "<b>Do ensino médio para o concurso.</b> Estudar edital e provas de nível médio abre cargos públicos com salários iniciais acima do mínimo e estabilidade."])
P("Em todos os casos, o ponto é o mesmo: <b>cada degrau de qualificação abre uma faixa de salário que não existia antes</b>.")

# ---------- ch9 ----------
chapter(9, "Dinheiro de estudo + dinheiro guardado")
P("Estudar aumenta a renda. Mas para a vida mudar de verdade, falta o segundo passo: <b>transformar parte do aumento em patrimônio</b>. "
  "Muita gente aumenta o salário e aumenta o gasto na mesma proporção, voltando ao mesmo aperto.")
H("A regra do aumento dividido")
P("Quando seu salário subir, combine antes: <b>metade do aumento melhora sua vida agora; a outra metade é guardada</b>. "
  "Assim você sente o benefício e constrói segurança ao mesmo tempo.")
H("O poder de guardar todo mês")
P("O gráfico abaixo é uma <b>simulação hipotética</b>, com retorno real (acima da inflação) de 0,5% ao mês, só para mostrar o efeito de "
  "guardar com constância. Os retornos reais variam e não são garantidos.")
IMGF("fv.png", "Simulação hipotética. Retorno real de 0,5% ao mês não é garantido.")
rows = [["Guardando por mês", "Em 10 anos", "Em 20 anos", "Em 30 anos"]]
for p in [100, 300, 600, 1000]:
    rows.append([brl(p), brl(fv(p, 10)), brl(fv(p, 20)), brl(fv(p, 30))])
TABLE(rows, [2.9*cm, 2.5*cm, 2.5*cm, 2.5*cm])
P("Repare: <b>guardar R$ 300 por mês</b> durante 30 anos, na simulação, passa de <b>" + brl(fv(300, 30)) + "</b>. "
  "Guardar R$ 300 é bem mais fácil para quem ganha R$ 3.500 do que para quem ganha R$ 1.621. É aí que as duas ideias se encontram: "
  "<b>estudar cria a folga; guardar transforma a folga em liberdade</b>.")
BOX("Primeiro, a reserva de emergência",
    "Antes de qualquer investimento, junte o equivalente a alguns meses de gastos básicos em algo seguro e de fácil resgate. "
    "Ela evita que um imprevisto vire dívida e te faça abandonar os estudos.")

# ---------- ch10 ----------
chapter(10, "O plano dos 12 meses")
P("Um plano simples vale mais que um plano perfeito que nunca começa. Aqui está um roteiro de 12 meses que você pode adaptar.")
TABLE([["Período", "Meta", "Ações concretas"],
       ["Mês 1", "Decidir a direção", "Pesquisar vagas na sua cidade que pagam acima de R$ 2.500. Listar 3 profissões possíveis. Conversar com 3 pessoas da área."],
       ["Mês 2", "Escolher e se inscrever", "Escolher um curso (preferencialmente gratuito ou barato e reconhecido). Verificar prazos e documentos. Inscrever-se."],
       ["Meses 3 a 5", "Criar o hábito", "Estudar de 30 a 60 minutos por dia, em horário fixo. Marcar cada dia no calendário. Meta: nunca ficar 2 dias seguidos sem estudar."],
       ["Meses 6 a 8", "Praticar e mostrar", "Fazer pequenos trabalhos ou estágios dentro da área. Montar um currículo atualizado. Pedir indicações."],
       ["Meses 9 a 10", "Candidatar-se", "Enviar currículos para vagas melhores, inclusive na empresa atual. Pedir feedback quando não passar."],
       ["Meses 11 a 12", "Colher e planejar", "Negociar o aumento ou trocar de emprego. Aplicar a regra do aumento dividido. Escolher o próximo curso."]],
      [1.9*cm, 2.7*cm, 5.8*cm])
H("Se der errado no meio do caminho")
P("Vai haver semanas em que você não vai estudar. Isso é normal e não significa fracasso. A regra é: <b>nunca falhe duas vezes seguidas</b>. "
  "Perdeu um dia? Volte no dia seguinte, com os 10 minutos. O que destrói o progresso não é o tropeço, é a desistência depois dele.")
H("Indicadores simples para acompanhar")
B(["Dias estudados por mês (meta: 20 ou mais).",
   "Certificados ou módulos concluídos.",
   "Vagas melhores às quais você se candidatou.",
   "Aumento de renda obtido em reais por mês."])

# ---------- ch11 ----------
chapter(11, "Perguntas difíceis, respostas diretas")
qa = [
 ("Se estudar paga tanto, por que tanta gente estudada ganha pouco?",
  "Porque diploma não é o único fator. Área escolhida, região, experiência prática e capacidade de mostrar resultado também pesam. "
  "Por isso o livro insiste em escolher o que o mercado paga e em praticar, não só em colecionar certificados."),
 ("Os 148% valem para mim?",
  "É uma média. Você pode estar acima ou abaixo. Mas o importante é a ordem de grandeza: não estamos falando de 5% ou 10%, estamos falando de um ganho que pode "
  "mais do que dobrar a renda. Mesmo uma fração disso já seria enorme para quem ganha um salário mínimo."),
 ("Quem ganha mais já não era mais capaz desde o início?",
  "Pode haver um pouco disso (os economistas chamam de efeito de seleção). Mesmo assim, estudos que tentam separar os efeitos "
  "encontram que a educação aumenta a renda em si, e não só reflete o talento prévio. E habilidades técnicas são aprendidas, não nascem prontas."),
 ("E se a economia estiver ruim?",
  "Em crises, quem tem qualificação costuma perder o emprego menos e se recolocar mais rápido. Estudar durante uma fase ruim "
  "é também uma forma de se preparar para a retomada."),
 ("E se eu fizer tudo e não conseguir aumento no meu emprego atual?",
  "Então a qualificação passa a ser seu argumento para trocar de empresa, tentar concursos ou prestar serviço por conta própria. "
  "Habilidade é sua, vai com você para qualquer lugar. Isso é exatamente o que o salário mínimo sem qualificação não permite."),
 ("Vale a pena fazer faculdade paga e cara?",
  "Depende. Faça a conta: quanto vai custar no total, quanto o curso costuma pagar na prática na sua região e se a parcela cabe com folga. "
  "Se não fechar, procure bolsa, ProUni, Sisu, instituição pública ou um curso técnico antes."),
 ("Qual é a pior decisão possível?",
  "Não decidir. Quem não faz nada escolhe, na prática, continuar com a renda atual, e vê o custo de vida subir ao redor."),
]
for q, a in qa:
    P("<b>" + q + "</b>", h2)
    P(a)

# ---------- ch12 ----------
chapter(12, "Seu primeiro passo (hoje)")
P("Chegamos ao fim, e há uma coisa que precisa ficar clara: <b>você não precisa mudar a vida inteira hoje</b>. "
  "Precisa dar um passo que cabe nos próximos 30 minutos. Escolha um, agora:")
B(["Abrir um site de empregos e anotar 5 vagas que pagam mais que o seu salário atual, com o que elas pedem.",
   "Pesquisar se existe, na sua cidade, curso técnico ou de qualificação gratuito (Sistema S, escolas técnicas públicas, cursos públicos online).",
   "Se falta o ensino médio, pesquisar a inscrição no Encceja ou na EJA.",
   "Conversar com uma pessoa que ganha mais que você e perguntar como chegou lá.",
   "Colocar no calendário de amanhã 10 minutos de estudo."])
H("O resumo de tudo")
TABLE([["Pergunta", "Resposta curta"],
       ["Vale a pena estudar, financeiramente?", "Sim. Na média, a diferença de renda é muito grande (OCDE: cerca de 148% a mais com ensino superior)."],
       ["Preciso de faculdade?", "Não necessariamente. Cursos técnicos, ofícios e concursos também tiram do piso."],
       ["Quanto custa começar?", "Pode ser zero, existem opções gratuitas."],
       ["Quanto tempo leva?", "Alguns meses para o primeiro degrau; 2 a 4 anos para os maiores saltos."],
       ["Qual o risco de não fazer?", "Continuar no piso, sem escada, com o custo de vida subindo."]],
      [3.6*cm, 6.8*cm])
Q("Daqui a três anos, você vai estar três anos mais velho de qualquer jeito. A única decisão é o que vai ter mudado.")
P("Você não precisa gostar de estudar. Precisa gostar do que o estudo compra: uma renda maior, mais opções, menos medo de "
  "imprevistos, mais tempo para a família. Estude como quem investe, não como quem cumpre obrigação. "
  "<b>O melhor momento era anos atrás. O segundo melhor é hoje.</b>")
P("Boa sorte, e bom começo.")

# ---------- sources ----------
story.append(PageBreak())
P("FONTES E NOTAS", kick); P("Fontes e notas metodológicas", h1)
H("Dados oficiais usados")
B(["<b>OCDE, Education at a Glance 2025</b>: brasileiros de 25 a 64 anos com ensino superior ganham cerca de 148% a mais que quem só concluiu o ensino médio (média da OCDE: cerca de 54%); Colômbia: 150%; África do Sul: 251%. Alguns veículos reportaram 140% para o Brasil. Os números foram obtidos via cobertura da imprensa; confira a Tabela A3.5 da publicação original em oecd.org.",
   "<b>IBGE, PNAD Contínua</b>: rendimento médio real de R$ 3.057 em 2024 (maior desde 2012). Em edições anteriores (2017), quem não tinha instrução recebia em média R$ 842 e quem tinha ensino superior completo ganhava cerca de três vezes o rendimento de quem tinha ensino médio. Tabelas atualizadas por nível de instrução estão no site do IBGE.",
   "<b>Salário mínimo 2026</b>: R$ 1.621 (Decreto 12.797/2025), reajuste de 6,79% sobre os R$ 1.518 de 2025."])
H("O que é hipotético")
B(["As simulações dos capítulos 4 e 9 (cenários de renda, curso de R$ 3.000, guardar por mês) são <b>contas ilustrativas</b>, feitas com premissas declaradas (13 salários por ano, valores de hoje, retorno real de 0,5% ao mês). Não são previsões nem promessas.",
   "As trajetórias do capítulo 8 são <b>exemplos ilustrativos</b>, não casos de pessoas específicas.",
   "Prazos e faixas de salário das profissões variam por região, empresa e época. Pesquise vagas reais na sua cidade antes de decidir."])
H("Limites desta obra")
P("As médias não descrevem nenhum indivíduo em particular. Este livro não é consultoria financeira, educacional ou de investimentos. "
  "Antes de contratar curso pago ou financiamento, compare custos, verifique o reconhecimento da instituição junto ao MEC "
  "e calcule se a parcela cabe no seu orçamento.")

doc.build(story)
print("ok")
