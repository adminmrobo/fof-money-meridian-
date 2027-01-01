/* 돈의 순환 애니메이션 — 설명용 모형. 한 바퀴마다 나간 돈과 들어온 돈의 합이 늘 맞는다.
   쓰는 법: <div id="moneyLoop"></div> + <script src="money_loop.js" defer></script> (언어는 <html lang>을 따른다) */
(function(root){
'use strict';
/* ───────── 1. 계산 ───────── */
var BASE={wage:80,cons:58,sav:12,loan:12,htax:10,ftax:10,gov:20,exp:10,imp:10};
function fresh(){return{Y:100,H:0,F:0,B:0,G:0,X:0,round:0,flow:Object.assign({},BASE),hist:[100]}}
/* sc: null|'house'|'bank'|'firm', k: 줄인 비율 0~1, pol: 정부가 더 쓰는지 */
function step(s,sc,k,pol){
  var R=s.Y,f={},full=.8*R;
  f.wage=full*(sc==='firm'?1-k:1); f.ftax=.1*R; f.imp=.1*R;
  f.htax=f.wage*.125; f.sav=f.wage*.15; f.cons=f.wage*.725*(sc==='house'?1-k:1);
  f.loan=f.sav*(sc==='bank'?1-k:1); f.gov=20+(pol?6:0); f.exp=10;
  s.F+=full-f.wage; s.H+=f.wage-f.htax-f.sav-f.cons; s.B+=f.sav-f.loan;
  s.G+=f.ftax+f.htax-f.gov; s.X+=f.imp-f.exp;
  s.Y=f.cons+f.loan+f.gov+f.exp; s.flow=f; s.round++; s.hist.push(s.Y); if(s.hist.length>40)s.hist.shift();
  return s;
}
/* ───────── 2. 글 ───────── */
var T=/*T*/{
ko:{nav:'돈의 순환도',h:'돈은 어떻게 돌고, 멈추면 무슨 일이 생길까',lead:'금색 동전이 돈입니다. 가계가 쓴 돈은 기업의 매출이 되고, 그 매출이 다시 월급이 됩니다. 아래에서 막힐 곳을 하나 골라 보세요. 한 곳만 막혀도 다른 곳의 숫자가 차례로 줄어듭니다.',
aria:'가계, 기업, 은행, 정부, 해외 사이를 도는 돈의 그림',q1:'어디가 막힐까요?',q2:'어떻게 풀까요?',
sc:{ok:'잘 도는 경제',house:'가계가 지갑을 닫음',bank:'은행이 대출을 줄임',firm:'기업이 돈을 쌓아 둠'},
k:{none:'막힌 정도',house:'가계가 줄인 소비',bank:'은행이 줄인 대출',firm:'기업이 줄인 월급·배당'},
fix:'막힌 곳 풀기',pol:'정부가 빌려서 더 쓰기',play:'▶ 재생',pause:'❚❚ 멈춤',one:'한 바퀴만 돌리기',reset:'처음으로',tour:'자동으로 보기',
n:{H:'가계',F:'기업',B:'은행',G:'정부',X:'해외'},f:{wage:'월급·배당',cons:'소비',sav:'저축',loan:'대출',htax:'세금',ftax:'세금',gov:'정부 지출',exp:'수출',imp:'수입'},
pool:'멈춘 돈',debt:'빚',chart:'기업 매출이 바퀴마다 변한 모습 (점선 = 처음 매출 100)',
m:{sale:'기업 매출',job:'월급을 줄 수 있는 사람 (100명 중)',cons:'가계 소비',inv:'대출로 하는 새 투자',pool:'멈춰 있는 돈 (쌓인 합)',debt:'정부가 새로 진 빚'},
c:{ok:'돈이 잘 돌고 있어요. 가계가 쓴 58은 기업 매출 100의 일부가 되고, 그 매출에서 월급과 배당 80이 다시 나가요. 내가 쓴 돈이 돌아서 누군가의 월급이 되는 거예요.',
house:['앞날이 불안해서 가계가 소비를 {k}% 줄였어요. 줄인 돈은 지갑에 그대로 멈춰 있어요.','가게가 덜 팔려서 기업 매출이 {Y}까지 내려왔어요. 매출이 줄면 월급이 줄고, 월급이 줄면 소비가 또 줄어요.'],
bank:['못 돌려받을까 봐 은행이 대출을 {k}% 줄였어요. 맡긴 돈은 은행에 있는데 기업까지 가지 못해요.','기업이 기계와 공장을 덜 사요. 그걸 만들어 팔던 기업의 매출도 줄어서, 전체 매출이 {Y}까지 내려왔어요.'],
firm:['기업이 월급과 배당을 {k}% 줄이고 돈을 금고에 쌓아요. 기업 하나만 보면 안전해 보여요.','월급이 준 사람들이 덜 사요. 그래서 기업 매출이 {Y}까지 내려왔어요. 아낀 기업에게 되돌아온 거예요.'],
end:'처음 줄인 비율은 {k}%였고, 지금 기업 매출은 처음보다 {d}% 적습니다. 바퀴를 돌 때마다 한 사람이 덜 쓴 돈이 다음 사람의 수입을 줄이기 때문입니다. 돈은 사라진 것이 아니라 멈춰 있습니다.',
fix:'막힌 곳이 풀렸어요. 그래도 매출은 한 번에 돌아오지 않고, 바퀴마다 조금씩 올라와요. 지금은 {Y}이에요.',fix2:'매출이 {Y}까지 돌아왔어요. 막혔던 동안 쌓인 돈과 빚은 그대로 남아 있어요.',
pol:'정부가 국채로 돈을 빌려 바퀴마다 6씩 더 씁니다. 매출은 {Y}입니다. 다만 막힌 곳은 그대로이고, 정부 빚은 {D}까지 쌓였습니다.',polok:'막힌 곳이 없는데 정부가 6을 더 쓰는 경우예요. 매출은 {Y}로 늘고 빚은 {D}이에요. 실제로는 이럴 때 물가가 오를 수 있는데, 이 모형에는 물가가 없어요.'},
th:['막힌 곳','뉴스에서 쓰는 말','경제에 생기는 일'],tb:[['가계','소비 위축, 절약의 역설','가게 매출 → 일자리 → 소득 순서로 줄어듭니다. 모두가 함께 아끼면 모두의 소득이 줄 수 있습니다.'],['은행','신용 경색, 돈맥경화','장사가 되는 기업도 운영비를 못 빌려 투자를 미룹니다. 연체와 부도가 늘 수 있습니다.'],['기업','투자·고용 위축','월급과 새 일자리가 줄고, 손님의 지갑이 얇아져 기업 매출로 되돌아옵니다.']],
note:'설명용 모형입니다. 처음 기업 매출을 100으로 놓은 가상의 숫자이며 한국 경제의 통계나 예측이 아닙니다. 한 사람의 월급은 그대로라고 놓고 사람 수를 셌습니다. 물가, 금리, 대출 상환, 주식·부동산 거래는 뺐습니다. 실제 통계는 ',link:'01편 돈의 경맥'},
en:{nav:'Money flow map',h:'How money circulates, and what happens when it stops',lead:'The gold coins are money. What households spend becomes company sales, and those sales become wages again. Pick one place to block below. Even one blockage makes the numbers elsewhere fall, one after another.',
aria:'Diagram of money moving between households, companies, banks, government and abroad',q1:'Where does it get stuck?',q2:'How do we fix it?',
sc:{ok:'Flowing well',house:'Households stop spending',bank:'Banks cut lending',firm:'Companies hoard cash'},
k:{none:'Size of the blockage',house:'Spending cut by households',bank:'Lending cut by banks',firm:'Wages and dividends cut by companies'},
fix:'Clear the blockage',pol:'Government borrows and spends more',play:'▶ Play',pause:'❚❚ Pause',one:'Run one round',reset:'Start over',tour:'Auto tour',
n:{H:'Households',F:'Companies',B:'Banks',G:'Government',X:'Abroad'},f:{wage:'Wages, dividends',cons:'Spending',sav:'Savings',loan:'Loans',htax:'Tax',ftax:'Tax',gov:'Gov. spending',exp:'Exports',imp:'Imports'},
pool:'Idle',debt:'Debt',chart:'Company sales, round by round (dashed line = starting sales of 100)',
m:{sale:'Company sales',job:'People who can be paid (out of 100)',cons:'Household spending',inv:'New investment from loans',pool:'Idle money (total so far)',debt:'New government debt'},
c:{ok:'Money is flowing well. The 58 that households spend is part of the 100 in company sales, and 80 of those sales go back out as wages and dividends. What I spend ends up as someone’s pay.',
house:['Households are worried, so they cut spending by {k}%. The money they held back just sits in their wallets.','Shops sell less, and company sales are down to {Y}. Lower sales mean lower wages, and lower wages mean even less spending.'],
bank:['Banks fear they won’t be repaid, so they cut lending by {k}%. The savings are in the bank but never reach companies.','Companies buy fewer machines and buildings. The firms that make them lose sales too, so total sales are down to {Y}.'],
firm:['Companies cut wages and dividends by {k}% and pile up the cash. For one company alone, that looks safe.','People with smaller pay buy less, so company sales are down to {Y}. The saving came back to hurt the savers.'],
end:'The first cut was {k}%, and company sales are now {d}% below the start. In every round, what one person doesn’t spend lowers the next person’s income. The money hasn’t vanished. It is standing still.',
fix:'The blockage is cleared. Sales still don’t jump back at once; they climb a little each round. Now they are at {Y}.',fix2:'Sales are back to {Y}. The idle money and the debt built up during the blockage are still there.',
pol:'The government borrows by selling bonds and spends 6 more each round. Sales are at {Y}. But the blockage is still there, and government debt has reached {D}.',polok:'Here the government spends 6 more although nothing is blocked. Sales rise to {Y} and debt is {D}. In reality prices might rise at such a time, but this model has no prices.'},
th:['Blocked at','Words used in the news','What happens to the economy'],tb:[['Households','Weak consumption, paradox of thrift','Shop sales fall, then jobs, then income. If everyone saves at once, everyone’s income can fall.'],['Banks','Credit crunch','Even healthy companies can’t borrow for running costs and delay investment. Late payments and bankruptcies can rise.'],['Companies','Weak investment and hiring','Wages and new jobs shrink, customers have less to spend, and it comes back as lower sales.']],
note:'This is a teaching model. The numbers are made up, with starting company sales set to 100; they are not statistics or a forecast for Korea. The head count assumes pay per person stays the same. Prices, interest rates, loan repayment, and stock or property trading are left out. For real statistics, see ',link:'Part 01'},
zh:{nav:'资金循环图',h:'钱是怎样流动的，停下来会发生什么',lead:'金色硬币就是钱。家庭花掉的钱变成企业的销售额，销售额又变成工资。请在下面选一个堵塞的地方。只要一处堵住，其他地方的数字就会依次下降。',
aria:'钱在家庭、企业、银行、政府和海外之间流动的示意图',q1:'哪里会堵住？',q2:'怎样疏通？',
sc:{ok:'顺畅流动的经济',house:'家庭捂紧钱包',bank:'银行减少贷款',firm:'企业囤积现金'},
k:{none:'堵塞程度',house:'家庭减少的消费',bank:'银行减少的贷款',firm:'企业减少的工资和分红'},
fix:'疏通堵塞处',pol:'政府借钱增加支出',play:'▶ 播放',pause:'❚❚ 暂停',one:'只转一圈',reset:'回到开始',tour:'自动演示',
n:{H:'家庭',F:'企业',B:'银行',G:'政府',X:'海外'},f:{wage:'工资·分红',cons:'消费',sav:'储蓄',loan:'贷款',htax:'税',ftax:'税',gov:'政府支出',exp:'出口',imp:'进口'},
pool:'停滞',debt:'债务',chart:'企业销售额逐圈变化（虚线＝最初的销售额 100）',
m:{sale:'企业销售额',job:'发得出工资的人数（每100人）',cons:'家庭消费',inv:'靠贷款进行的新投资',pool:'停滞的钱（累计）',debt:'政府新增债务'},
c:{ok:'钱流动得很顺畅。家庭花掉的58是企业销售额100的一部分，其中80又作为工资和分红发出去。我花的钱转一圈，就成了别人的工资。',
house:['家庭对未来不安，把消费减少了{k}%。省下的钱就停在钱包里。','商店卖得少了，企业销售额降到{Y}。销售额减少，工资就减少；工资减少，消费又减少。'],
bank:['银行担心收不回钱，把贷款减少了{k}%。存款在银行里，却到不了企业手中。','企业少买机器和厂房，制造这些东西的企业销售额也减少，总销售额降到{Y}。'],
firm:['企业把工资和分红减少{k}%，把钱囤起来。只看一家企业，这样似乎很安全。','工资变少的人买得更少，于是企业销售额降到{Y}。省钱的结果又回到了企业自己身上。'],
end:'最初减少的比例是{k}%，现在企业销售额比开始时少了{d}%。因为每转一圈，一个人少花的钱都会减少下一个人的收入。钱没有消失，只是停住了。',
fix:'堵塞处疏通了。不过销售额不会一下子恢复，而是每圈上升一点。现在是{Y}。',fix2:'销售额恢复到{Y}。堵塞期间积下的钱和债务仍然留着。',
pol:'政府通过国债借钱，每圈多支出6。销售额是{Y}。但堵塞处依然存在，政府债务已累积到{D}。',polok:'这是没有堵塞时政府仍多支出6的情形。销售额增加到{Y}，债务为{D}。现实中这时物价可能上涨，但这个模型里没有物价。'},
th:['堵塞处','新闻里的说法','经济中发生的事'],tb:[['家庭','消费萎缩、节俭悖论','商店销售额 → 就业 → 收入依次减少。大家同时节省，大家的收入都可能减少。'],['银行','信用紧缩','经营正常的企业也借不到周转资金，只好推迟投资。逾期和破产可能增加。'],['企业','投资和就业萎缩','工资和新岗位减少，顾客的钱包变薄，最后又表现为企业销售额下降。']],
note:'这是用于讲解的模型。数字是把最初企业销售额设为100的虚拟数值，不是韩国经济的统计或预测。人数按每人工资不变计算。未考虑物价、利率、贷款偿还以及股票和房地产交易。实际统计请看',link:'第01篇'},
ja:{nav:'お金の循環図',h:'お金はどう回り、止まると何が起きるのか',lead:'金色のコインがお金です。家計が使ったお金は企業の売上になり、その売上がまた給料になります。下で詰まる場所を一つ選んでください。一か所が詰まるだけで、ほかの数字も順に減っていきます。',
aria:'家計、企業、銀行、政府、海外の間を回るお金の図',q1:'どこが詰まる？',q2:'どう直す？',
sc:{ok:'よく回る経済',house:'家計が財布を閉じる',bank:'銀行が貸出を減らす',firm:'企業がお金をため込む'},
k:{none:'詰まりの大きさ',house:'家計が減らした消費',bank:'銀行が減らした貸出',firm:'企業が減らした給料・配当'},
fix:'詰まりを直す',pol:'政府が借りて支出を増やす',play:'▶ 再生',pause:'❚❚ 停止',one:'一周だけ回す',reset:'最初に戻す',tour:'自動で見る',
n:{H:'家計',F:'企業',B:'銀行',G:'政府',X:'海外'},f:{wage:'給料・配当',cons:'消費',sav:'貯蓄',loan:'貸出',htax:'税金',ftax:'税金',gov:'政府支出',exp:'輸出',imp:'輸入'},
pool:'停滞',debt:'借金',chart:'企業の売上の周ごとの変化（点線＝最初の売上100）',
m:{sale:'企業の売上',job:'給料を払える人数（100人中）',cons:'家計の消費',inv:'貸出による新しい投資',pool:'止まっているお金（累計）',debt:'政府の新しい借金'},
c:{ok:'お金がよく回っています。家計が使った58は企業の売上100の一部になり、そこから給料と配当の80がまた出ていきます。私が使ったお金が回って、誰かの給料になるんです。',
house:['将来が不安で、家計が消費を{k}%減らしました。減らした分のお金は財布の中で止まっています。','お店が売れなくなり、企業の売上が{Y}まで下がりました。売上が減れば給料が減り、給料が減れば消費がまた減ります。'],
bank:['返してもらえないのを恐れて、銀行が貸出を{k}%減らしました。預けたお金は銀行にあるのに、企業まで届きません。','企業が機械や工場を買わなくなり、それを作る企業の売上も減って、全体の売上が{Y}まで下がりました。'],
firm:['企業が給料と配当を{k}%減らし、お金をため込みます。一社だけを見れば安全そうです。','給料が減った人たちが買い物を控え、企業の売上が{Y}まで下がりました。節約した企業に返ってきたんです。'],
end:'最初に減らした割合は{k}%で、いまの企業の売上は最初より{d}%少なくなっています。一周するたびに、誰かが使わなかった分が次の人の収入を減らすからです。お金は消えたのではなく、止まっています。',
fix:'詰まりが直りました。それでも売上は一度には戻らず、一周ごとに少しずつ上がります。いまは{Y}です。',fix2:'売上が{Y}まで戻りました。詰まっていた間にたまったお金と借金は、そのまま残っています。',
pol:'政府が国債でお金を借り、一周ごとに6多く使います。売上は{Y}です。ただし詰まりはそのままで、政府の借金は{D}まで増えました。',polok:'詰まりがないのに政府が6多く使う場合です。売上は{Y}に増え、借金は{D}です。現実にはこういうとき物価が上がることもありますが、このモデルに物価はありません。'},
th:['詰まる場所','ニュースでの言い方','経済に起きること'],tb:[['家計','消費の冷え込み、節約のパラドックス','店の売上 → 仕事 → 所得の順に減ります。全員が同時に節約すると、全員の所得が減ることがあります。'],['銀行','信用収縮、貸し渋り','商売が順調な企業も運転資金を借りられず、投資を先送りします。延滞や倒産が増えることがあります。'],['企業','投資・雇用の縮小','給料と新しい仕事が減り、客の財布が薄くなって、企業の売上減として返ってきます。']],
note:'説明用のモデルです。最初の企業の売上を100と置いた架空の数字で、韓国経済の統計や予測ではありません。一人あたりの給料は変わらないとして人数を数えました。物価、金利、借入の返済、株式・不動産の取引は省いています。実際の統計は',link:'第01編'},
uz:{nav:'Pul aylanishi',h:'Pul qanday aylanadi va to‘xtasa nima bo‘ladi',lead:'Oltin tangalar — bu pul. Oilalar sarflagan pul korxonalar savdosiga, savdo esa yana ish haqiga aylanadi. Quyida to‘siladigan joyni tanlang. Bitta joy to‘silsa ham, boshqa joylardagi sonlar birin-ketin kamayadi.',
aria:'Oilalar, korxonalar, banklar, davlat va xorij o‘rtasida aylanayotgan pul chizmasi',q1:'Qayer to‘siladi?',q2:'Qanday tuzatamiz?',
sc:{ok:'Yaxshi aylanayotgan iqtisod',house:'Oilalar kam sarflaydi',bank:'Bank kreditni kamaytiradi',firm:'Korxona pul to‘playdi'},
k:{none:'To‘siq darajasi',house:'Oilalar kamaytirgan xarajat',bank:'Bank kamaytirgan kredit',firm:'Korxona kamaytirgan ish haqi va dividend'},
fix:'To‘siqni ochish',pol:'Davlat qarz olib ko‘proq sarflaydi',play:'▶ Boshlash',pause:'❚❚ Pauza',one:'Bir marta aylantirish',reset:'Boshiga qaytish',tour:'Avtomatik ko‘rish',
n:{H:'Oilalar',F:'Korxona',B:'Bank',G:'Davlat',X:'Xorij'},f:{wage:'Ish haqi, dividend',cons:'Xarajat',sav:'Jamg‘arma',loan:'Kredit',htax:'Soliq',ftax:'Soliq',gov:'Davlat xarajati',exp:'Eksport',imp:'Import'},
pool:'Turgan',debt:'Qarz',chart:'Korxonalar savdosi har aylanishda (uzuq chiziq = boshlang‘ich savdo 100)',
m:{sale:'Korxonalar savdosi',job:'Ish haqi to‘lanadigan odamlar (100 kishidan)',cons:'Oilalar xarajati',inv:'Kredit hisobiga yangi investitsiya',pool:'To‘xtab turgan pul (jami)',debt:'Davlatning yangi qarzi'},
c:{ok:'Pul yaxshi aylanmoqda. Oilalar sarflagan 58 korxonalar savdosi 100 ning bir qismi bo‘ladi, shundan 80 yana ish haqi va dividend bo‘lib chiqadi. Men sarflagan pul aylanib, kimningdir maoshiga aylanadi.',
house:['Oilalar ertangi kundan xavotirda va xarajatni {k}% kamaytirdi. Tejalgan pul hamyonda turibdi.','Do‘konlar kam sotmoqda, korxonalar savdosi {Y} gacha tushdi. Savdo kamaysa ish haqi, ish haqi kamaysa xarajat yana kamayadi.'],
bank:['Bank pul qaytmasligidan qo‘rqib, kreditni {k}% kamaytirdi. Omonat bankda turibdi, lekin korxonaga yetib bormayapti.','Korxonalar uskuna va binolarni kam sotib olmoqda. Ularni ishlab chiqaruvchilar savdosi ham kamayib, jami savdo {Y} gacha tushdi.'],
firm:['Korxonalar ish haqi va dividendni {k}% kamaytirib, pul to‘playapti. Bitta korxona uchun bu xavfsiz ko‘rinadi.','Maoshi kamaygan odamlar kam xarid qiladi, shuning uchun korxonalar savdosi {Y} gacha tushdi. Tejash korxonaning o‘ziga qaytdi.'],
end:'Dastlabki kamayish {k}% edi, hozir korxonalar savdosi boshidagidan {d}% kam. Chunki har aylanishda bir kishi sarflamagan pul keyingi kishining daromadini kamaytiradi. Pul yo‘qolgani yo‘q, u to‘xtab turibdi.',
fix:'To‘siq ochildi. Savdo birdaniga tiklanmaydi, har aylanishda oz-ozdan ko‘tariladi. Hozir {Y}.',fix2:'Savdo {Y} gacha tiklandi. To‘siq paytida yig‘ilgan pul va qarz esa o‘z joyida.',
pol:'Davlat obligatsiya orqali qarz olib, har aylanishda 6 ga ko‘proq sarflaydi. Savdo {Y}. Ammo to‘siq hamon bor, davlat qarzi {D} ga yetdi.',polok:'Bu to‘siq bo‘lmaganda davlat 6 ga ko‘proq sarflagan holat. Savdo {Y} ga o‘sadi, qarz {D}. Aslida bunday paytda narxlar oshishi mumkin, lekin bu modelda narx yo‘q.'},
th:['To‘silgan joy','Yangiliklarda aytilishi','Iqtisodda nima bo‘ladi'],tb:[['Oilalar','Iste’mol sustlashuvi, tejamkorlik paradoksi','Avval savdo, keyin ish o‘rinlari, so‘ng daromad kamayadi. Hamma birdan tejasa, hammaning daromadi kamayishi mumkin.'],['Bank','Kredit tanqisligi','Ishi yaxshi korxona ham aylanma mablag‘ ololmay, investitsiyani kechiktiradi. Kechikkan to‘lovlar va bankrotlik ko‘payishi mumkin.'],['Korxona','Investitsiya va bandlik sustlashuvi','Ish haqi va yangi ish o‘rinlari kamayadi, xaridorlar puli ozayadi va bu savdo pasayishi bo‘lib qaytadi.']],
note:'Bu tushuntirish uchun model. Sonlar o‘ylab topilgan (boshlang‘ich savdo 100), Koreya iqtisodining statistikasi yoki prognozi emas. Odamlar soni bir kishining maoshi o‘zgarmaydi deb hisoblangan. Narxlar, foiz stavkasi, kreditni qaytarish, aksiya va ko‘chmas mulk savdosi hisobga olinmagan. Haqiqiy statistika: ',link:'01-qism'},
ru:{nav:'Схема движения денег',h:'Как движутся деньги и что будет, если они остановятся',lead:'Золотые монеты — это деньги. То, что тратят семьи, становится выручкой компаний, а выручка снова превращается в зарплаты. Выберите ниже место затора. Достаточно одного затора, чтобы цифры в других местах стали по очереди снижаться.',
aria:'Схема движения денег между семьями, компаниями, банками, государством и зарубежьем',q1:'Где возникнет затор?',q2:'Как его устранить?',
sc:{ok:'Деньги движутся хорошо',house:'Семьи меньше тратят',bank:'Банки сокращают кредиты',firm:'Компании копят деньги'},
k:{none:'Размер затора',house:'На сколько семьи сократили траты',bank:'На сколько банки сократили кредиты',firm:'На сколько компании урезали зарплаты и дивиденды'},
fix:'Убрать затор',pol:'Государство занимает и тратит больше',play:'▶ Пуск',pause:'❚❚ Пауза',one:'Один круг',reset:'Сначала',tour:'Автопоказ',
n:{H:'Семьи',F:'Компании',B:'Банки',G:'Бюджет',X:'Зарубежье'},f:{wage:'Зарплаты, дивиденды',cons:'Траты',sav:'Сбережения',loan:'Кредиты',htax:'Налоги',ftax:'Налоги',gov:'Госрасходы',exp:'Экспорт',imp:'Импорт'},
pool:'Стоит',debt:'Долг',chart:'Выручка компаний по кругам (пунктир — начальная выручка 100)',
m:{sale:'Выручка компаний',job:'Кому хватит на зарплату (из 100 человек)',cons:'Траты семей',inv:'Новые инвестиции за счёт кредитов',pool:'Неподвижные деньги (всего)',debt:'Новый госдолг'},
c:{ok:'Деньги движутся хорошо. 58, потраченные семьями, входят в выручку компаний 100, а из неё 80 снова уходит на зарплаты и дивиденды. Мои траты, пройдя круг, становятся чьей-то зарплатой.',
house:['Семьи тревожатся о будущем и сократили траты на {k}%. Сэкономленные деньги просто лежат в кошельках.','Магазины продают меньше, выручка компаний упала до {Y}. Меньше выручка — меньше зарплаты, меньше зарплаты — ещё меньше траты.'],
bank:['Банки боятся невозврата и сократили кредиты на {k}%. Сбережения лежат в банке, но до компаний не доходят.','Компании покупают меньше станков и зданий. Падает выручка и у тех, кто их делает, поэтому общая выручка снизилась до {Y}.'],
firm:['Компании урезали зарплаты и дивиденды на {k}% и копят деньги. Для одной компании это выглядит безопасно.','Люди с меньшей зарплатой меньше покупают, и выручка компаний упала до {Y}. Экономия вернулась к самим компаниям.'],
end:'Вначале сократили на {k}%, а сейчас выручка компаний на {d}% ниже исходной. На каждом круге то, что один человек не потратил, уменьшает доход следующего. Деньги не исчезли — они стоят на месте.',
fix:'Затор убран. Но выручка возвращается не сразу, а понемногу с каждым кругом. Сейчас она {Y}.',fix2:'Выручка вернулась к {Y}. Но деньги и долг, накопленные во время затора, никуда не делись.',
pol:'Государство занимает через облигации и тратит на 6 больше за каждый круг. Выручка — {Y}. Но затор остался, а госдолг вырос до {D}.',polok:'Здесь государство тратит на 6 больше, хотя затора нет. Выручка растёт до {Y}, долг — {D}. В жизни при этом могли бы вырасти цены, но в этой модели цен нет.'},
th:['Где затор','Как это называют в новостях','Что происходит в экономике'],tb:[['Семьи','Спад потребления, парадокс бережливости','Сначала падают продажи, затем занятость, затем доходы. Если экономят все сразу, доходы всех могут снизиться.'],['Банки','Кредитное сжатие','Даже успешные компании не могут занять на текущие расходы и откладывают инвестиции. Может стать больше просрочек и банкротств.'],['Компании','Спад инвестиций и найма','Зарплат и новых рабочих мест меньше, у покупателей меньше денег, и это возвращается падением выручки.']],
note:'Это учебная модель. Числа условные (начальная выручка компаний принята за 100), это не статистика и не прогноз для Кореи. Число людей посчитано при неизменной зарплате на человека. Цены, процентные ставки, погашение кредитов, сделки с акциями и недвижимостью не учтены. Реальная статистика: ',link:'часть 01'},
vi:{nav:'Sơ đồ dòng tiền',h:'Tiền luân chuyển thế nào, và khi dừng lại thì sao',lead:'Đồng xu vàng là tiền. Tiền hộ gia đình chi ra trở thành doanh thu của doanh nghiệp, rồi doanh thu lại trở thành tiền lương. Hãy chọn một chỗ bị tắc ở dưới. Chỉ một chỗ tắc cũng làm các con số ở nơi khác lần lượt giảm.',
aria:'Sơ đồ tiền luân chuyển giữa hộ gia đình, doanh nghiệp, ngân hàng, chính phủ và nước ngoài',q1:'Tắc ở đâu?',q2:'Khơi thông thế nào?',
sc:{ok:'Kinh tế lưu thông tốt',house:'Hộ gia đình thắt chặt chi tiêu',bank:'Ngân hàng giảm cho vay',firm:'Doanh nghiệp giữ tiền lại'},
k:{none:'Mức độ tắc',house:'Mức hộ gia đình giảm chi tiêu',bank:'Mức ngân hàng giảm cho vay',firm:'Mức doanh nghiệp giảm lương, cổ tức'},
fix:'Khơi chỗ tắc',pol:'Chính phủ vay để chi thêm',play:'▶ Phát',pause:'❚❚ Dừng',one:'Chạy một vòng',reset:'Về đầu',tour:'Tự động xem',
n:{H:'Hộ gia đình',F:'Doanh nghiệp',B:'Ngân hàng',G:'Chính phủ',X:'Nước ngoài'},f:{wage:'Lương, cổ tức',cons:'Chi tiêu',sav:'Tiết kiệm',loan:'Cho vay',htax:'Thuế',ftax:'Thuế',gov:'Chi chính phủ',exp:'Xuất khẩu',imp:'Nhập khẩu'},
pool:'Nằm yên',debt:'Nợ',chart:'Doanh thu doanh nghiệp qua từng vòng (nét đứt = doanh thu ban đầu 100)',
m:{sale:'Doanh thu doanh nghiệp',job:'Số người trả được lương (trên 100)',cons:'Chi tiêu hộ gia đình',inv:'Đầu tư mới từ vốn vay',pool:'Tiền nằm yên (cộng dồn)',debt:'Nợ mới của chính phủ'},
c:{ok:'Tiền đang lưu thông tốt. 58 mà hộ gia đình chi ra là một phần của doanh thu 100, và 80 trong đó lại đi ra thành lương và cổ tức. Tiền tôi tiêu đi một vòng rồi thành lương của ai đó.',
house:['Lo lắng về tương lai, hộ gia đình giảm chi tiêu {k}%. Số tiền giữ lại nằm yên trong ví.','Cửa hàng bán ít hơn, doanh thu doanh nghiệp xuống còn {Y}. Doanh thu giảm thì lương giảm, lương giảm thì chi tiêu lại giảm.'],
bank:['Sợ không thu hồi được nợ, ngân hàng giảm cho vay {k}%. Tiền gửi vẫn ở ngân hàng mà không đến được doanh nghiệp.','Doanh nghiệp mua ít máy móc, nhà xưởng hơn. Nơi làm ra chúng cũng giảm doanh thu, nên tổng doanh thu xuống còn {Y}.'],
firm:['Doanh nghiệp giảm lương và cổ tức {k}% rồi tích tiền lại. Nhìn riêng một doanh nghiệp thì có vẻ an toàn.','Người bị giảm lương mua ít đi, nên doanh thu doanh nghiệp xuống còn {Y}. Khoản tiết kiệm quay lại gây hại cho chính họ.'],
end:'Mức giảm ban đầu là {k}%, còn bây giờ doanh thu doanh nghiệp thấp hơn lúc đầu {d}%. Vì mỗi vòng, số tiền một người không tiêu lại làm giảm thu nhập của người kế tiếp. Tiền không biến mất, nó đang nằm yên.',
fix:'Chỗ tắc đã thông. Dù vậy doanh thu không trở lại ngay mà tăng dần theo từng vòng. Bây giờ là {Y}.',fix2:'Doanh thu đã về {Y}. Số tiền nằm yên và khoản nợ tích lại trong lúc tắc vẫn còn đó.',
pol:'Chính phủ vay bằng trái phiếu và chi thêm 6 mỗi vòng. Doanh thu là {Y}. Nhưng chỗ tắc vẫn còn, và nợ chính phủ đã lên {D}.',polok:'Đây là trường hợp không có chỗ tắc mà chính phủ vẫn chi thêm 6. Doanh thu tăng lên {Y}, nợ là {D}. Thực tế lúc này giá cả có thể tăng, nhưng mô hình này không có giá cả.'},
th:['Chỗ tắc','Cách gọi trên tin tức','Điều xảy ra với nền kinh tế'],tb:[['Hộ gia đình','Tiêu dùng suy yếu, nghịch lý tiết kiệm','Doanh số giảm, rồi việc làm, rồi thu nhập. Nếu mọi người cùng tiết kiệm, thu nhập của mọi người có thể giảm.'],['Ngân hàng','Thắt chặt tín dụng','Doanh nghiệp làm ăn tốt cũng không vay được vốn lưu động và hoãn đầu tư. Nợ quá hạn và phá sản có thể tăng.'],['Doanh nghiệp','Đầu tư và tuyển dụng suy yếu','Lương và việc làm mới giảm, khách hàng ít tiền hơn, và điều đó quay lại thành doanh thu thấp hơn.']],
note:'Đây là mô hình để giải thích. Các con số là giả định, đặt doanh thu ban đầu là 100, không phải thống kê hay dự báo kinh tế Hàn Quốc. Số người được tính với giả định lương mỗi người không đổi. Mô hình bỏ qua giá cả, lãi suất, trả nợ vay, giao dịch cổ phiếu và bất động sản. Xem thống kê thật ở ',link:'phần 01'}
}/*T*/;
if(typeof module!=='undefined'&&module.exports){module.exports={fresh:fresh,step:step,T:T};return}

/* ───────── 3. 화면 ───────── */
function boot(){
var host=document.getElementById('moneyLoop');if(!host||host.__on)return;host.__on=1;
var L=(document.documentElement.lang||'ko').slice(0,2),t=T[L]||T.ko;
var css=document.createElement('style');css.textContent=
'#moneyLoop{--ml-red:#c9302c;--ml-gold:#f2b01e;--ml-ink:#16212b;--ml-sub:#5b6874;--ml-line:#d5dbe2;margin:14px 0}'+
'#moneyLoop button{font:inherit;font-size:15px;font-weight:500;line-height:1.35;border:1px solid #b9c3cd;background:#fff;color:var(--ml-ink);border-radius:10px;padding:9px 14px;cursor:pointer;min-height:44px}'+
'#moneyLoop button:hover{border-color:#13733a}#moneyLoop button:focus-visible,#moneyLoop input:focus-visible{outline:3px solid #1e55c8;outline-offset:2px}'+
'#moneyLoop button[aria-pressed=true]{background:#13733a;border-color:#13733a;color:#fff}'+
'#moneyLoop button.bad[aria-pressed=true]{background:var(--ml-red);border-color:var(--ml-red)}'+
'#moneyLoop button:disabled{opacity:.45;cursor:default}'+
'.ml-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:10px 0}.ml-row>b{font-size:15px;margin-right:4px}'+
'.ml-row label{display:flex;gap:10px;align-items:center;font-size:15px;flex-wrap:wrap}.ml-row input{width:170px;accent-color:var(--ml-red);height:32px}'+
'.ml-stage{border:1px solid var(--ml-line);border-radius:16px;background:#fbfcfd;overflow:hidden}'+
'.ml-stage svg{display:block;width:100%;height:auto}.ml-stage text{font-family:inherit;fill:var(--ml-ink)}'+
'.ml-say{display:flex;gap:14px;align-items:center;padding:12px 16px;border-top:1px solid var(--ml-line);background:#fff;min-height:104px}'+
'.ml-say img{width:64px;height:64px;flex:none;object-fit:contain}.ml-say p{margin:0;font-size:17px;line-height:1.65}'+
'.ml-nums{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin:12px 0}'+
'.ml-nums div{border:1px solid var(--ml-line);border-radius:12px;padding:10px 14px;background:#fff}'+
'.ml-nums span{display:block;font-size:14px;color:var(--ml-sub);line-height:1.4}.ml-nums b{font-size:26px;line-height:1.3;font-variant-numeric:tabular-nums}'+
'.ml-nums i{font-style:normal;font-size:14px;font-weight:700;margin-left:8px}.ml-nums .dn b,.ml-nums .dn i{color:var(--ml-red)}.ml-nums .pool b{color:#8a5a00}'+
'.ml-chart{border:1px solid var(--ml-line);border-radius:12px;background:#fff;padding:10px 14px}.ml-chart svg{display:block;width:100%;height:130px}.ml-chart p{margin:0;font-size:14px;color:var(--ml-sub)}'+
'@media(max-width:640px){.ml-nums{grid-template-columns:1fr 1fr}.ml-nums b{font-size:22px}.ml-nums i{display:block;margin:0}.ml-say{align-items:flex-start;min-height:150px}.ml-say p{font-size:16px}#moneyLoop .ml-row button{flex:1 1 44%}}';
document.head.appendChild(css);
var ids=['house','bank','firm'];
host.innerHTML=
'<div class="ml-row" role="group"><b>'+t.q1+'</b><button type="button" data-sc="" aria-pressed="true">'+t.sc.ok+'</button>'+
 ids.map(function(i){return'<button type="button" class="bad" data-sc="'+i+'" aria-pressed="false">'+t.sc[i]+'</button>'}).join('')+'</div>'+
'<div class="ml-stage"><div class="ml-svg"></div><div class="ml-say"><img alt=""><p role="status"></p></div></div>'+
'<div class="ml-row"><label><span class="ml-k"></span><input type="range" min="5" max="50" step="5" value="10"></label></div>'+
'<div class="ml-row" role="group"><b>'+t.q2+'</b><button type="button" data-a="fix">'+t.fix+'</button><button type="button" data-a="pol" aria-pressed="false">'+t.pol+'</button></div>'+
'<div class="ml-row"><button type="button" data-a="play"></button><button type="button" data-a="one">'+t.one+'</button><button type="button" data-a="reset">'+t.reset+'</button><button type="button" data-a="tour" aria-pressed="false">'+t.tour+'</button></div>'+
'<div class="ml-nums"></div><div class="ml-chart"><p>'+t.chart+'</p><svg viewBox="0 0 600 130" preserveAspectRatio="none" aria-hidden="true"></svg></div>';
var $=function(q){return host.querySelector(q)},$$=function(q){return Array.prototype.slice.call(host.querySelectorAll(q))};
var calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
var s=fresh(),sc=null,k=.1,pol=false,fixed=false,since=0,playing=!calm,vis=false,tour=!calm,ti=0,tl=0;
var DEF={house:.1,firm:.1,bank:.5};

/* 그림 자리: 넓은 화면 / 좁은 화면 */
var LAY={
wide:{vb:'0 0 1000 640',hw:92,hh:44,fs:19,ls:18,
 n:{G:[500,62],H:[130,310],F:[850,310],B:[500,560],X:[862,552]},
 p:{wage:'M758 288L222 288',cons:'M222 334L758 334',htax:'M130 266C130 120 260 62 408 62',ftax:'M890 266C890 110 760 48 592 48',
    gov:'M592 78C720 84 806 150 820 266',sav:'M130 354C130 500 250 560 408 560',loan:'M592 560C720 556 790 480 800 354',exp:'M896 508L896 354',imp:'M862 354L862 508'},
 l:{wage:[490,270],cons:[490,366],htax:[272,172],ftax:[906,92],gov:[708,158],sav:[282,462],loan:[700,478],ex:[862,622]}},
slim:{vb:'0 0 400 640',hw:58,hh:36,fs:14.5,ls:13.5,
 n:{G:[200,44],H:[64,276],F:[336,276],B:[178,486],X:[336,560]},
 p:{wage:'M278 262L122 262',cons:'M122 296L278 296',htax:'M44 240C44 120 80 46 142 44',ftax:'M368 240C368 110 340 34 258 32',
    gov:'M258 58C310 66 322 130 324 240',sav:'M44 312C44 420 70 484 120 486',loan:'M236 486C292 480 306 410 306 312',exp:'M374 524L374 312',imp:'M350 312L350 524'},
 l:{wage:[200,234],cons:[200,328],htax:[92,146],ftax:[346,92],gov:[262,158],sav:[90,404],loan:[246,404],ex:[394,620]}}};
var ICON={ /* 32×32 안에 그리는 간단한 도형 */
H:'<path d="M3 16L16 4l13 12" fill="none"/><path d="M7 14v14h18V14L16 6z" fill="#ffe3c2"/><path d="M13 28v-8h6v8" fill="#b5713a"/>',
F:'<path d="M3 28V14l8 5v-5l8 5V6h7v22z" fill="#cfe0f5"/><path d="M8 23h3M14 23h3M20 23h3"/>',
B:'<path d="M3 12L16 4l13 8z" fill="#ffe9a8"/><path d="M7 13v11M13 13v11M19 13v11M25 13v11M3 28h26M5 24h22"/>',
G:'<path d="M6 28V16h20v12z" fill="#dcead9"/><path d="M8 16a8 8 0 0116 0z" fill="#9cc7a0"/><path d="M16 8V3h6v3h-6M11 21v7M16 21v7M21 21v7"/>',
X:'<circle cx="16" cy="16" r="12" fill="#cfeaf0"/><path d="M4 16h24M16 4c-9 8-9 16 0 24M16 4c9 8 9 16 0 24" fill="none"/>'};
var FROM={wage:'F',cons:'H',htax:'H',ftax:'F',gov:'G',sav:'H',loan:'B',exp:'X',imp:'F'};
var lay,P={},coins=[],svg,show=Object.assign({},BASE),mode='';
function draw(){
  var m=host.clientWidth<640?'slim':'wide';if(m===mode)return;mode=m;lay=LAY[m];coins=[];P={};
  var cut={house:'cons',bank:'loan',firm:'wage'},h='<svg viewBox="'+lay.vb+'" role="img" aria-label="'+t.aria+'">';
  Object.keys(lay.p).forEach(function(n){h+='<path class="tube" data-p="'+n+'" d="'+lay.p[n]+'" fill="none" stroke="#dfe6ee" stroke-linecap="round"/>'});
  h+='<g class="coins"></g>';
  Object.keys(lay.n).forEach(function(n){var c=lay.n[n],w=lay.hw,H=lay.hh,id='mlc'+n,ic=m==='wide'?1.35:.9;
    h+='<clipPath id="'+id+'"><rect x="'+(c[0]-w)+'" y="'+(c[1]-H)+'" width="'+2*w+'" height="'+2*H+'" rx="14"/></clipPath>'+
    '<rect x="'+(c[0]-w)+'" y="'+(c[1]-H)+'" width="'+2*w+'" height="'+2*H+'" rx="14" fill="#fff"/>'+
    '<rect class="fill" data-n="'+n+'" x="'+(c[0]-w)+'" y="'+(c[1]+H)+'" width="'+2*w+'" height="0" fill="#ffd977" clip-path="url(#'+id+')"/>'+
    '<rect class="edge" data-n="'+n+'" x="'+(c[0]-w)+'" y="'+(c[1]-H)+'" width="'+2*w+'" height="'+2*H+'" rx="14" fill="none" stroke="#2b3a48" stroke-width="2.5"/>'+
    (m==='wide'?'<g transform="translate('+(c[0]-w+9)+' '+(c[1]-22)+') scale('+ic+')" stroke="#2b3a48" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round">'+ICON[n]+'</g>'
     :'<g transform="translate('+(c[0]-14)+' '+(c[1]-H+3)+') scale('+ic+')" stroke="#2b3a48" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round">'+ICON[n]+'</g>')+
    (m==='wide'?'<text x="'+(c[0]+24)+'" y="'+(c[1]-2)+'" text-anchor="middle" font-weight="700" font-size="'+lay.fs+'">'+t.n[n]+'</text><text class="sub" data-n="'+n+'" x="'+(c[0]+24)+'" y="'+(c[1]+21)+'" text-anchor="middle" font-size="15"></text>'
     :'<text x="'+c[0]+'" y="'+(c[1]+12)+'" text-anchor="middle" font-weight="700" font-size="'+lay.fs+'">'+t.n[n]+'</text><text class="sub" data-n="'+n+'" x="'+c[0]+'" y="'+(c[1]+28)+'" text-anchor="middle" font-size="12.5"></text>')});
  Object.keys(lay.l).forEach(function(n){var c=lay.l[n];h+='<text class="lab" data-l="'+n+'" x="'+c[0]+'" y="'+c[1]+'" text-anchor="'+(n==='ex'&&m==='slim'?'end':'middle')+'" font-size="'+lay.ls+'" font-weight="500" stroke="#fbfcfd" stroke-width="5" paint-order="stroke" stroke-linejoin="round"></text>'});
  h+='<g class="cut" visibility="hidden"><circle r="15" fill="#c9302c" stroke="#fff" stroke-width="3"/><path d="M-5.5-5.5l11 11M5.5-5.5l-11 11" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/></g></svg>';
  $('.ml-svg').innerHTML=h;svg=$('.ml-svg svg');
  $$('.tube').forEach(function(e){var n=e.dataset.p,len=e.getTotalLength(),a=[];for(var i=0;i<=60;i++){var q=e.getPointAtLength(len*i/60);a.push([q.x,q.y])}P[n]={e:e,pts:a,acc:Math.random(),len:len}});
  svg.__cut=cut;
  /* 처음부터 돈이 흐르는 상태로 보이게 미리 채운다 */
  Object.keys(P).forEach(function(n){var c=Math.round(show[n]/5);for(var i=0;i<c;i++)add(n,(i+.5)/c)});
  paint();move(0);
}
function add(n,u){var c=document.createElementNS('http://www.w3.org/2000/svg','circle'),r=mode==='wide'?6.5:4.6;
  c.setAttribute('r',r);c.setAttribute('fill','#f2b01e');c.setAttribute('stroke','#8a5a00');c.setAttribute('stroke-width',mode==='wide'?1.8:1.3);
  $('.coins').appendChild(c);coins.push({c:c,n:n,u:u})}
function move(dt){for(var i=coins.length-1;i>=0;i--){var o=coins[i];o.u+=dt/ROUND;if(o.u>=1){o.c.remove();coins.splice(i,1);continue}
  var a=P[o.n].pts,x=o.u*60,j=Math.floor(x),f=x-j,p=a[j],q=a[Math.min(60,j+1)];
  o.c.setAttribute('cx',p[0]+(q[0]-p[0])*f);o.c.setAttribute('cy',p[1]+(q[1]-p[1])*f)}}
var ROUND=2600;
function r0(x){return Math.round(x)}
function pools(){return{H:s.H,F:s.F,B:s.B}}
function paint(){ /* 숫자·굵기·고인 돈 */
  if(!svg)return;var w=mode==='wide'?1:.62;
  Object.keys(P).forEach(function(n){P[n].e.setAttribute('stroke-width',(9+show[n]*.19)*w);P[n].e.setAttribute('stroke',show[n]<BASE[n]*.97?'#f6cfcb':'#dfe6ee')});
  $$('.lab').forEach(function(e){var n=e.dataset.l;
    if(n==='ex'){e.textContent=t.f.exp+' '+r0(show.exp)+' · '+t.f.imp+' '+r0(show.imp);return}
    var d=r0(show[n])-BASE[n];e.textContent=t.f[n]+' '+r0(show[n])+(d<0?' ▼':d>0?' ▲':'');e.style.fill=d<0?'#c9302c':'#16212b'});
  var q=pools();
  $$('.fill').forEach(function(e){var n=e.dataset.n,c=lay.n[n],H=2*lay.hh,v=q[n]||0,h=Math.min(1,v/70)*H;e.setAttribute('height',h);e.setAttribute('y',c[1]+lay.hh-h)});
  $$('.sub').forEach(function(e){var n=e.dataset.n;e.textContent=(q[n]||0)>=.5?t.pool+' '+r0(q[n]):(n==='G'&&s.G<=-.5?t.debt+' '+r0(-s.G):'')});
  var on=sc&&!fixed,hit={house:'H',bank:'B',firm:'F'}[sc],g=$('.cut');
  $$('.edge').forEach(function(e){var b=on&&e.dataset.n===hit;e.setAttribute('stroke',b?'#c9302c':'#2b3a48');e.setAttribute('stroke-width',b?4:2.5)});
  g.setAttribute('visibility',on?'visible':'hidden');
  if(on){var z=P[svg.__cut[sc]].pts[sc==='bank'?7:5];g.setAttribute('transform','translate('+z[0]+' '+z[1]+') scale('+(mode==='wide'?1:.72)+')')}
}
function fill(x){return x.replace('{k}',r0(k*100)).replace('{Y}',r0(s.Y)).replace('{d}',Math.max(0,r0(100-s.Y))).replace('{D}',r0(Math.max(0,-s.G)))}
function face(w){var i=document.querySelector('.say[data-who='+w+'] img, .castg [data-who='+w+'] img');return i?i.src:''}
var last='';
function speak(){var c;
  if(fixed)c=['asst',since>=6?t.c.fix2:t.c.fix];
  else if(!sc)c=['asst',pol?t.c.polok:t.c.ok];
  else if(pol)c=['doc',t.c.pol];
  else if(since<2)c=['sia',t.c[sc][0]];
  else if(since<5)c=['moa',t.c[sc][1]];
  else c=['doc',t.c.end];
  var x=fill(c[1]);if(x===last)return;last=x;$('.ml-say p').textContent=x;var f=face(c[0]),im=$('.ml-say img');if(f)im.src=f;im.style.display=f?'':'none'}
function nums(){var f=s.flow,pool=s.H+s.F+s.B,debt=Math.max(0,-s.G);
  var a=[[t.m.sale,s.Y,100],[t.m.job,f.wage/.8,100],[t.m.cons,f.cons,58],[t.m.inv,f.loan,12]];
  $('.ml-nums').innerHTML=a.map(function(x){var p=r0((x[1]/x[2]-1)*100);return'<div class="'+(p<0?'dn':'')+'"><span>'+x[0]+'</span><b>'+r0(x[1])+'</b><i>'+(p<0?'▼ '+(-p)+'%':p>0?'▲ '+p+'%':'')+'</i></div>'}).join('')+
   '<div class="'+(pool>=.5?'pool':'')+'"><span>'+t.m.pool+'</span><b>'+r0(pool)+'</b></div><div><span>'+t.m.debt+'</span><b>'+r0(debt)+'</b></div>';
  var h=s.hist,lo=Math.min(75,Math.min.apply(null,h)-5),hi=108,X=function(i){return 8+i*584/39},Yy=function(v){return 120-(Math.max(lo,v)-lo)/(hi-lo)*110};
  $('.ml-chart svg').innerHTML='<line x1="8" x2="592" y1="'+Yy(100)+'" y2="'+Yy(100)+'" stroke="#8b98a5" stroke-dasharray="5 5" vector-effect="non-scaling-stroke"/>'+
   '<polyline fill="none" stroke="'+(s.Y<97?'#c9302c':'#13733a')+'" stroke-width="3" vector-effect="non-scaling-stroke" stroke-linejoin="round" points="'+h.map(function(v,i){return X(i)+','+Yy(v)}).join(' ')+'"/>';
}
function ctl(){
  $$('[data-sc]').forEach(function(b){b.setAttribute('aria-pressed',String((b.dataset.sc||null)===(fixed?null:sc)))});
  $('.ml-k').textContent=(sc?t.k[sc]:t.k.none)+' '+(sc?r0(k*100)+'%':'');var r=$('input');r.disabled=!sc||fixed;r.value=r0(k*100);r.setAttribute('aria-label',$('.ml-k').textContent);
  $('[data-a=fix]').disabled=!sc||fixed;$('[data-a=pol]').setAttribute('aria-pressed',String(pol));
  $('[data-a=play]').textContent=playing?t.pause:t.play;$('[data-a=tour]').setAttribute('aria-pressed',String(tour))}
function all(){ctl();speak();nums();paint()}
function choose(x){if(!x&&sc)fixed=true;else if(x){if(s.round>0){s=fresh();}fixed=false;sc=x;k=DEF[x]}since=0;pol=false;all()}
function reset(){s=fresh();sc=null;fixed=false;pol=false;since=0;k=.1;all()}
/* 자동으로 보기: 정상 → 가계가 막힘 → 풀림 → 은행이 막힘 → 정부가 씀 → 처음으로 */
var TOUR=[[reset,2],[function(){choose('house')},9],[function(){fixed=true;since=0;all()},7],[function(){choose('bank')},8],[function(){pol=true;since=0;all()},7]];
function next(){step(s,fixed?null:sc,k,pol);since++;speak();nums();ctl();
  if(tour&&++tl>=TOUR[ti][1]){tl=0;ti=(ti+1)%TOUR.length;TOUR[ti][0]()}}
var clock=0,prev=0;
function frame(now){var dt=Math.min(60,now-prev);prev=now;
  if(playing&&vis&&svg){clock+=dt;if(clock>=ROUND){clock-=ROUND;next()}
    Object.keys(show).forEach(function(n){show[n]+=(s.flow[n]-show[n])*Math.min(1,dt/420);
      if(P[n]){P[n].acc+=show[n]/5*dt/ROUND;while(P[n].acc>=1){P[n].acc--;add(n,0)}}});
    move(dt);paint()}
  requestAnimationFrame(frame)}
function manual(){tour=false}
host.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;
  if(b.dataset.sc!==undefined){manual();choose(b.dataset.sc||null);if(!calm)playing=true;ctl();return}
  var a=b.dataset.a;
  if(a==='fix'){manual();fixed=true;pol=false;since=0}
  else if(a==='pol'){manual();pol=!pol;since=0}
  else if(a==='play')playing=!playing;
  else if(a==='one'){manual();playing=false;next();Object.assign(show,s.flow);
    coins.forEach(function(o){o.c.remove()});coins=[];Object.keys(P).forEach(function(n){var c=Math.round(show[n]/5);for(var i=0;i<c;i++)add(n,(i+.5)/c)});move(0)}
  else if(a==='reset'){manual();reset();Object.assign(show,BASE)}
  else if(a==='tour'){tour=!tour;if(tour){ti=0;tl=0;reset();playing=true}}
  all()});
$('input').addEventListener('input',function(){manual();k=this.value/100;since=0;all()});
draw();all();
if(window.ResizeObserver)new ResizeObserver(draw).observe(host);else addEventListener('resize',draw);
if(window.IntersectionObserver)new IntersectionObserver(function(x){vis=x[x.length-1].isIntersecting}).observe($('.ml-stage'));else vis=true;
requestAnimationFrame(function(n){prev=n;frame(n)});
host.__ml={get s(){return s},next:next};
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})(this);
