/* MEGASTRUCTURE · falas: gerador de diálogo (milhões de falas por NPC, só texto, gerado na hora) */
(()=>{
const C=CITY,pick=a=>a[Math.random()*a.length|0];
/* ---------- tom por estilo: aberturas e fechos ---------- */
const OP={
tired:['Ah... ','*suspira* ','Hmm... ','Olha... ','Sem pressa, tá? '],
cheery:['Ha! ','Ora, ora! ','Boa! ','Com prazer! ','Ei, amigo! '],
paranoid:['Shhh... ','Olhe por cima do ombro. ','Escute bem. ','Fale baixo. ','Não aqui... '],
preacher:['Irmão... ','Que os cabos te guiem. ','Escute a voz baixa. ','Em silêncio, filho. ','Os cabos ouvem. '],
flat:['Preste atenção. ','Pense comigo. ','Veja bem. ','Os fatos são claros. ','Olhe pelo corredor. '],
gruff:['Hmpf. ','Tá. ','Ouve. ','Sem rodeio: ','Sem frescura: '],
sly:['Hehe... ','Entre nós... ','Psiu. ','Vem cá. ','Tudo tem um preço, mas... '],
kid:['Ei, ei! ','Moço! ','Sabe o quê? ','Psiu, escuta! ','Opa! '],
drunk:['*hic* ','Ôôô... ','Escuta, parceiro... ','Sabe... *hic* ','Ahn... '],
cold:['Objetivamente: ','Direto: ','Registre isto. ','Sem emoção: ','Curto e claro: '],
scholar:['Interessante... ','Veja, ','Segundo meus registros, ','Cá entre nós, ','Observe: '],
kind:['Ai, meu bem... ','Com carinho: ','Querido, ','Olha, filho, ','Claro, claro! '],
bored:['Ahn... ','É... ','Tanto faz, mas... ','Se insiste... ','Pois é. '],
scared:['A-ah... ','Por favor, baixo... ','Eu... eu acho que... ','Ssshh! ','Não me machuque, mas... ']};
const OPC=['','','','Certo. ','Bem, ','Então: ','Olha só: ','Veja: ','Pois bem. '];
const TL={
tired:[' Só queria dormir.',' Já deu por hoje.',' Mas quem liga, né?',' Estou exausto.',' Enfim...'],
cheery:[' Anime-se!',' Tudo vai dar certo!',' Volte sempre!',' Bora que a vida é curta!',' Hehe!'],
paranoid:[' Não conte pra ninguém.',' Eles estão ouvindo.',' Fique atento.',' Confie em ninguém.',' Entendeu?'],
preacher:[' Que os cabos te protejam.',' Amém.',' A voz baixa sabe.',' Arrependa-se a tempo.',' Escute o silêncio.'],
flat:[' É óbvio, não é?',' Ninguém quer ver.',' Prove o contrário!',' Pense nisso.',' A curva é mentira.'],
gruff:[' Fim de papo.',' Não me faça repetir.',' Segue teu caminho.',' É isso.',' Tá dito.'],
sly:[' Mas você não ouviu isso de mim.',' Isso custa, depois.',' Hehe, esperto.',' Guarde pra você.',' Me deve uma.'],
kid:[' Legal, né?',' Eu sei tudo daqui!',' Me dá uma moeda?',' Corre que eles vêm!',' Hihi!'],
drunk:[' *hic*',' Quer um gole?',' Perdi o fio... enfim.',' Tudo gira...',' Saúde!'],
cold:[' Fim do registro.',' Isso é tudo.',' Prossiga.',' Sem perguntas.',' Anotado.'],
scholar:[' Fascinante, não?',' Há muito a aprender.',' Estude, e viverá.',' Mais uma lição.',' Pense a respeito.'],
kind:[' Cuide-se, tá?',' Coma alguma coisa.',' Deus te ajude.',' Volte sempre, querido.',' Você tem bom coração.'],
bored:[' Que seja.',' Mais alguma coisa?',' Ninguém liga mesmo.',' Pois é.',' Próximo.'],
scared:[' Por favor, vá embora logo.',' Eu não vi nada.',' Tenho que me esconder.',' Promete que não conta?',' Ai, ai...']};
const TLC=['','','',' Entendeu?',' Era isso.',' É o que sei.',' Pense nisso.'];

/* ---------- núcleo por intenção ({f}=detalhe do NPC) ---------- */
const CORE={
greet:['Olá, forasteiro.','Você chegou agora, não é?','Boa hora pra aparecer.','Oi. Precisa de algo?','Mais um rosto novo no Aterro.','Dá pra ver que não é daqui.'],
bye:['Até a próxima.','Vai com cuidado.','Siga seu rumo.','Nos vemos por aí.','Fique vivo, forasteiro.','Boa sorte lá fora.'],
thanks:['Por nada.','Não foi nada.','Fico feliz em ajudar.','Aqui embaixo a gente se vira.','Sem problema.','Só continue vivo.'],
insult:['Isso foi desnecessário.','Fale o que quiser, eu aguento.','Tá com raiva de quem?','Respeito é raro, mas faz falta.','Ofensa não paga conta.','Guarde isso pra um Guardião.'],
name:['Me chamam de {me}.','Sou {me}.','{me}, {role}.','Meu nome é {me}, por aqui.','Pode me chamar de {me}.','{me}. E você?'],
how:['Vivo, que já é muito.','Levando o dia como dá.','Podia ser pior.','Tem dia melhor, tem dia pior.','Ainda de pé, como vê.','Perguntaram faz tempo.'],
iri:['Procurar alguém no Aterro é achar agulha em ferro-velho.','Já ouvi falar de uma mensagem cifrada, mas não sei de quem.','Pergunte nos hotéis e no Mercado, quem some costuma ser visto por lá.','Não conheço a Iri, mas vi muita gente sumir.','Sua irmã? Se está viva, está escondida.','Mensagem cifrada vale muito aqui. Cuidado com quem pergunta.'],
flat:['Pra quem nunca viu o céu, tudo é teto.','O mundo é o que a gente pisa.','Plano ou redondo, o Aterro está no fundo.','Dizem que existe um horizonte lá em cima.','Discutir o formato do mundo dá fome.','Cada um acredita no que consegue ver.'],
end:['Todo dia aqui parece o último.','Dizem que é sexta. Todo mundo diz que é sexta.','Profecia vem e vai, a conta fica.','O fim do mundo já passou por aqui, só ninguém avisou.','Se acabar, que acabe com a luz acesa.','Já ouvi tanta data que perdi a conta.'],
robots:['Os Guardiões batem primeiro e perguntam depois.','Fique longe dos Guardiões depois da meia-noite.','Eles têm ponto fraco nas juntas, dizem.','Um Guardião nunca esquece um rosto.','Os cães cegos ouvem passos a quarteirões.','Se um deles te notar, corra ou lute.'],
sleep:['O Hotel Poeira é o mais barato da região.','Durma num quarto trancado, nunca na rua.','Tem cama no Poeira e no Ninho.','Quem dorme na rua acorda sem os sapatos.','Descansar é um luxo aqui.','Um quarto com porta já é um tesouro.'],
food:['Sopa quente resolve muita coisa.','A Tia Nilce vende sopa no Mercado.','Comida de verdade é rara por aqui.','Quem tem fome não escolhe.','Se achar ramen barato, compre dois.','Com o estômago cheio dá pra pensar.'],
heal:['O Dr. Ferrugem cuida de ferido na Clínica.','Ferida aberta aqui infecciona rápido.','Procure a Clínica Ferrugem antes que piore.','Remédio é mais caro que bala.','Descanse e mantenha limpo.','Não deixe o corte esfriar sem tratar.'],
car:['Carro bom é carro que liga.','No Ferro-Velho do Zeca tem peça pra tudo.','Dirija devagar, as ruas têm semáforo agora.','Carro estacionado é carro de alguém, ou quase.','Respeite o sinal vermelho, ou o seguro é seu.','Hover é rápido, mas esquenta fácil.'],
buy:['Procure o Bram pra armas e o Ravi pra armaduras.','Tudo se compra, o resto se arranja.','O Mercado Podre tem de tudo, a preço de ouro.','Drox é o que manda aqui.','Peça boa não fica na prateleira.','Compre só o que precisa.'],
job:['Trabalho sempre tem, o difícil é voltar vivo.','Pergunte ao bar, ao Bram ou a quem andar sozinho.','Bico bom paga em drox e dá problema.','Fale com todo mundo, cada um precisa de algo.','Quem não faz, não come.','Missão não falta, falta gente confiável.'],
rumor:['Dizem que tem movimento estranho nos cabos.','Ouvi que um Guardião sumiu perto do Depósito.','Corre um boato sobre a Cidadela, mas ninguém confirma.','Quem sabe demais costuma sumir.','Escutei uma mensagem cifrada no rádio.','Todo dia aparece uma história nova.'],
money:['Drox não dá em árvore, forasteiro.','Se eu tivesse, não estava aqui.','Dinheiro aqui muda de mão rápido.','Quem dá hoje, pede amanhã.','Pergunte pra quem tem, não pra mim.','Cada drox conta.'],
city:['O Aterro é onde tudo que cai acaba.','Cada bairro tem dono e regra.','Anda rápido e perto dos postes dos semáforos.','{area} é perto daqui, cuidado.','Siga as ruas, evite os becos.','Se perder, volte à Rodoviária.'],
weather:['Chuva aqui é ferrugem líquida.','Frio e escuro, o de sempre.','A luz aqui é emprestada.','Quando chove, as ruas esvaziam.','O tempo piora, nunca melhora.','De noite tudo fica mais perigoso.'],
joke:['Quer rir? Veja o preço da sopa.','Uma piada: o aluguel do Aterro.','O Guardião entra num bar. Ninguém ri.','Rir sai de graça, bem a minha cara.','Conheço uma piada, mas dói.','Rir é raro, aproveite.'],
me:['Você chegou de ônibus, todo mundo viu.','Forasteiro com cara de quem procura alguém.','Já te vi andando por aí.','Não sei quem é, mas parece que vai dar trabalho.','Tem cara de quem não vai ficar muito.','Alguém que anda perguntando demais.'],
fall:['Não entendi bem, mas continue.','Hmm, interessante.','Pode repetir de outro jeito?','Sobre isso eu não sei.','Pergunte de outra forma.','Nem sempre entendo o que dizem.']};

/* ---------- detalhes de cada tipo de NPC: [fatos(6), conselhos(3)] ---------- */
const K={
poor:[['Moro num cômodo sem janela.','Trabalho quando aparece, o resto é espera.','Perdi minha casa no último desabamento.','Divido o cobertor com meu vizinho.','A sopa do Mercado é meu único luxo.','Faz dias que não vejo o sol.'],['guarde seus drox','durma trancado','evite os Guardiões']],
beggar:[['Peço na rodoviária desde o primeiro ônibus.','Já fui mecânico, antes do Aterro.','Moeda pequena também ajuda.','Conheço o horário de cada ronda.','Durmo debaixo do toldo do Mercado.','Quem esmola vê muita coisa.'],['olhe nos olhos de quem pede','não ande com a carteira à mostra','ajude quem pode']],
merchant:[['Vendo o que consigo trazer de fora.','Meu estoque muda toda semana.','Cobro justo, só não perdoo calote.','Troco por peças também.','A barraca é meu sustento.','Já fui assaltado três vezes este mês.'],['compare preços','cheque a mercadoria','não pechinche com Guardião']],
drunk:[['Bebo pra esquecer o turno.','O bar fecha, eu não.','Já vi coisas que não conto sóbrio.','Perdi a conta dos copos.','Minha casa é o banco da praça.','A mulher do bar me fia sempre.'],['não beba o que não conhece','segure o copo com as duas mãos','vá pra casa cedo']],
gambler:[['Aposto em tudo, até em quem sai vivo.','Perdi o salário de ontem no dado.','Tenho um esquema pra dobrar drox.','Cartas são minha segunda pele.','O Aterro é uma grande aposta.','Já ganhei uma arma jogando.'],['nunca aposte tudo','desconfie de dado viciado','saiba a hora de parar']],
worker:[['Meu turno começa antes de acordar.','A fábrica paga mal e atrasa.','Carrego peça de Guardião o dia todo.','Minhas costas já reclamaram.','Moro perto do Depósito.','Sonho com um dia de folga.'],['use luvas','cuide da coluna','não encare o chefe']],
scrapper:[['Catar sucata é meu ofício.','Achei uma peça valiosa ontem.','Conheço os melhores lixões.','Troco peça por drox no Ferro-Velho.','Guardião quebrado vale ouro.','Já fui soterrado duas vezes.'],['cheque antes de pegar','leve luvas','não cate em ruína instável']],
informant:[['Sei quem entra e sai do Hotel.','Vendo informação por drox.','Ouvi coisa nos cabos ontem.','Tenho olhos em cada quarteirão.','Quem fala demais paga caro.','Cobro mais de quem tem pressa.'],['não pergunte alto','pague antes de ouvir','desconfie de graça']],
courier:[['Entrego mensagens entre bairros.','Corro os semáforos, mas só às vezes.','Já fui parado por Guardião três vezes.','Conheço cada atalho entre os becos.','Levo pacote sem perguntar.','Minha moto está em reforma.'],['corra de noite','não abra o pacote','evite o Depósito']],
cultist:[['Sirvo à Sé dos Cabos.','Os cabos sussurram à noite.','Rezo todo dia ao amanhecer sem sol.','A Irmã Calada é nossa guia.','Aqui o silêncio é oração.','Já escutei a voz baixa.'],['escute os cabos','visite a Sé','mantenha a fé']],
prophet:[['Eu vi o fim, e é sexta.','Os cabos vão cantar e o teto vai abrir.','Já marquei o fim do mundo onze vezes.','O sinal está na parede do bar.','Uma luz me falou na noite passada.','Ninguém acredita até acontecer.'],['arrependa-se','junte provisões','olhe pra cima']],
flatearth:[['O mundo é plano, e a Dona Lídia prova.','Nunca vi curva em corredor nenhum.','O céu é um teto, claro como a água.','Ninguém saiu do Aterro pra provar o contrário.','Meu cartaz diz tudo.','Os cientistas escondem o horizonte.'],['olhe o horizonte','desconfie do globo','faça sua própria medição']],
conspiracist:[['Os Guardiões são controlados de dentro.','Tem câmera escondida na rodoviária.','O Auditor manipula os preços.','A chuva é programada.','Vi um código nas paredes do bar.','Todo semáforo é um sensor.'],['desconfie de tudo','anote o que vê','não use o rádio']],
scholar:[['Estudo os padrões dos cabos.','Tenho um caderno de observações do Aterro.','Ainda leio livros salvos da Biblioteca.','O conhecimento é a única moeda estável.','Já mapeei três ruas inteiras.','A ciência morreu, mas eu não.'],['anote tudo','aprenda uma habilidade','leia antes de agir']],
medic:[['Cuido de quem aparece sangrando.','Falta antisséptico há semanas.','Já costurei com fio de pesca.','Trabalho de dia e de noite.','Quem sobrevive aqui merece cuidado.','Meus remédios vêm de contrabando.'],['lave a ferida','descanse','não tome remédio estranho']],
cook:[['Minha sopa é feita de tudo que sobra.','Acordo antes do ônibus pra acender o fogão.','Não faço fiado pra ninguém, quase.','Tempero com o que acho.','O ramen sai quente sempre.','Cozinho pra metade do Mercado.'],['coma enquanto está quente','não beba água sem fervura','traga sua tigela']],
barman:[['Sirvo e escuto, nessa ordem.','O bar nunca fecha de verdade.','Já separei muita briga.','A cerveja é aguada, mas a companhia vale.','Conheço todos os segredos que a bebida solta.','Troco pergunta por drink.'],['não brigue no balcão','pague antes','beba devagar']],
clerk:[['Trabalho no balcão há anos.','Guardo as chaves de cada quarto.','Pouca gente paga em dia.','Nunca pergunto o nome de ninguém.','O hotel é o único lugar sossegado.','A cama é dura, mas a porta tranca.'],['reserve cedo','tranque a porta','salve seu progresso']],
prisoner:[['Fui preso por falar demais.','Estou fugindo de uma cela.','Os Guardiões me batem sem motivo.','Quero só voltar pra casa.','Já vi gente desaparecer da cela.','Meu sonho é ver o céu.'],['não confie em ninguém','corra rápido','esconda-se bem']],
kid:[['Conheço cada beco do Aterro!','Meu esconderijo fica atrás do Mercado.','Já escapei de um Guardião três vezes!','Quero ser mensageiro quando crescer.','Ganho drox levando recado.','Roubei uma maçã uma vez, era verde!'],['fuja pelo beco','fique perto de mim','não confie em adulto estranho']],
veteran:[['Servi anos nas patrulhas.','Conheço cada ponto fraco de Guardião.','Minha perna dói quando chove.','Vi companheiro cair e levantar de aço.','Escrevi código que hoje me persegue.','O Aterro cobra caro de quem luta.'],['mire nas juntas','guarde munição','não confie em ordem']],
refugee:[['Fugi de um bairro que caiu.','Perdi minha família no desabamento.','Procuro um lugar seguro.','Nunca imaginei viver assim.','Todos os meus pertences cabem numa sacola.','Só quero comida e teto.'],['não ande sozinho','guarde o que tem','procure o hotel']],
viajante:[['Também vim de ônibus, cansado.','Fui roubado na primeira noite.','Procuro uma pessoa e uma resposta.','Cheguei com uma mala e perdi.','Quero sair do Aterro, mas não sei como.','Esse lugar muda quem vem.'],['viaje leve','durma cedo','pergunte antes de andar']],
mother:[['Procuro leite em pó há três dias.','Meu filho está doente.','Trabalho dobrado pra alimentar a casa.','Não durmo desde ontem.','Cada drox é para ele.','Tenho medo dos Guardiões.'],['proteja as crianças','tenha sempre comida','cuide dos seus']],
/* nomeados */
teodoro:[['Trabalho no Poeira há 31 anos.','Guardo uma chave mestra de cada quarto.','O hotel é o último lugar onde ninguém pergunta nada.','Quarto limpo e porta firme, é a minha regra.','Já hospedei gente que nunca saiu.','A recepção é meu reino cansado.'],['tranque a porta','pague adiantado','salve seu progresso']],
quartzo:[['Vendo drinks e informações, nessa ordem.','Já fui mensageira do Auditor, não gosto de falar disso.','O bar escuta mais do que parece.','Cobro por segredo e por silêncio.','Cabo Solto é meu território.','Tenho dívidas que não são de dinheiro.'],['pague pelo que quer saber','sente de costas pra parede','não fale do Auditor']],
bram:[['Monto armas com peças de Guardiões abatidos.','Cada arma minha tem história e defeito.','Armas boas vêm de rapina.','Não vendo pra quem treme.','Minha bancada nunca esfria.','Ferro bom pede mão firme.'],['cheque o cano','guarde munição','troque peça quebrada']],
ravi:[['Falo sem parar e nunca erro o preço.','Vendo armadura e peça pra tudo.','Meu estoque muda toda manhã.','Eu ajusto o tamanho na hora.','Cliente bom volta, cliente ruim reclama.','Já vesti um Guardião aposentado.'],['proteja a cabeça','compre armadura antes da arma','pague em drox']],
zeca:[['Conserto qualquer carro, mesmo os que não deveriam andar.','Meu ferro-velho tem peça de tudo.','Já montei um hover com três motores.','Carro quebrado é oportunidade.','Pego fiado de quem prometeu voltar.','O cheiro de óleo é meu perfume.'],['respeite o semáforo','revise o freio','não bata feio']],
ferrugem:[['Opero com ferramentas de oficina e boa vontade.','A clínica não tem mais morfina.','Cobro 15 drox pelo tratamento, não negocio.','Já salvei gente em pior estado.','Cuidado com infecção, é a maior assassina.','Faltam suprimentos, sempre.'],['lave a ferida','descanse','não minta sobre o ferimento']],
irma:[['Falo baixo para que os cabos escutem.','A Sé dos Cabos acolhe os perdidos.','Cada cabo guarda uma voz.','Nossa fé é silêncio e espera.','Eu escuto o que ninguém ouve.','O cântico começa quando a luz cai.'],['escute os cabos','visite a Sé','mantenha o silêncio']],
olavo:[['Já marquei o fim do mundo onze vezes.','O sinal está nas paredes, nos cabos, nas luzes.','Desta vez é sexta, tenho certeza!','Eu vi uma luz falando comigo.','Quem não acredita vai se arrepender.','Meu cartaz avisa a todos.'],['arrependa-se','junte água','olhe pra cima']],
lidia:[['Nunca vi o céu, mas garanto que é plano.','Meu cartaz diz que não há curva.','Ninguém me prova o contrário.','Já medi o corredor da minha rua.','Os globos são enganação.','A Terra é uma bandeja suja.'],['meça você mesmo','não acredite no globo','olhe o horizonte']],
keko:[['Conheço cada beco do Aterro!','Sou guia, e às vezes pego carteira (mentira!).','Ninguém me alcança correndo.','Meu esconderijo é secreto!','Cobro pouco pra mostrar o caminho.','Já enganei um Guardião inteiro.'],['siga pelos becos','esconda a carteira','corra quando eu disser']],
ruan:[['Escrevi parte do código que hoje me persegue.','Conheço os pontos fracos dos Guardiões.','Deixei a patrulha com uma cicatriz e uma culpa.','Cada Guardião tem um buraco no sistema.','Ainda acordo com o som do alarme.','Treino quem quer enfrentá-los.'],['mire nas juntas','nunca corra de costas','desligue o sensor']],
wu:[['Ensino a sobreviver por drox.','O conhecimento é a arma mais leve.','Cada habilidade tem seu preço.','Aprender cansa mais que lutar.','Já treinei muitos que não voltaram.','Meus pupilos nunca esquecem.'],['gaste seus pontos','pratique todo dia','aprenda antes de lutar']],
nilce:[['Dou sopa fiado, mas lembro de tudo.','Minha sopa é a melhor do Mercado.','Fervo tudo, até a desconfiança.','Cozinho pra qualquer um com fome.','Meu fogão nunca apaga.','A sopa custa oito drox, quentinha.'],['coma enquanto quente','traga a tigela','pague o que deve']],
iri:[['Mandei uma mensagem cifrada antes de sumir.','Tenho medo de ser encontrada.','Eu precisava descobrir o que acontecia nos cabos.','Você veio me procurar, não foi?','Escondi pistas pela cidade.','Confio só em você.'],['não confie em ninguém','siga as pistas','mantenha a cifra segura']]};

/* ---------- construção ---------- */
const fill=(t,n)=>{const d=n.def,A=C.areaHere?C.areaHere():'aqui';return t.replace(/\{me\}/g,d.name||'alguém').replace(/\{role\}/g,(d.role||'morador').toLowerCase()).replace(/\{area\}/g,A)};
const kit=n=>K[n.def.id]||K[n.def.aid]||K[n.def.arch]||K.poor;
/* número de falas distintas que o gerador consegue montar por NPC */
C.falaCount=n=>{const k=kit(n),f=k[0].length,a=k[1].length+1,op=5+OPC.length,tl=5+TLC.length;let tot=0;for(const i in CORE)tot+=op*CORE[i].length*(f*(f-1))*a*tl;return tot};
C.fala=(n,it)=>{
 const d=n.def,st=d.style||'gruff',k=kit(n),core=CORE[it]||CORE.fall;
 let s;for(let t=0;t<4;t++){
  const o=Math.random()<.65?pick(OP[st]||OP.gruff):pick(OPC),c=fill(pick(core),n),f1=pick(k[0]);let f2=pick(k[0]);while(f2==f1)f2=pick(k[0]);
  const adv=Math.random()<.5?' '+fill('Meu conselho: '+pick(k[1])+'.',n):'';
  const tl=Math.random()<.65?pick(TL[st]||TL.gruff):pick(TLC);
  s=(o+c+' '+f1+' '+f2+adv+tl).replace(/\s+/g,' ').trim();
  if(s!=n.lastFala)break}
 n.lastFala=s;return s};
})();
