/* MEGASTRUCTURE · falas_banco.js — BANCO DE FALAS DOS PEDESTRES (gerador combinatório)
   Carregue DEPOIS de falas.js. Troca C.fala() só para pedestres comuns (os 24 arquétipos);
   NPCs nomeados (Bram, Ravi, Iri...) continuam com as falas deles do falas.js.
   Em vez de guardar milhões de frases prontas (seriam centenas de MB), o banco guarda as peças
   (aberturas, núcleos por assunto, fatos de cada tipo de pedestre, lugares, horários, objetos...)
   e monta a frase na hora. A contagem exata vem de FALAS_BANCO.stats() — rode no console.
   Cada tipo de pedestre tem seus fatos/objetos/conselhos próprios; alguns blocos só valem para
   certos grupos (criança, fiel, trabalhador, golpista), então certas falas nunca saem para alguns. */
(()=>{
'use strict';
const C=typeof CITY!=='undefined'?CITY:window.CITY;if(!C)return;
const S=s=>s.split('|'),pick=a=>a[Math.random()*a.length|0];
const OLD=C.fala;

/* ---------- aberturas e fechos por estilo ---------- */
const OP={
tired:S('Ah...|*suspira*|Hmm...|Olha...|Sem pressa, tá?|Ai, minhas costas...|Deixa eu sentar um instante.|Pois é...'),
cheery:S('Ha!|Ora, ora!|Boa!|Com prazer!|Ei, amigo!|Que bom te ver!|Opa, opa!|Chega mais!'),
paranoid:S('Shhh...|Olhe por cima do ombro.|Escute bem.|Fale baixo.|Não aqui...|Chegue mais perto.|Eles ouvem tudo.|Quieto.'),
preacher:S('Irmão...|Que os cabos te guiem.|Escute a voz baixa.|Em silêncio, filho.|Os cabos ouvem.|Em nome do silêncio...|Ajoelhe o coração.|Paz, forasteiro.'),
flat:S('Preste atenção.|Pense comigo.|Veja bem.|Os fatos são claros.|Olhe pelo corredor.|Use a lógica.|Não é óbvio?|Ouça:'),
gruff:S('Hmpf.|Tá.|Ouve.|Sem rodeio:|Sem frescura:|Anda, fala logo.|Que foi agora?|Rápido:'),
sly:S('Hehe...|Entre nós...|Psiu.|Vem cá.|Tudo tem um preço, mas...|Ora, ora...|Chegue perto, querido.|Escuta, esperto:'),
kid:S('Ei, ei!|Moço!|Sabe o quê?|Psiu, escuta!|Opa!|Tio!|Olha só!|Ihh!'),
drunk:S('*hic*|Ôôô...|Escuta, parceiro...|Sabe... *hic*|Ahn...|Ei, amigão...|Vem cá, vem...|Opa, quem é você?'),
cold:S('Objetivamente:|Direto:|Registre isto.|Sem emoção:|Curto e claro:|Informação:|Dados:|Resumo:'),
scholar:S('Interessante...|Veja,|Segundo meus registros,|Cá entre nós,|Observe:|Curiosamente,|Anote isto:|Note bem:'),
kind:S('Ai, meu bem...|Com carinho:|Querido,|Olha, filho,|Claro, claro!|Vem cá, meu anjo.|Calma, querido.|Sente, descanse um pouco.'),
bored:S('Ahn...|É...|Tanto faz, mas...|Se insiste...|Pois é.|Hum.|Ok, vamos lá.|Anda, fala.'),
scared:S('A-ah...|Por favor, baixo...|Eu... eu acho que...|Ssshh!|Não me machuque, mas...|Ai, meu Deus...|Rápido, antes que...|Ahn... oi?')};
const TL={
tired:S('Só queria dormir.|Já deu por hoje.|Mas quem liga, né?|Estou exausto.|Enfim...|Cansa só de falar.|Depois a gente vê.|Que dia comprido.'),
cheery:S('Anime-se!|Tudo vai dar certo!|Volte sempre!|Bora que a vida é curta!|Hehe!|Sorria, é de graça!|Mais uma pra conta!|Fechou?'),
paranoid:S('Não conte pra ninguém.|Eles estão ouvindo.|Fique atento.|Confie em ninguém.|Entendeu?|Esqueça que me viu.|Olhe pra trás agora.|Apague isso da memória.'),
preacher:S('Que os cabos te protejam.|Amém.|A voz baixa sabe.|Arrependa-se a tempo.|Escute o silêncio.|Os cabos veem tudo.|Que o ferro te abençoe.|Vá em paz.'),
flat:S('É óbvio, não é?|Ninguém quer ver.|Prove o contrário!|Pense nisso.|A curva é mentira.|Abra os olhos!|Meça você mesmo.|Simples assim.'),
gruff:S('Fim de papo.|Não me faça repetir.|Segue teu caminho.|É isso.|Tá dito.|Agora some.|Não enrola.|Acabou.'),
sly:S('Mas você não ouviu isso de mim.|Isso custa, depois.|Hehe, esperto.|Guarde pra você.|Me deve uma.|Segredo nosso.|Tem preço, claro.|Hehe, sem pressa.'),
kid:S('Legal, né?|Eu sei tudo daqui!|Me dá uma moeda?|Corre que eles vêm!|Hihi!|Tá bom?|Ninguém sabe disso!|Juro!'),
drunk:S('*hic*|Quer um gole?|Perdi o fio... enfim.|Tudo gira...|Saúde!|Onde eu tava?|Me paga uma?|*arrota*'),
cold:S('Fim do registro.|Isso é tudo.|Prossiga.|Sem perguntas.|Anotado.|Sem comentários.|Relatório encerrado.|Confirmado.'),
scholar:S('Fascinante, não?|Há muito a aprender.|Estude, e viverá.|Mais uma lição.|Pense a respeito.|Conhecimento é sobrevivência.|Cite a fonte.|Registre isso.'),
kind:S('Cuide-se, tá?|Coma alguma coisa.|Deus te ajude.|Volte sempre, querido.|Você tem bom coração.|Se agasalhe.|Vai ficar tudo bem.|Um abraço.'),
bored:S('Que seja.|Mais alguma coisa?|Ninguém liga mesmo.|Pois é.|Próximo.|Foi isso.|Tanto faz.|Pode ir.'),
scared:S('Por favor, vá embora logo.|Eu não vi nada.|Tenho que me esconder.|Promete que não conta?|Ai, ai...|Não me envolva.|Vem alguém!|Já falei demais.')};
const OPC=S('Certo.|Bem,|Então:|Olha só:|Veja:|Pois bem.|Escuta:|Sabe de uma coisa?|Vou ser sincero:|Bom...|Deixa eu pensar...|Pra ser honesto,|É o seguinte:|Se quer saber,|Presta atenção:');
const TLC=S('Entendeu?|Era isso.|É o que sei.|Pense nisso.|Fica a dica.|E só.|Foi o que ouvi.|Guarde isso.|Não diga que não avisei.|Depois me conta.|É a vida.|Isso é tudo por agora.|Mais ou menos isso.|Você que sabe.|Boa sorte com isso.');
const LIG=S('Aliás, |Pra você ver: |E olha: |Além disso, |Mudando de assunto: |Já que perguntou, |Sabe? |Falando nisso, |E tem mais: |Só pra constar: |Por falar em coisa estranha: ');
const ADC=S('Meu conselho: {x}.|Um conselho: {x}.|Se me permite, {x}.|Ouça: {x}.|Pode crer: {x}.|Se quer viver, {x}.|Lembre-se: {x}.|Vou te dizer: {x}.|Aprendi na marra: {x}.|Regra de ouro: {x}.');

/* ---------- núcleo por assunto ({me} {role} {area}) ---------- */
const CORE={
greet:S('Olá, forasteiro.|Ei, você aí. Precisa de algo?|Ah, mais um rosto novo no Aterro.|Boa hora pra aparecer, ou má, depende.|Oi. Não costumo falar com estranhos, mas hoje estou de bom humor.|Chegou agora? Dá pra ver pelo jeito de andar.|Bem-vindo ao fundo do mundo.|Pode falar, ainda não fecharam minha boca.'),
bye:S('Até a próxima.|Vai com cuidado.|Siga seu rumo, forasteiro.|Nos vemos por aí, se houver sorte.|Boa sorte lá fora.|Fique vivo, é só o que peço.|Anda logo, antes que o semáforo mude.|Se der, volte vivo.'),
thanks:S('Por nada.|Não foi nada.|Fico feliz em ajudar.|Aqui embaixo a gente se vira junto.|Sem problema.|Só continue vivo, tá bom?|Agradecer é raro por aqui. Gostei.|Depois você retribui, sem pressa.'),
insult:S('Isso foi desnecessário.|Fale o que quiser, eu aguento.|Tá com raiva de quem, hein?|Respeito é raro, mas faz falta.|Ofensa não paga conta.|Guarde isso pra um Guardião.|Já ouvi pior, e de gente maior.|Se quer briga, escolha o lugar com cuidado.'),
name:S('Me chamam de {me}.|Sou {me}.|{me}, {role}, às ordens.|Meu nome é {me}, por aqui.|Pode me chamar de {me}.|{me}. E você, tem nome?|Registrado como {me}, mas ninguém lê registro.|{me}, {role}. Só isso.'),
how:S('Vivo, que já é muito.|Levando o dia como dá.|Podia ser pior.|Tem dia melhor, tem dia pior.|Ainda de pé, como vê.|Perguntaram faz tempo, e eu até esqueci a resposta.|Aguentando, igual todo mundo.|Hoje até que está suportável.'),
iri:S('Procurar alguém no Aterro é achar agulha em ferro-velho.|Já ouvi falar de uma mensagem cifrada, mas não sei de quem.|Pergunte nos hotéis e no Mercado, quem some costuma ser visto por lá.|Não conheço a Iri, mas vi muita gente sumir.|Sua irmã? Se está viva, está escondida.|Mensagem cifrada vale muito aqui. Cuidado com quem pergunta.|Quem procura gente sumida acaba sumindo também.|Se eu soubesse da Iri, não diria de graça.'),
flat:S('Pra quem nunca viu o céu, tudo é teto.|O mundo é o que a gente pisa.|Plano ou redondo, o Aterro está no fundo.|Dizem que existe um horizonte lá em cima.|Discutir o formato do mundo dá fome.|Cada um acredita no que consegue ver.|Já ouvi gente jurando que o mundo é um prato.|Se fosse redondo, a água escorria.'),
end:S('Todo dia aqui parece o último.|Dizem que é sexta. Todo mundo diz que é sexta.|Profecia vem e vai, a conta fica.|O fim do mundo já passou por aqui, só ninguém avisou.|Se acabar, que acabe com a luz acesa.|Já ouvi tanta data que perdi a conta.|O fim é só o começo de outra fila.|Quando acabar, espero estar dormindo.'),
robots:S('Os Guardiões batem primeiro e perguntam depois.|Fique longe dos Guardiões depois da meia-noite.|Eles têm ponto fraco nas juntas, dizem.|Um Guardião nunca esquece um rosto.|Os cães cegos ouvem passos a quarteirões.|Se um deles te notar, corra ou lute.|Guardião não dorme, e isso me dá medo.|Tem Guardião que ri, mas não de coisa boa.'),
sleep:S('O Hotel Poeira é o mais barato da região.|Durma num quarto trancado, nunca na rua.|Tem cama no Poeira e no Ninho.|Quem dorme na rua acorda sem os sapatos.|Descansar é um luxo aqui.|Um quarto com porta já é um tesouro.|Durma de dia, se a noite for perigosa.|Cama boa aqui é a que ninguém conhece.'),
food:S('Sopa quente resolve muita coisa.|A Tia Nilce vende sopa no Mercado.|Comida de verdade é rara por aqui.|Quem tem fome não escolhe.|Se achar ramen barato, compre dois.|Com o estômago cheio dá pra pensar.|Pão de ontem é pão de hoje, se tiver sorte.|Não pergunte de que é feita a carne.'),
heal:S('O Dr. Ferrugem cuida de ferido na Clínica.|Ferida aberta aqui infecciona rápido.|Procure a Clínica Ferrugem antes que piore.|Remédio é mais caro que bala.|Descanse e mantenha limpo.|Não deixe o corte esfriar sem tratar.|Água limpa vale mais que curativo.|Quem não se cuida vira estatística.'),
car:S('Carro bom é carro que liga.|No Ferro-Velho do Zeca tem peça pra tudo.|Dirija devagar, as ruas têm semáforo agora.|Carro estacionado é carro de alguém, ou quase.|Respeite o sinal vermelho, ou o seguro é seu.|Hover é rápido, mas esquenta fácil.|Cuidado com o cruzamento da faixa de pedestre.|Se bater, finja que foi o semáforo.'),
buy:S('Procure o Bram pra armas e o Ravi pra armaduras.|Tudo se compra, o resto se arranja.|O Mercado Podre tem de tudo, a preço de ouro.|Drox é o que manda aqui.|Peça boa não fica na prateleira.|Compre só o que precisa.|Pechinche, mas sem ofender.|Nada é barato, só menos caro.'),
job:S('Trabalho sempre tem, o difícil é voltar vivo.|Pergunte ao bar, ao Bram ou a quem andar sozinho.|Bico bom paga em drox e dá problema.|Fale com todo mundo, cada um precisa de algo.|Quem não faz, não come.|Missão não falta, falta gente confiável.|Se alguém oferecer serviço fácil, desconfie.|Aqui o trabalho acha você.'),
rumor:S('Dizem que tem movimento estranho nos cabos.|Ouvi que um Guardião sumiu perto do Depósito.|Corre um boato sobre a Cidadela, mas ninguém confirma.|Quem sabe demais costuma sumir.|Escutei uma mensagem cifrada no rádio.|Todo dia aparece uma história nova.|Falam de uma porta nova no subsolo.|Boato aqui tem dono e preço.'),
money:S('Drox não dá em árvore, forasteiro.|Se eu tivesse, não estava aqui.|Dinheiro aqui muda de mão rápido.|Quem dá hoje, pede amanhã.|Pergunte pra quem tem, não pra mim.|Cada drox conta.|Pedir dinheiro é arriscado, dar é pior.|Tudo que tenho cabe no bolso furado.'),
city:S('O Aterro é onde tudo que cai acaba.|Cada bairro tem dono e regra.|Anda rápido e perto dos postes dos semáforos.|{area} é perto daqui, cuidado.|Siga as ruas, evite os becos.|Se perder, volte à Rodoviária.|As faixas de pedestre são o único lugar seguro.|De {area} pra cá, ninguém dorme direito.'),
weather:S('Chuva aqui é ferrugem líquida.|Frio e escuro, o de sempre.|A luz aqui é emprestada.|Quando chove, as ruas esvaziam.|O tempo piora, nunca melhora.|De noite tudo fica mais perigoso.|Nublado desse jeito, até os Guardiões ficam quietos.|Tem dia que o céu parece mais baixo.'),
joke:S('Quer rir? Veja o preço da sopa.|Uma piada: o aluguel do Aterro.|O Guardião entra num bar. Ninguém ri.|Rir sai de graça, bem a minha cara.|Conheço uma piada, mas dói.|Rir é raro, aproveite.|O que o cabo disse pro poste? Nada, estava ocupado.|Piada boa aqui é a que não custa drox.'),
me:S('Você chegou de ônibus, todo mundo viu.|Forasteiro com cara de quem procura alguém.|Já te vi andando por aí.|Não sei quem é, mas parece que vai dar trabalho.|Tem cara de quem não vai ficar muito.|Alguém que anda perguntando demais.|Você tem jeito de quem já brigou hoje.|Seu rosto não me é estranho, e isso me preocupa.'),
fall:S('Não entendi bem, mas continue.|Hmm, interessante.|Pode repetir de outro jeito?|Sobre isso eu não sei.|Pergunte de outra forma.|Nem sempre entendo o que dizem.|Fala de um jeito que eu consiga responder.|Esse assunto me dá dor de cabeça.')};
const CURTO={greet:1,bye:1,thanks:1,insult:1,how:1,fall:1,name:1,joke:1};

/* ---------- peças compartilhadas (todos os pedestres) ---------- */
const SL={
l:S('no Mercado Podre|na Rodoviária|no Hotel Poeira|no Ninho|na Clínica Ferrugem|no Ferro-Velho do Zeca|na Forja Fria|debaixo da passarela|no Depósito|na Sé dos Cabos|perto da Cidadela|na praça|no beco atrás do bar|na fila do abrigo|nos corredores baixos|junto aos postes dos semáforos|no último andar de baixo|na beira do ferro-velho|no cruzamento da faixa de pedestre|atrás do muro caído|na escada que não leva a lugar nenhum|no túnel dos cabos|na calçada molhada|diante do semáforo quebrado|no canto mais escuro da rua|na esquina do Bram|perto do poço seco|na rua dos cabos|no pátio dos Guardiões|embaixo da ponte velha|na viela dos fundos|na entrada do Mercado'),
q:S('ontem|anteontem|há três dias|na semana passada|de madrugada|antes do último apagão|quando choveu forte|no turno da noite|hoje cedo|há uns dois meses|depois da última ronda|logo após o toque de recolher|no mês passado|na noite do apagão|há duas semanas|ainda de manhã|numa terça de neblina|bem antes do amanhecer|ontem à noite|quando o semáforo pifou|no dia do desabamento|na última sexta|há uma eternidade|agorinha mesmo'),
w:S('um Guardião|uma patrulha armada|um cão cego|um homem de capa|uma mulher de lenço vermelho|um menino de rua|um velho de muleta|um sujeito do Mercado|um cobrador de aluguel|um fiscal da Autoridade|um fiel da Sé|um estranho de olhos metálicos|um viajante perdido|um vizinho meu|alguém da Forja Fria|um entregador sem pressa|um mecânico bêbado|um informante de capuz|um desconhecido de casaco longo|um ex-milícia|uma criança sozinha|um vendedor sem barraca|um sujeito sem rosto|um bêbado perdido'),
s:S('com fome|com frio|com medo|com sono|sem esperança|de saco cheio|na pior|no limite|à beira do colapso|em paz, por sorte|de pé por teimosia|com a cabeça cheia|sem saber em quem confiar|com saudade de casa|de olho aberto|com o coração apertado'),
c:S('uma lanterna rachada|um rádio sem tampa|uma caixa trancada|um relógio de pulso|uma mala sem dono|um pacote sem remetente|uma chave estranha|um mapa rasgado|uma bateria nova|um cobertor limpo|um par de botas|uma garrafa de água limpa|um cabo de cobre|um sensor de Guardião|uma foto antiga|uma moeda rara|um caderno sem nome|uma pedra azul|uma luva de couro|um frasco de remédio|um pedaço de ferro quente|uma pilha de cartas|um capacete amassado|um disco de música velha'),
f:S('hoje à noite|amanhã cedo|antes do toque de recolher|depois da próxima ronda|quando a luz cair|até sexta|nos próximos dias|enquanto a chuva não vier')};
const NUMN=98;/* {n} = 2..99 */
const SZ={o:0,l:SL.l.length,q:SL.q.length,Q:SL.q.length,w:SL.w.length,s:SL.s.length,c:SL.c.length,f:SL.f.length,n:NUMN};

/* ---------- declarações genéricas, por grupo (A adulto, K criança, W trabalho, F fé, C golpe) ---------- */
const GEN={
'':[
'Vi {w} {l} {q} e não gostei do que vi.','{Q}, {w} passou {l} e ninguém disse nada.','Estou {s} desde que {w} apareceu {l}.',
'Perdi {c} {l} {q}. Ainda procuro.','Achei {c} {l} {q}, mas já passei adiante.','Sonhei com {c} caindo {l}. Acordei {s}.',
'Juro que {c} sumiu {l} {q}. Coisa estranha.','Quem vive {l} aprende a dormir {s}.','Evite {l} {f}, se quiser ficar inteiro.',
'Ouvi {w} comentando sobre você {l}. Não sei o que disse.','Se vir {w} {l}, finja que não me conhece.','{Q}, um rádio {l} chiou uma mensagem em código. Ninguém entendeu.',
'Não passe {l} {f}. Tem {w} esperando.','Ninguém dorme direito desde que {c} apareceu {l}.','Dizem que {c} vale {n} drox, mas ninguém prova.','Faz {n} dias que não vejo {w} por aí. Sinal ruim.'],
A:[
'Tudo {l} custa {n} drox a mais que {q}.','Tem gente {l} que paga {n} drox por {c}.','Troquei {c} por {n} drox {l}. Foi mau negócio.',
'Já apanhei de {w} {l}. Passou, mas eu lembro.','Lembro de quando era mais calmo {l}, antes do desabamento.','O aluguel subiu {n} drox {q}, e ninguém reclamou.',
'Dizem que {w} anda {l} cobrando {n} drox de quem passa.'],
W:[
'Meu turno {l} começou antes do apagão e ainda não acabou.','Faz {n} horas que estou {l} sem parar. Ando {s}.','O pagamento atrasou {n} dias de novo. Quem reclama some.','Se {w} aparecer {l}, finja que está trabalhando.'],
F:[
'Os cabos {l} cantaram {q}. Ouvi com clareza.','Rezei {l} por {n} minutos {q}, e a voz respondeu.','Dizem que {c} é um sinal. Eu vejo isso {l} todos os dias.'],
C:[
'Se precisar de {c}, tem {w} {l} que arranja. Não diga que fui eu.','Vendi {c} por {n} drox {l} e ninguém perguntou de onde veio.','Cuidado: {w} anda de olho em todo mundo {l}.'],
K:[
'Escondi {c} {l}. Não conta pra ninguém!','Corri de {w} {l} {q}. Eu fui mais rápido!','Achei {c} {l}! Vale {n} drox, eu acho.',
'Minha mãe disse pra eu não ir {l}, mas eu fui.','Contei {n} passos de um lado ao outro {l}. Sou bom nisso.','Vi {w} {l} {q}! Parecia um monstro.']};
const GRP={
kid:['K'],
worker:['A','W'],scrapper:['A','W','C'],merchant:['A','W','C'],courier:['A','W','C'],cook:['A','W'],barman:['A','W'],clerk:['A','W'],medic:['A','W'],
informant:['A','C'],gambler:['A','C'],prisoner:['A','C'],
cultist:['A','F'],prophet:['A','F']};
const grpOf=a=>GRP[a]||['A'];

/* ---------- fatos de cada pedestre: o = objetos, f = declarações, a = conselhos ---------- */
const AR={
poor:{o:S('um cobertor furado|meio pão duro|uma lata de sopa fria|um par de botas coladas com fita|a chave de um cômodo sem janela|um lampião a óleo|uma caixa de papelão grande|uma moeda velha de cobre|um casaco emprestado|um balde com goteira'),
 f:['Divido {o} com meu vizinho {l}.','{Q} perdi {o} {l} e ainda sinto falta.','Dormi {l} {q} com {o} por travesseiro.','Troquei {o} por {n} drox e me arrependi.','Minha vida cabe em {o} e mais nada.','Faz {n} dias que como pouco, mas ainda tenho {o}.','Guardo {o} {l}, escondido de todo mundo.','Se {w} me vê com {o}, leva embora.'],
 a:S('guarde seus drox|durma trancado|evite os Guardiões|nunca ande com fome|divida o que tiver|não confie em quem sorri demais|durma perto de outras pessoas|fuja do frio, não da fila')},
beggar:{o:S('uma caneca amassada|uma placa de papelão escrita à mão|um cachecol sem ponta|duas moedas de cobre|um saco de pão velho|uma muleta improvisada|um boné furado|uma garrafa de água turva|um cobertor emprestado|um pedaço de lona'),
 f:['Peço {l} desde o primeiro ônibus, sempre com {o} na mão.','{Q}, um desconhecido me deu {n} drox e {o}.','Quem pede {l} vê muita coisa, mas ninguém pergunta.','Já fui mecânico, antes de ficar só com {o}.','Conheço o horário de cada ronda {l}. Custa {n} drox pra contar.','Perdi {o} {q}, e junto foi o resto da dignidade.','Moeda pequena também ajuda. Já juntei {n} esta semana.','Durmo {l} com {o} por travesseiro.'],
 a:S('olhe nos olhos de quem pede|ajude quem pode, sem alarde|não ande com a carteira à mostra|nunca recuse pão, nem velho|conheça o horário das rondas|durma onde tem gente|guarde um pouco, sempre|não esmole perto dos Guardiões')},
merchant:{o:S('uma caixa de peças usadas|um lote de pilhas recicladas|um rolo de cabo de cobre|três lanternas rachadas|um saco de parafusos soltos|um rádio meio funcional|um pacote de remédio vencido|uma pilha de cartões antigos|um relógio que anda para trás|um par de botas de Guardião'),
 f:['Meu estoque agora é {o}, e olha que já foi pior.','Comprei {o} {l} por {n} drox. Negócio da China, se existisse China.','Cobro justo, mas {w} tentou me passar a perna {q}.','Tenho {o} pra vender {l}, preço de amigo.','Troco {o} por peças, se forem de boa qualidade.','{Q} fui assaltado {l}. Levaram {o}, e nem era o melhor.','Sempre digo: {o} hoje vale {n} drox, amanhã vale o dobro.','Minha barraca {l} paga o aluguel e mais nada.'],
 a:S('compare preços antes|cheque a mercadoria|não pechinche com Guardião|nunca pague adiantado|desconfie de promoção demais|conte o troco duas vezes|leve a própria sacola|pague em drox, que não mente')},
cook:{o:S('uma panela sem tampa|um saco de feijão encaroçado|um pouco de sal de verdade|uma concha de ferro|um pedaço de carne sem nome|um fogareiro a gás|três cebolas murchas|uma caixa de temperos misteriosos|um litro de caldo ralo|uma colher de pau rachada'),
 f:['Hoje a sopa leva {o}, e ninguém reclama.','Aprendi a cozinhar com {o} {l}.','Já servi {w}, e o sujeito pediu repeteco.','Gasto {n} drox por semana só em lenha, e ainda falta {o}.','{Q} faltou comida, e eu improvisei com {o}.','Minha receita secreta tem {o}. Não conte a ninguém.','A fila {l} dobra o quarteirão quando sai sopa.','Perdi {o} {q} num descuido, e a panela ficou vazia.'],
 a:S('coma enquanto está quente|traga sua tigela|pague o que deve|nunca recuse a primeira colher|lave as mãos, mesmo sem sabão|economize o sal|prove antes de reclamar|não beba água turva')},
barman:{o:S('uma garrafa de destilado de cabo|um copo trincado|um pano que já foi branco|uma caixa de gelo rachado|um barril quase vazio|uma bandeja entortada|três fichas de bebida|uma rolha rara|um balcão cheio de marcas|uma história que não conto'),
 f:['Já ouvi {w} confessar tudo por causa de {o}.','Aqui o balcão é confessionário, e cobro {n} drox por dose.','{Q} entrou {w} pedindo {o}. Saiu sem pagar.','Guardo {o} embaixo do balcão pra emergências.','Servi destilado a {w}, e a noite virou história.','O bar fecha às duas, mas {w} nunca vai embora.','Vi de tudo, mas {o} ainda me surpreende.','Fiado só pra quem tem cara de bom pagador. Já perdi {n} drox assim.'],
 a:S('beba devagar|não aceite copo de estranho|pague antes de brigar|saiba a hora de ir pra casa|sente perto da saída|não fale de política|segure o copo com as duas mãos|não prometa o que não pode pagar')},
clerk:{o:S('um carimbo gasto|uma pilha de formulários|um livro de registros|uma chave de quarto|uma caneta sem tinta|um relógio de parede parado|uma lista de hóspedes|um sino de balcão|uma gaveta emperrada|um cartaz de regras'),
 f:['Meu balcão é o mais silencioso do Aterro, graças a {o}.','Já registrei {w} com nome falso e {o}.','{Q} alguém tentou levar {o} sem pagar.','Durmo em pé atrás do balcão, abraçado a {o}.','Cobro {n} drox por noite, e ninguém discute.','Perdi {o} {q} e passei horas procurando.','Todo mundo que passa {l} deixa algo, nem que seja {o}.','Já vi {w} fugir sem pagar, deixando só {o}.'],
 a:S('pague adiantado|trancar a porta é de graça|não deixe pertences à vista|fale baixo depois das dez|cheque a cama antes de dormir|guarde o recibo|não puxe briga no corredor|respeite o horário do balcão')},
medic:{o:S('uma caixa de curativos|um frasco de antisséptico|duas ataduras limpas|um estetoscópio remendado|uma seringa reaproveitada|um saco de gaze|um termômetro rachado|um kit de suturas|uma maleta de remédios|um pacote de analgésicos'),
 f:['Cuido de todo mundo {l}, só com {o}.','{Q} atendi {w} com {o} e uma prece.','Remédio aqui custa {n} drox, mas dou desconto a quem não tem.','Perdi {o} {q} e improvisei com o que tinha.','Já costurei muita gente com {o}.','Vejo ferido todo dia {l}, e a maioria nem conta como se machucou.','Se {w} chegar machucado, mande pra mim.','Mal durmo desde que {o} acabou.'],
 a:S('mantenha o ferimento limpo|beba água antes de dormir|não espere o corte esfriar|procure a Clínica Ferrugem|descanse mesmo sem vontade|não tome remédio de estranho|durma de lado, respira melhor|lave as mãos antes de comer')},
scholar:{o:S('um caderno de capa rachada|um mapa dos corredores esquecidos|uma lupa riscada|um arquivo de páginas soltas|um livro sem capa|uma lista de nomes antigos|um mapa da cidade velha|um gravador quebrado|uma pilha de jornais antigos|um diário que não é meu'),
 f:['Estudo {o} há {n} dias, e ainda tem coisa que não entendo.','{Q} descobri {o} {l}. Valeu a viagem.','Cataloguei {o} {l}, mas ninguém liga pra história.','Segundo meus registros, {w} anda {l} desde sempre.','Troco informação por {o}, se for autêntico.','Perdi {o} {q} e fiquei de luto por uma semana.','A cidade velha deixou {o} como único testemunho.','Anoto tudo: registrei {w} {l} {q}.'],
 a:S('anote o que ouvir|desconfie de fonte única|compare versões|leia as paredes|proteja o papel da chuva|pergunte, mas escute a resposta|guarde cópias|duvide, mas com educação')},
conspiracist:{o:S('um recorte de jornal riscado|um fio vermelho enrolado|um mapa cheio de alfinetes|um gravador com fita velha|uma foto borrada de um Guardião|um relatório sem assinatura|uma lanterna coberta com fita|um caderno cheio de datas|um rádio sintonizado em nada|uma lista de nomes riscados'),
 f:['Tenho {o} que prova tudo, só preciso de mais {n} dias.','{Q} vi {w} {l} anotando placas. Coincidência? Duvido.','Cubro a parede com {o} pra ninguém me ler.','{Q}, os cabos {l} zumbiram diferente, e ninguém ligou.','Já me seguiram {n} vezes. A última foi {w}.','Perdi {o} {q}, e tenho certeza que foi sabotagem.','Só confio em quem enxerga {o} do mesmo jeito que eu.','Os Guardiões {l} sabem de {o}. Eles sempre sabem.'],
 a:S('olhe por cima do ombro|não fale perto de cabos|desconfie da luz|troque de caminho todo dia|anote tudo e esconda|não use o mesmo corredor duas vezes|cubra a câmera|confie só no que viu')},
prophet:{o:S('um cartaz de madeira lascada|um sino sem badalo|uma vela quase no fim|um pergaminho de papelão|uma pedra marcada com a data|um megafone sem bateria|uma túnica remendada|um relógio parado em sexta|um calendário riscado|um livro de cabos'),
 f:['Vi o fim, e é sexta, com {o} na mão.','{Q} uma luz falou comigo {l}. Disse que faltam {n} dias.','Já marquei o fim do mundo {n} vezes, e {o} prova que desta vez é verdade.','Os cabos vão cantar e o teto vai abrir. {w} já foi avisado.','Carrego {o} desde que o céu fechou.','Preguei {l} {q} e ninguém ouviu. Ouvirão.','O sinal estava {l}: {o} apareceu do nada.','Ninguém acredita até acontecer. Pergunte a {w}.'],
 a:S('arrependa-se|junte provisões|olhe pra cima|faça as pazes com quem odeia|perdoe antes de sexta|reze mesmo sem fé|não durma no último dia|escute os cabos')},
flatearth:{o:S('um prato de metal|uma régua de aço|um nível de bolha|um mapa em formato de disco|um cartaz de cartolina|uma bússola quebrada|um pedaço de cano reto|um fio de prumo|um espelho trincado|uma planta do corredor'),
 f:['Medi {l} com {o} e não achei curva alguma.','{Q} um sujeito jurou que o mundo é redondo. Mostrei {o}.','Já gastei {n} drox em {o} só pra provar.','O horizonte é uma mentira que {w} inventou.','Ninguém saiu do Aterro pra provar o contrário. Eu testei com {o}.','Carrego {o} comigo porque a verdade precisa de prova.','Pergunte {l}: ninguém nunca viu curva alguma.','Perdi {o} {q}, mas a Terra continua plana.'],
 a:S('olhe o horizonte|desconfie do globo|faça sua própria medição|use um nível de bolha|não acredite em mapa redondo|confie no que pisa|meça duas vezes|pergunte a quem nunca saiu')},
cultist:{o:S('um rosário de fios de cobre|um cabo benzido|uma vela preta|um manto de pano cinza|uma tigela de óleo|um sino de ferro|um livro de cantos baixos|um amuleto de fusível|um pedaço de cabo cortado|uma pena de metal'),
 f:['Rezei {l} com {o} por {n} minutos.','{Q} a voz baixa me falou {l}. Não repito o que disse.','Sirvo à Sé dos Cabos desde que perdi {o}.','Já escutei {w} sussurrar nos cabos, e não era humano.','Carrego {o} por fé, não por costume.','O silêncio é oração, e {o} é o altar.','A Irmã Calada me deu {o} {q}.','Quem escuta os cabos {l} nunca mais dorme igual.'],
 a:S('escute os cabos|visite a Sé|mantenha a fé|reze em silêncio|ofereça em vez de pedir|não toque no cabo errado|ajoelhe antes de falar|guarde o silêncio')},
courier:{o:S('um pacote lacrado|uma mochila térmica|três cartas sem remetente|uma caixa que vibra|um tubo de mensagens|uma moto sem placa|um capacete rachado|um mapa de atalhos|um envelope pesado|um pacote que não abro'),
 f:['Entrego {o} {l} sem perguntar o que tem dentro.','{Q} {w} me parou {l} e quis ver {o}. Corri.','Conheço cada atalho entre os becos, e levo {o} por todos.','Me pagam {n} drox por entrega, e {o} paga a moto.','Perdi {o} {q} e ainda devo explicações.','Já fui parado por Guardião {n} vezes, sempre com {o} na mochila.','Corro mais rápido quando levo {o}.','Nunca abro {o}. É a primeira regra.'],
 a:S('corra de noite|não abra o pacote|evite o Depósito|decore os atalhos|nunca pare em esquina|saia antes da ronda|leve água|use capacete')},
informant:{o:S('um caderninho de códigos|um rádio escondido|uma lista de nomes|um relógio com escuta|uma foto de um rosto|um envelope fino|um mapa de rondas|uma chave de armário|um cartão sem nome|um gravador pequeno'),
 f:['Sei quem entra e sai {l}, e guardo tudo em {o}.','{Q} vendi uma informação {l} por {n} drox.','Tenho olhos em cada quarteirão, e {o} em cada bolso.','Quem fala demais paga caro. Aprendi com {w}.','Ouvi nos cabos {l} que {w} está procurando alguém.','Perdi {o} {q} e agora tem muita gente que sabe demais.','Cobro mais de quem tem pressa. Hoje o preço é {n} drox.','Só passo informação a quem me mostra {o}.'],
 a:S('não pergunte alto|pague antes de ouvir|desconfie de graça|vá embora sem olhar pra trás|nunca anote o que ouvir|use nome falso|ande em grupo|fale perto de barulho')},
scrapper:{o:S('uma placa-mãe de Guardião|um motor de hover queimado|três metros de cabo de cobre|um painel solar rachado|uma bateria que ainda carrega|um bloco de aço velho|uma engrenagem enorme|um saco de parafusos|um sensor de cão cego|uma luva blindada'),
 f:['Achei {o} {l} {q} e fiquei rico por uma noite.','Catar sucata é meu ofício, e {o} é minha melhor peça.','Já fui soterrado {n} vezes, sempre atrás de {o}.','Troco {o} por {n} drox no Ferro-Velho.','Guardião quebrado vale ouro, e {o} é prova disso.','Conheço os melhores lixões, mas {w} sempre chega antes.','Perdi {o} {q} num desabamento.','{Q} vi {w} levando {o} {l}. Quase briguei.'],
 a:S('cheque antes de pegar|leve luvas|não cate em ruína instável|nunca pegue o que brilha|teste a bateria antes de comprar|trabalhe com companhia|corte o fio antes de puxar|chegue antes do amanhecer')},
worker:{o:S('uma marmita fria|um capacete trincado|uma chave de fenda enferrujada|um par de luvas furadas|um crachá de operário|uma garrafa de café ralo|um macacão remendado|uma caixa de ferramentas|um relógio de ponto|um saco de pão amanhecido'),
 f:['Meu turno começa antes do apagão, e eu só tenho {o}.','A fábrica paga mal e atrasa. {Q} perdi {o} e fiquei sem almoço.','Carrego peças de Guardião {n} horas por dia.','Já vi {w} desmaiar de cansaço {l}.','Minhas costas reclamam toda vez que levanto {o}.','Sonho com um dia de folga e {o} novo.','Ganho {n} drox por turno. {o} custa quase isso.','Perdi {o} {q}, e o chefe ainda descontou.'],
 a:S('use luvas|cuide da coluna|não encare o chefe|durma quando puder|leve marmita|não aceite hora extra grátis|alongue antes do turno|guarde seu crachá')},
gambler:{o:S('um dado viciado|um baralho marcado|três fichas de metal|uma carta na manga|um cartão de aposta|uma moeda de dois lados|um maço de cartas gastas|uma ficha rara|um papel de dívidas|um relógio penhorado'),
 f:['Perdi {n} drox {l} {q}, mas ainda tenho {o}.','Aposto em tudo, até em quem sai vivo da ronda, e {o} é minha sorte.','{Q} ganhei {o} jogando contra {w}.','Tenho um esquema pra dobrar drox com {o}.','Cartas são minha segunda pele, e {o} é a terceira.','O Aterro é uma grande aposta, e {o} é a minha ficha.','Já perdi {o} apostando em cão-ferro.','Devo {n} drox a {w}, mas pago amanhã.'],
 a:S('nunca aposte tudo|desconfie de dado viciado|saiba a hora de parar|conte as cartas|não jogue de estômago vazio|nunca aceite fiado|olhe as mãos do dono da mesa|guarde um pouco pra amanhã')},
drunk:{o:S('uma garrafa pela metade|um copo sem fundo|um cantil de destilado|um chapéu torto|uma caixa de fichas de bar|um banquinho quebrado|um pedaço de pão duro|um guardanapo com rabiscos|um isqueiro sem gás|uma moeda grudenta'),
 f:['Bebo pra esquecer o turno, e {o} ajuda.','{Q} acordei {l} abraçado a {o}.','O bar fecha, eu não. Sempre sobra {o}.','Já vi coisas {l} que não conto sóbrio.','Perdi a conta dos copos e de {o}.','A mulher do bar me fia {n} drox por semana.','Dei {o} pra {w} e nem lembro por quê.','Minha casa é o banco da praça, com {o} por vizinho.'],
 a:S('não beba o que não conhece|segure o copo com as duas mãos|vá pra casa cedo|nunca durma na calçada|não conte o que ouviu|coma antes de beber|tenha alguém que te leve embora|beba água entre as doses')},
kid:{o:S('uma bolinha de gude|um pedaço de doce velho|um carrinho de lata|uma lanterna de dedo|um boneco sem cabeça|um pedaço de giz|uma moeda brilhante|um bilhete rasgado|uma pipa remendada|um chapéu grande demais'),
 f:['Achei {o} {l} {q}! É meu agora.','Eu sei tudo daqui, até onde {w} esconde {o}.','Ganhei {n} drox de um moço e comprei {o}.','Minha mãe disse pra eu não ir {l}, mas fui buscar {o}.','Corro mais que qualquer Guardião, até com {o}.','Vendo informação por {o}. Quer comprar?','{Q} escondi {o} {l}. Não conta!','Peguei {o} de {w} e saí correndo.'],
 a:S('corre quando eu mandar|segue pelos becos|esconde a carteira|não fala com estranho|dá uma moeda pra mim|não vai pro Depósito|olha pra cima|faz de conta que não me viu')},
veteran:{o:S('uma medalha sem fita|um colete rasgado|uma bota de combate|uma faca de trincheira|um cantil amassado|uma foto da antiga milícia|um rifle sem bala|uma bússola de campo|um cinto de munição|uma cicatriz que mostro'),
 f:['Servi a milícia antes dos Guardiões, e guardo {o} desde então.','{Q} vi {w} {l} e reconheci o jeito de andar.','Já enfrentei {w} com nada além de {o}.','Deixei {n} companheiros {l}. {o} é o que sobrou.','Conheço os pontos fracos dos Guardiões, e {o} ajuda.','Perdi {o} {q} e ainda sinto no ombro.','Treinei {n} recrutas com {o}, e nenhum voltou inteiro.','Durmo com {o} embaixo do travesseiro.'],
 a:S('mire nas juntas|nunca corra de costas|desligue o sensor|durma com um olho aberto|não confie em farda|cubra a retaguarda|leve água sempre|conheça a saída antes de entrar')},
refugee:{o:S('uma trouxa de roupas|um documento rasgado|uma foto desbotada|um cobertor de lã|uma mala sem alça|uma garrafa de água suja|um mapa dos andares de cima|um saco de provisões|uma carta sem endereço|um xale de pano velho'),
 f:['Fugi dos andares de cima com só {o}.','{Q} dormi {l}, abraçado a {o}.','Já fui revistado por {w} e quase perdi {o}.','Ando há {n} dias sem uma cama de verdade.','Não tenho casa, só {o} e a vontade de continuar.','Perdi {o} {q} e achei que seria o fim.','Ouvi dizer que {l} aceitam gente sem documento.','Sonho com {o}, o que restou da vida antiga.'],
 a:S('não mostre documento|durma perto de outros|aprenda os horários da ronda|peça ajuda a quem tem criança|guarde comida pro dia seguinte|use roupa escura|não diga de onde veio|evite as grandes ruas')},
viajante:{o:S('uma mala de couro rachada|um bilhete de ônibus amassado|um mapa de papel|um guarda-chuva quebrado|uma lanterna de viagem|um casaco empoeirado|uma garrafa vazia|um caderno de endereços|um chapéu de abas largas|um sapato com bolha'),
 f:['Cheguei de ônibus faz {n} dias, e ainda carrego {o}.','{Q} perdi {o} {l} e tive que seguir sem.','Pergunto onde dormir {l} e ninguém responde.','Vi {w} {l} e entendi onde estou.','Troco {o} por informação de rota.','Viajei muito, mas nunca vi lugar onde {o} custasse tanto.','Dormi {l} {q}, de olho em {o}.','Tudo que sei desta cidade veio de {w}.'],
 a:S('peça indicação a quem tem pressa|guarde o bilhete|durma onde tem luz|não ande à noite|leve água|desconfie de guia grátis|pergunte o preço antes|carregue o mapa dentro do casaco')},
mother:{o:S('uma lata de leite em pó|uma mamadeira rachada|um cobertor pequeno|uma sacola de fraldas|um brinquedo remendado|um pente de criança|um vidro de xarope|uma caixa de papinha|um chapéu de lã|uma foto de família'),
 f:['Procuro {o} há {n} dias, e ainda nada.','{Q} ouvi dizer que {l} vendem {o}. Fui lá, e já tinham acabado.','Cuido dos meus com {o} e uma oração.','Perdi {o} {q} e passei a noite chorando baixinho.','Já pedi ajuda a {w}, mas ninguém tem sobrando.','Meu filho dorme melhor com {o} perto.','Troco {o} por um pouco de comida.','Se eu pudesse, levava meus filhos pra um lugar sem Guardião.'],
 a:S('cuide de quem não pode pedir|não deixe criança sozinha|guarde sempre um pouco pra amanhã|dê o que puder|confie em outra mãe|aprenda a ouvir o choro|esconda a comida|durma de dia, se der')}};
const ARQS=Object.keys(AR);

/* ---------- montagem ---------- */
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1),low=s=>s.charAt(0).toLowerCase()+s.slice(1);
const fillS=(t,A)=>t.replace(/\{(o|l|q|Q|w|s|c|f|n)\}/g,(m,k)=>k=='o'?pick(A.o):k=='n'?String(2+(Math.random()*NUMN|0)):k=='Q'?cap(pick(SL.q)):pick(SL[k]));
const fillM=(t,n)=>{const d=n.def,A=C.areaHere?C.areaHere():'aqui';return t.replace(/\{me\}/g,d.name||'alguém').replace(/\{role\}/g,(d.role||'morador').toLowerCase()).replace(/\{area\}/g,A)};
const genPool=a=>{let p=GEN[''];for(const g of grpOf(a))p=p.concat(GEN[g]);return p};
const POOL={};for(const a of ARQS)POOL[a]=genPool(a);
const montar=(a,st,it,n)=>{
 const A=AR[a],curto=CURTO[it],core=CORE[it]||CORE.fall,o=[];
 let ab='';if(Math.random()<.7)ab=pick(OP[st]||OP.gruff);else if(Math.random()<.5)ab=pick(OPC);
 if(ab)o.push(ab);
 let cr=pick(core);if(ab.slice(-1)==','&&cr.indexOf('{me}')!==0)cr=low(cr);
 o.push(n?fillM(cr,n):cr);
 if(Math.random()<(curto?.5:.85))o.push(fillS(pick(A.f),A));
 if(Math.random()<(curto?.15:.45)){const lg=pick(LIG);let g=fillS(pick(POOL[a]),A);if(lg.slice(-2)==', ')g=low(g);o.push(lg+g)}
 if(Math.random()<(curto?.25:.55))o.push(pick(ADC).replace('{x}',pick(A.a)));
 o.push(Math.random()<.65?pick(TL[st]||TL.gruff):pick(TLC));
 return o.join(' ').replace(/\s+/g,' ').replace(/ ,/g,',').trim()};
C.fala=(n,it)=>{
 const d=n.def||{};
 if(d.named||!AR[d.arch])return OLD?OLD(n,it):null;
 let s;for(let t=0;t<5;t++){s=montar(d.arch,d.style||'gruff',it,n);if(s!=n.lastFala&&s.length<330)break}
 n.lastFala=s;return s};

/* ---------- contagem exata de combinações ---------- */
const occ=(t,k)=>(t.match(new RegExp('\\{'+k+'\\}','g'))||[]).length;
const cnt=(t,oN)=>{let r=1;for(const k of ['o','l','q','Q','w','s','c','f','n']){const m=occ(t,k);if(m)r*=Math.pow(k=='o'?oN:SZ[k],m)}return r};
const sum=(a,f)=>a.reduce((x,y)=>x+f(y),0);
const stats=()=>{
 const por={};let total=0;
 for(const a of ARQS){
  const A=AR[a],oN=A.o.length,st=Object.keys(OP);
  const fatos=sum(A.f,t=>cnt(t,oN)),gen=sum(POOL[a],t=>cnt(t,oN));
  /* menor produto de uma fala "completa" (abertura+núcleo+fato+ligação+genérica+conselho+fecho) por assunto */
  let porArq=0;
  for(const it in CORE){porArq+=(8+OPC.length)*CORE[it].length*fatos*LIG.length*gen*ADC.length*A.a.length*(8+TLC.length)}
  por[a]={fatosPropriosDistintos:fatos,declaracoesGenericasDistintas:gen,falasCompletasPossiveis:porArq};total+=porArq}
 return{pedestres:ARQS.length,assuntos:Object.keys(CORE).length,porPedestre:por,totalFalasPossiveis:total}};
window.FALAS_BANCO={stats,montar:(a,it)=>montar(a,(AR[a]&&C.ARCH&&C.ARCH[a]&&C.ARCH[a].style)||'gruff',it||'rumor',null),arquetipos:ARQS,
 amostra:(a,k)=>{const r=[];for(let i=0;i<(k||5);i++)r.push(window.FALAS_BANCO.montar(a,pick(Object.keys(CORE))));return r}};
C.falaCount2=n=>{const a=n&&n.def&&n.def.arch;return AR[a]?stats().porPedestre[a].falasCompletasPossiveis:0};
})();
