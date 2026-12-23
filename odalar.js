// Ana sayfadaki ev: beş odanın çizimi (SVG), odadaki eşyaların açtığı sayfalar ve "nerede kaldım" hesabı.
// Tarayıcıda window.EV olur, Node'da test için module.exports. proje-mantik.js'ten (PM) sonra yüklenir.
(function (g) {
  // ---------- Çizim ----------
  // R: kutu, P: yol, G: taşı/büyüt; renkler pastel, çizgi kahverengi. Tuval 390×440.
  const K='#6B5344';
  const R=(x,y,w,h,f,r=3,e='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${e}/>`,P=(d,f='none',e='')=>`<path d="${d}" fill="${f}" ${e}/>`;
  const G=(x,y,s,c)=>`<g transform="translate(${x} ${y}) scale(${s})">${c}</g>`;
  const NS='stroke="none"';
  const ball=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/><g fill="none" stroke="#fff" stroke-opacity=".65" stroke-width="1.3"><path d="M${x-r*.7} ${y-r*.2}Q${x} ${y-r*.9} ${x+r*.6} ${y-r*.4}M${x-r*.75} ${y+r*.25}Q${x} ${y-r*.4} ${x+r*.75} ${y+r*.1}M${x-r*.4} ${y+r*.65}Q${x+r*.1} ${y} ${x+r*.6} ${y+r*.5}"/></g>`;
  const lf=(x,y,a,s=1,c='#9DBF9A')=>`<path transform="translate(${x} ${y}) rotate(${a}) scale(${s})" d="M0 0C-8 6-8 17 0 25C8 17 8 6 0 0ZM0 3V20" fill="${c}" stroke="#5F8266" stroke-width="1.5"/>`;
  const bush=(x,y,s,c)=>G(x,y,s,[-75,-48,-22,4,28,54,78].map((a,i)=>lf(0,0,180+a,i%2?1.5:1.9,i%2?c:'#8DB38E')).join('')+P('M-15 -3H15L11 25H-11Z','#E6B8A2'));
  const trail=(x,n,k)=>{let o='',d=`M${x} 0`;for(let i=0;i<n;i++){const y=6+i*13,q=x+Math.sin(i+k)*4;d+=`L${q} ${y}`;o+=lf(q,y,i%2?50:-50,.6,i%3?'#A9C9A4':'#8DB38E')}return P(d,'none','stroke="#5F8266" stroke-width="1.4"')+o};
  const knit=(x,y,w,h,c,l)=>{let o=R(x,y,w,h,c,3);for(let j=y+4;j<y+h-4;j+=7)for(let i=x+3;i<x+w-6;i+=8)o+=`<path d="M${i} ${j}l3.5 4l3.5 -4" stroke="${l}" stroke-width="1.7" fill="none"/>`;return o};
  const spirit=(x,y,s,hold='')=>G(x,y,s,P('M0 -52C22 -52 31 -30 31 -12C31 6 18 12 0 12C-18 12 -31 6 -31 -12C-31 -30 -22 -52 0 -52Z','#E4EEDC')+P('M-19 1C-13 8 13 8 19 1C16 -14 -16 -14 -19 1Z','#F6F8EC',NS)
  +P('M0 -51C0 -58 1 -62 3 -66','none')+lf(3,-65,-112,1.05,'#A9CF9C')+lf(3,-65,122,.72,'#BFDCAE')
  +`<g fill="${K}" stroke="none"><circle cx="-10" cy="-25" r="2.9"/><circle cx="10" cy="-25" r="2.9"/></g>`+P('M-3.500 -19Q0 -15.500 3.500 -19')+`<g fill="#F0BDB8" stroke="none"><ellipse cx="-17" cy="-18" rx="4.500" ry="2.800"/><ellipse cx="17" cy="-18" rx="4.500" ry="2.800"/></g>`
  +`<ellipse cx="-11" cy="12" rx="8" ry="4.500" fill="#D3E2C9"/><ellipse cx="11" cy="12" rx="8" ry="4.500" fill="#D3E2C9"/>`+hold+P('M-27 -12Q-24 -2 -13 -4M27 -12Q24 -2 13 -4','none','stroke-width="2.4"'));
  const floor=(c,l)=>R(-5,335,400,120,c,0)+[365,400].map(y=>P(`M0 ${y}H390`,'none',`stroke="${l}"`)).join('')+[60,190,320].map(x=>P(`M${x} 335V365M${x-45} 365V400M${x+20} 400V440`,'none',`stroke="${l}"`)).join('');

  const cols=[['#F3C6CB','#EBA9B0','#DE8F98','#C97583'],['#F6D9BE','#F0C29B','#E5A87C','#D08D63'],['#F7EBBE','#F0DC98','#E5C976','#CFAE58'],['#D6E6CC','#B9D3AE','#9ABD93','#7BA37C'],['#D3E4EE','#B3CEE0','#92B4CE','#7698B8'],['#E3D8EE','#CDBDE0','#B3A0CD','#9984B7']];
  let cab=R(228,92,150,262,'#F7E9D6',7);
  cols.forEach((c,j)=>{const y=100+j*41;cab+=R(235,y,136,36,'#EAD5BB',3);c.forEach((k,i)=>cab+=ball(252+i*34,y+20.500,14.500,k))});
  cab+=R(224,84,158,11,'#E9CFB0',4)+P('M236 354V364M370 354V364','none','stroke-width="5"');
  const blob=(x,y,r,c,d)=>P(`M${x} ${y+r*.8}V338`,'none',`stroke="${d}" stroke-width="${r*.22}"`)+P(`M${x} ${y+r*1.5}l${r*.45} ${-r*.5}M${x} ${y+r*1.8}l${-r*.4} ${-r*.5}`,'none',`stroke="${d}" stroke-width="${r*.12}"`)+`<g fill="${c}" stroke="none"><circle cx="${x}" cy="${y}" r="${r}"/><circle cx="${x-r*.7}" cy="${y+r*.45}" r="${r*.7}"/><circle cx="${x+r*.7}" cy="${y+r*.4}" r="${r*.72}"/><circle cx="${x+r*.2}" cy="${y+r*.7}" r="${r*.7}"/></g><g fill="#fff" fill-opacity=".22" stroke="none"><circle cx="${x-r*.3}" cy="${y-r*.35}" r="${r*.42}"/><circle cx="${x+r*.65}" cy="${y+r*.2}" r="${r*.28}"/></g>`;
  const pine=(x,y,h,c,d)=>P(`M${x} ${y+h}V338`,'none',`stroke="${d}" stroke-width="7"`)+[0,1,2].map(i=>{const t=y+h*.24*i,w=h*(.17+.09*i);return P(`M${x} ${t}Q${x+w*.4} ${t+h*.3} ${x+w} ${t+h*.45}Q${x} ${t+h*.56} ${x-w} ${t+h*.45}Q${x-w*.4} ${t+h*.3} ${x} ${t}Z`,c,NS)}).join('');
  const V=[0,78,156,234,312,390],FR=(d,w)=>P(d,'none',`stroke="#6B5344" stroke-width="${w+3.5}"`)+P(d,'none',`stroke="#FFFDF8" stroke-width="${w}"`);
  const beams=V.map(x=>`M${x} 98L${195+(x-195)*.42} -5`).join('');
  const winter=(R(-5,-5,400,345,'#D9E9EE',0,NS)
  +P('M0 200Q80 150 180 185T390 165V340H0Z','#CFE2D2',NS)
  +[20,62,108,150,196,240,285,335,378].map((x,i)=>i%3==1?pine(x,112+i%2*14,120,'#BCD8C4','#C9BFB0'):blob(x,150+(i*17)%30,26,i%2?'#C5DDBF':'#B7D5C0','#CDBFB0')).join('')
  +P('M0 262Q100 238 200 256T390 246V340H0Z','#C3DBB4',NS)
  +blob(18,128,42,'#A3C9A0','#A98C76')+pine(76,96,168,'#93BDA1','#A98C76')+blob(182,138,40,'#B5D3A2','#A98C76')+pine(232,84,170,'#9CC4A6','#A98C76')+blob(300,96,44,'#A9CCA2','#A98C76')+blob(385,60,40,'#B5D3A2','#A98C76')
  +P('M0 304Q90 288 200 300T390 292V340H0Z','#AFCFA0',NS)
  +`<g fill="#fff" fill-opacity=".28" stroke="none"><path d="M96 105H118L92 210H84V150Z"/><path d="M170 105H182L160 190V145Z"/><path d="M20 105H40L6 235V165Z"/></g>`
  +FR(beams,5)+FR(V.slice(1,-1).map(x=>`M${x} 98V330`).join(''),5)+FR('M-5 212H395',4)+R(-5,92,400,12,'#FFFDF8',2)+R(-5,326,400,12,'#FFFDF8',2)+floor('#EBD8BF','#D9C1A3')
  +G(8,0,1,trail(0,6,0)+trail(17,4,2)+trail(35,2,1))+G(330,0,1,trail(0,2,2)+trail(20,4,1)+trail(42,5,3))
  +cab+bush(262,62,.62,'#B9D5AE')+R(300,66,34,18,'#E9CFB0',3)+P('M306 66Q317 50 328 66')+ball(350,71,12,'#F3C6CB')
  +`<ellipse cx="135" cy="398" rx="128" ry="30" fill="#E3D8EE"/><ellipse cx="135" cy="398" rx="112" ry="23" fill="none" stroke="#fff" stroke-dasharray="5 6"/>`
  +bush(25,318,1.25,'#B9D5AE')
  +P('M46 384V396M142 384V396','none','stroke-width="6"')
  +P('M46 330V250Q46 214 94 214Q142 214 142 250V330Z','#EFC7C6')+P('M66 240Q94 228 122 240M94 234V300','none','stroke="#D9A5A6"')
  +P('M28 306Q28 288 44 288Q60 288 60 306V340H128V306Q128 288 144 288Q160 288 160 306V386H28Z','#F3D3D1')+R(58,326,72,24,'#F8E1DD',9)
  +knit(110,222,30,72,'#CDBDE0','#F3ECF8')+P('M112 294v8M118 294v8M124 294v8M130 294v8M136 294v8','none','stroke="#A995C6"')
  +spirit(92,317,.92)
  +P('M150 402L145 424M214 402L219 424','none','stroke-width="5"')+`<ellipse cx="182" cy="396" rx="50" ry="13" fill="#E9CFB0"/><ellipse cx="182" cy="393" rx="50" ry="13" fill="#F7E9D6"/>`
  +knit(150,376,44,42,'#9ABD93','#DCEBD5')+P('M143 379L203 369','none','stroke="#6B5344" stroke-width="5"')+P('M143 379L203 369','none','stroke="#F0DC98" stroke-width="2.600"')+ball(215,383,12,'#9ABD93')+P('M194 377Q202 392 206 391','none','stroke="#7BA37C"'));

  const fab=(x,y,w,c)=>c.map((k,i)=>R(x,y-(i+1)*10,w,10,k,4)+P(`M${x+6} ${y-(i+1)*10+5}H${x+w-12}`,'none','stroke="#fff" stroke-opacity=".7"')).join('');
  const F=cols;let fs=R(14,44,166,180,'#F7E9D6',7);
  [[0,1],[2,3],[4,5]].forEach((a,j)=>{const y=52+j*56;fs+=R(21,y,152,51,'#EAD5BB',3)+a.map((k,i)=>fab(28+i*74,y+51,64,[...F[k]].reverse())).join('')});
  const spool=(x,y,c)=>R(x,y+3,11,13,c,1.500,'stroke-width="1.300"')+R(x-1.500,y,14,4,'#F7E9D6',1.500,'stroke-width="1.300"')+R(x-1.500,y+15,14,4,'#F7E9D6',1.500,'stroke-width="1.300"');
  let th='';[0,1,2].forEach(j=>{for(let i=0;i<8;i++)th+=spool(208+i*21,55+j*30,F[(i+j*2)%6][(i*3+j)%4]);th+=R(200,74+j*30,176,6,'#E9CFB0',2)});
  const sew=G(196,192,1,R(0,56,92,14,'#FFFDF8',5)+P('M66 56V28Q66 22 58 22H26V38H8V14Q8 4 20 4H74Q88 4 88 18V56Z','#F3D3D1')+P('M16 38V52M12 52H21','none')+`<circle cx="88" cy="25" r="8" fill="#FFFDF8"/><circle cx="50" cy="13" r="4" fill="#F0DC98"/>`+P('M71 32q5 -6 10 0q-5 8 -5 8q0 0 -5 -8','#DE8F98','stroke-width="1.200"')+spool(60,-15,'#B3A0CD'));
  const over=G(302,196,1,P('M12 14V-24M28 14V-24M44 14V-24M8 -24H48','none')+[6,22,38].map((x,i)=>P(`M${x} 14L${x+3} -6H${x+9}L${x+12} 14Z`,['#9ABD93','#F0C29B','#92B4CE'][i])).join('')+P('M4 14H56Q66 14 66 24V66H0V46H22V30H4Z','#DCE8EE')+R(0,54,66,12,'#FFFDF8',4)+[32,43,54].map((x,i)=>`<circle cx="${x}" cy="24" r="3.500" fill="${['#9ABD93','#F0C29B','#92B4CE'][i]}"/>`).join('')+P('M12 46V52','none'));
  const iron=G(28,216,1,R(-4,33,82,10,'#CDBDE0',4)+P('M2 32Q6 10 38 10H62L68 32Z','#D3E5EE')+P('M22 12Q24 -4 40 -4H56Q62 -4 60 10','none','stroke-width="5"')+P('M0 32H70','none','stroke-width="4"'));
  const table=P('M22 254H368L388 356H2Z','#F7E9D6')+R(0,354,390,34,'#E9CFB0',4)
  +P('M34 278L238 270L252 346L22 350Z','#CFE0EA')+[...Array(24)].map((_,i)=>{const a=i%8,b=i/8|0;return `<circle cx="${50+a*25+b*2-(a<3?b*4:0)}" cy="${288+b*22}" r="2.600" fill="#fff" stroke="none"/>`}).join('')
  +P('M66 285Q92 296 116 283L128 340H54Z','#FFF8E6','stroke-dasharray="5 4"')+P('M90 296V332M86 326l4 6l4 -6','none','stroke-width="1.300"')+P('M154 283H196Q200 300 214 308L210 338H150Z','#FFF8E6','stroke-dasharray="5 4"')+P('M178 292V330M174 324l4 6l4 -6','none','stroke-width="1.300"')
  +P('M268 306L300 336M294 306L266 336','none','stroke-width="4"')+`<circle cx="263" cy="341" r="6" fill="none" stroke="#DE8F98" stroke-width="4"/><circle cx="304" cy="341" r="6" fill="none" stroke="#DE8F98" stroke-width="4"/>`
  +[[12,'#F3C6CB'],[106,'#F7EBBE'],[200,'#D6E6CC'],[294,'#E3D8EE']].map(([x,c])=>R(x,359,84,24,c,5)+`<circle cx="${x+42}" cy="371" r="3" fill="#FFFDF8"/>`).join('')+P('M18 388V430M372 388V430','none','stroke-width="8"');
  const pin=`<path d="M-14 -4Q0 -18 14 -4Q14 4 0 4Q-14 4 -14 -4Z" fill="#EBA9B0"/><path d="M-6 -10V-18M1 -11V-20M7 -9V-17" stroke-width="1.300"/><g stroke="none"><circle cx="-6" cy="-19" r="2.200" fill="#F0DC98"/><circle cx="1" cy="-21" r="2.200" fill="#92B4CE"/><circle cx="7" cy="-18" r="2.200" fill="#9ABD93"/></g>`;
  const bunt=P('M0 12Q195 44 390 8','none')+[...Array(11)].map((_,i)=>{const t=(i+.5)/11,x=390*t,y=(1-t)**2*12+2*t*(1-t)*44+t*t*8;return P(`M${x-11} ${y}L${x+11} ${y}L${x} ${y+19}Z`,F[i%6][1])}).join('');
  const sewing=(R(-5,-5,400,345,'#F6E7E4',0,NS)+[...Array(14)].map((_,i)=>P(`M${i*30} 0V335`,'none','stroke="#F0DBD8"')).join('')+floor('#EBD8BF','#D9C1A3')+fs+th+table+iron+sew+over+spirit(340,337,.8,G(0,-1,.72,pin))+bunt);
  const wall=(c,l)=>R(-5,-5,400,345,c,0,NS)+[...Array(14)].map((_,i)=>P(`M${i*30} 0V335`,'none',`stroke="${l}"`)).join('');
  const C5=(j,i)=>cols[j%6][i%4], circ=(x,y,r,f,e='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${e}/>`;
  const ell=(x,y,a,b,f,e='')=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" ${e}/>`;
  const flower=(x,y,c)=>[0,72,144,216,288].map(a=>`<circle cx="${x+6*Math.cos(a*.01745)}" cy="${y+6*Math.sin(a*.01745)}" r="4.500" fill="${c}" stroke-width="1.200"/>`).join('')+circ(x,y,3.2,'#F0DC98','stroke-width="1.200"');
  const hoop=(x,y,r,c)=>circ(x,y,r,'#E5C39A')+circ(x,y,r-5,'#FFFDF8')+R(x-4,y-r-6,8,7,'#E5C39A',2)+c;
  // TV köşesi
  const bunny=G(300,292,1,P('M-9 -30Q-16 -62 -8 -64Q0 -62 -2 -32ZM9 -30Q16 -62 8 -64Q0 -62 2 -32Z','#F8E1DD')+ell(0,2,19,20,'#F8E1DD')+circ(0,-22,17,'#F8E1DD')+circ(-6,-23,2,K,NS)+circ(6,-23,2,K,NS)+P('M-3 -17L0 -15L3 -17')+P('M0 -8V18','none','stroke="#DE8F98" stroke-dasharray="4 4"')+ell(-10,20,8,5,'#F8E1DD')+ell(10,20,8,5,'#F8E1DD')+P('M4 8Q26 -8 34 6T54 -8','none','stroke="#DE8F98"')+P('M54 -8L64 -18','none','stroke="#7698B8" stroke-width="2.600"'));
  const tv=(wall('#E9E2F1','#DED4EA')+floor('#EBD8BF','#D9C1A3')
  +hoop(190,82,34,flower(180,78,'#EBA9B0')+flower(202,86,'#B3A0CD')+lf(190,92,10,.7))+hoop(258,58,24,P('M258 70C240 58 246 44 258 52C270 44 276 58 258 70Z','#EBA9B0'))+hoop(262,124,25,P('M246 134Q262 108 278 134Z','#B9D3AE')+circ(268,113,4,'#F0DC98'))
  +P('M348 350V96','none','stroke-width="5"')+P('M320 98L332 52H364L376 98Z','#F7EBBE')+ell(348,352,20,5,'#E9CFB0')
  +P('M300 100L376 98L390 210H300Z','#FFF3C4','stroke="none" opacity=".35"')
  +ell(220,392,165,32,'#D6E6CC')+ell(220,392,148,25,'none','stroke="#fff" stroke-dasharray="5 6"')
  +P('M0 262H96L112 276V352H0Z','#F7E9D6')+P('M96 262V338L112 352M0 338H96M48 262V338','none')+circ(38,300,3,K,NS)+circ(58,300,3,K,NS)
  +P('M10 262H78','none','stroke-width="6"')+P('M-6 142L98 154V244L-6 254Z','#6B5344')+P('M-6 150L91 161V238L-6 246Z','#CFE4EE',NS)+P('M-6 214Q30 188 60 206T91 204V238L-6 246Z','#A9CCA2',NS)+circ(66,180,9,'#F7EBBE',NS)+P('M14 214V198M14 180L26 202H2Z','#8DB38E',NS)
  +R(112,206,256,96,'#C9DDE9',26)+P('M240 212V292','none','stroke="#9DBBD0"')+R(130,282,110,34,'#DCE9F1',11)+R(238,282,112,34,'#DCE9F1',11)
  +R(100,254,38,104,'#BBD3E2',16)+R(342,254,38,104,'#BBD3E2',16)+R(134,314,212,42,'#C9DDE9',4)+P('M122 358V372M358 358V372','none','stroke-width="6"')
  +G(158,262,1,`<g transform="rotate(-10)">${R(-20,-20,44,42,'#F7EBBE',8)}${flower(2,1,'#EBA9B0')}</g>`)
  +spirit(208,276,.86)+bunny
  +G(70,372,1,P('M-34 0H34L28 38H-28Z','#E9CFB0')+P('M-32 12H32M-30 25H30M-14 0L-12 38M14 0L12 38','none','stroke="#C9A77F"')+ball(-16,-7,11,'#EBA9B0')+ball(5,-9,12,'#92B4CE')+spool(16,-17,'#9ABD93')+P('M-34 0H34','none','stroke-width="3"')));
  // Kitap odası
  const books=(x,y,w,k)=>{let o='',p=x,i=k;while(p<w){const b=9+(i*5)%7,h=36+(i*7)%13;if(p+b>w)break;o+=R(p,y-h,b,h,C5(i,i*3+1),1.5)+P(`M${p+3} ${y-h+7}h${b-6}M${p+3} ${y-8}h${b-6}`,'none','stroke="#fff" stroke-width="1.300"');p+=b;i++}return o};
  let bs=R(8,30,142,312,'#F7E9D6',7);[0,1,2,3,4].forEach(j=>{const y=38+j*60;bs+=R(15,y,128,54,'#EAD5BB',3)+books(18,y+54,j%2?108:141,j*7)+(j%2?(j==1?G(125,y+36,.62,bush(0,0,.7,'#B9D5AE')):P(`M112 ${y+54}V${y+30}H138V${y+54}Z`,'#CDBDE0')+circ(125,y+42,5,'#FFFDF8')):'')});
  const twn=town=>town.replace('<svg ','<svg x="172" y="44" width="206" height="104" stroke="none" preserveAspectRatio="xMidYMax slice" ');
  const kitap=town=>(wall('#E1EBF3','#D4E2ED')+floor('#EBD8BF','#D9C1A3')+bs+twn(town)
  +P('M172 44H378V148H172Z','none','stroke-width="10"')+P('M172 44H378V148H172ZM275 44V148','none','stroke="#FFFDF8" stroke-width="6.500"')+R(162,150,226,9,'#FFFDF8',3)
  +G(188,150,1,R(-10,-30,20,4,'#E5C39A',1.5)+R(-10,-4,20,4,'#E5C39A',1.5)+P('M-7 -26H7Q7 -18 1 -15Q7 -12 7 -4H-7Q-7 -12 -1 -15Q-7 -18 -7 -26Z','#EAF3F7')+P('M-5 -5Q0 -11 5 -5Z','#E5C976',NS))
  +P('M176 270V376M378 270V376','none','stroke-width="8"')+R(296,268,80,82,'#F7E9D6',4)+[0,1,2].map(i=>R(302,273+i*25,68,21,['#F3C6CB','#F7EBBE','#D6E6CC'][i],4)+circ(336,283+i*25,2.6,'#FFFDF8')).join('')
  +R(160,256,232,13,'#E9CFB0',4)
  +P('M222 256L226 240H250L254 256Z','#E3D8EE')+R(186,172,104,70,'#FFFDF8',7)+R(193,179,90,56,'#CDBDE0',3)+[0,1,2].map(i=>R(200,187+i*15,i==1?52:70,8,['#F7EBBE','#fff','#D6E6CC'][i],3,NS)).join('')
  +R(314,208,66,48,'#FFFDF8',7)+R(322,184,50,26,'#fff',2)+P('M328 191H364M328 198H354','none','stroke="#CDBDE0"')+R(322,232,50,8,'#D8CCBF',2)+circ(369,219,3,'#9ABD93')
  +R(168,246,32,10,'#DE8F98',2)+R(170,237,28,9,'#92B4CE',2)
  +R(296,238,14,18,'#F3C6CB',2)+P('M299 238L297 222M303 238V218M307 238L310 224','none','stroke="#C98B5E" stroke-width="2.600"')
  +ell(120,398,112,26,'#F6E0DE')+ell(120,398,97,20,'none','stroke="#fff" stroke-dasharray="5 6"')
  +R(68,388,92,15,'#9ABD93',4)+R(74,374,80,14,'#E5C976',4)+R(70,361,86,13,'#B3A0CD',4)+P('M78 395H148M84 381H142M80 367H146','none','stroke="#fff"')
  +spirit(113,349,1,P('M0 -14Q-12 -21 -24 -15V5Q-12 -1 0 6Q12 -1 24 5V-15Q12 -21 0 -14Z','#92B4CE')+P('M0 -14V6','none'))
  +P('M236 326H282V334H236Z','#E9CFB0')+P('M240 334L236 390M278 334L282 390M238 366H280','none','stroke-width="5"')+R(230,312,58,15,'#F3D3D1',7));
  // Oyun odası
  const boxes=(x,y,w,k)=>{let o='';if(k%2){let p=y;[0,1,2,3].forEach(i=>{const h=11+(i*k)%4,q=(i*5+k)%9;p-=h;o+=R(x+3+q/2,p,w-8-q,h,C5(k+i,i+k),2)+R(x+12+q,p+h/2-2,w*.4,4,'#fff',2,'stroke="none" opacity=".8"')})}else{let p=x+3,i=0;while(p+15<x+w){const b=13+(i*k)%5,h=41+(i*3)%7;if(p+b>x+w-2)break;o+=R(p,y-h,b,h,C5(k+i*2,i+1),2)+circ(p+b/2,y-h+11,3,'#fff',NS)+P(`M${p+b/2} ${y-h+20}V${y-9}`,'none','stroke="#fff" stroke-width="2"');p+=b;i++}}return o};
  const rack=(x,w,k)=>R(x,34,w,304,'#F7E9D6',7)+[0,1,2,3,4].map(j=>R(x+6,41+j*58,w-12,53,'#EAD5BB',3)+boxes(x+6,94+j*58,w-12,j+k)).join('');
  const meep=(x,y,c,s=1)=>G(x,y,s,P('M0 -20C6 -20 6 -13 4 -11L12 -6Q13 -2 6 -3L10 6H2L0 1L-2 6H-10L-6 -3Q-13 -2 -12 -6L-4 -11C-6 -13 -6 -20 0 -20Z',c));
  const hex=(x,y,c)=>P(`M${x-13} ${y}L${x-7} ${y-8}H${x+7}L${x+13} ${y}L${x+7} ${y+8}H${x-7}Z`,c,'stroke-width="1.300"');
  const die=(x,y,a)=>`<g transform="translate(${x} ${y}) rotate(${a})">${R(-8,-8,16,16,'#FFFDF8',4)}${[[-3,-3],[3,3],[3,-3],[-3,3]].map(q=>circ(q[0],q[1],1.500,K,NS)).join('')}</g>`;
  const card=(x,y,a,c)=>`<g transform="translate(${x} ${y}) rotate(${a})">${R(-9,-12,18,24,'#FFFDF8',3)}${circ(0,0,4.5,c,NS)}</g>`;
  const chair=(x,f)=>R(x,280,62,84,f,12)+P(`M${x+20} 294V350M${x+42} 294V350`,'none','stroke="#fff" stroke-opacity=".8" stroke-width="3"');
  const oyun=(wall('#D8D9EC','#CDCEE5')+floor('#E3CDB1','#CFB595')+rack(6,122,1)+rack(134,122,2)+rack(262,122,3)
  +R(-5,-5,400,450,'#8F86B5',0,'stroke="none" opacity=".16"')
  +P('M150 92H240L372 352H18Z','#FFF0B8','stroke="none" opacity=".5"')+P('M195 -5V48','none','stroke-width="3"')+P('M142 92Q146 48 195 46Q244 48 248 92Z','#F0C29B')+ell(195,92,53,8,'#FFF8D8')
  +chair(28,'#C5DDBF')+chair(300,'#F3C6CB')+spirit(195,296,1.02)
  +P('M120 380L104 436M270 380L286 436','none','stroke-width="10"')+ell(195,362,178,53,'#D9B48C')+ell(195,353,178,53,'#F3DFC3')+ell(195,353,160,44,'#CFE3D3')
  +[[0,0],[27,0],[-27,0],[13.5,-14],[-13.5,-14],[13.5,14],[-13.5,14]].map((q,i)=>hex(195+q[0],356+q[1],['#F0DC98','#9ABD93','#B3CEE0','#E5A87C','#CDBDE0','#EBA9B0','#B9D3AE'][i])).join('')
  +meep(182,349,'#DE8F98',.8)+meep(222,363,'#7698B8',.8)+meep(208,378,'#CFAE58',.8)
  +card(82,352,-14,'#EBA9B0')+card(98,349,0,'#92B4CE')+card(114,353,14,'#9ABD93')+die(268,340,12)+die(290,352,-18)+meep(318,360,'#9984B7',.9)+[0,1,2].map(i=>ell(262,376-i*4,9,4,'#F0DC98')).join('')
  +card(183,311,-14,'#B3A0CD')+card(195,308,0,'#E5C976')+card(207,311,14,'#EBA9B0'));

  // ---------- Odalar ----------
  // groups: bu odada görünen proje türleri. hot: dokunulan eşyalar [x, y, en, boy, sayfa]; 'is' o an kartta duran işi açar. Sonraki öncekinin üstünde.
  // light: gece ışığın merkezi ve genişliği.
  const ROOMS = [
    { id: 'kis', name: 'Kış bahçesi', a: '#D6E6CC', b: '#9ABD93', groups: ['orgu', 'tig'], light: [120, 290, 330],
      hot: [[224, 84, 158, 275, 'projeler.html'], [28, 215, 132, 145, 'odak.html'], [132, 365, 100, 60, 'is']] },
    { id: 'dikis', name: 'Dikiş masası', a: '#F6D5D5', b: '#E3A6AA', groups: ['dikis'], light: [220, 260, 330],
      hot: [[14, 44, 166, 170, 'projeler.html'], [200, 50, 180, 95, 'alisveris.html'], [190, 160, 185, 100, 'projeler.html'], [2, 262, 386, 92, 'is'], [0, 354, 390, 34, 'alisveris.html']] },
    { id: 'tv', name: 'TV köşesi', a: '#E3D8EE', b: '#B3A0CD', groups: [], light: [330, 130, 380],
      hot: [[0, 142, 110, 215, 'izle.html'], [155, 30, 135, 120, 'projeler.html'], [272, 222, 90, 100, 'projeler.html']] },
    { id: 'kitap', name: 'Kitap odası', a: '#D3E4EE', b: '#92B4CE', groups: ['diger'], light: [240, 215, 330],
      hot: [[8, 30, 142, 312, 'kitaplar.html'], [66, 280, 94, 124, 'hafiza.html'], [204, 40, 176, 112, 'kasaba.html'], [164, 112, 40, 46, 'kapsul.html'],
        [204, 170, 88, 86, 'hedefler.html'], [160, 230, 42, 28, 'cumle.html'], [312, 180, 70, 78, 'haftalik.html'], [296, 266, 80, 86, 'notlar.html']] },
    { id: 'oyun', name: 'Oyun odası', a: '#F6D9BE', b: '#E5A87C', groups: [], light: [195, 320, 330],
      hot: [[6, 34, 380, 246, 'masa.html'], [17, 300, 356, 115, 'masa.html'], [255, 322, 52, 42, 'zar.html']] }
  ];
  const DRAW = { kis: () => winter, dikis: () => sewing, tv: () => tv, kitap, oyun: () => oyun };

  // Gece: oda, ışığın çevresi aydınlık kalacak şekilde koyulaşır; kış bahçesinde yıldızlar ve ışık zinciri görünür.
  function nightLayer(rm) {
    const [x, y, r] = rm.light, id = 'gece-' + rm.id;
    let s = `<defs><radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${x}" cy="${y}" r="${r}"><stop offset="0" stop-color="#FFE9BE"/><stop offset=".4" stop-color="#B9A7B4"/><stop offset="1" stop-color="#525B88"/></radialGradient></defs>`
      + `<rect x="-5" y="-5" width="400" height="450" fill="url(#${id})" stroke="none" style="mix-blend-mode:multiply"/>`;
    if (rm.id === 'kis') s += [[70, 30], [98, 62], [150, 20], [139, 66], [185, 38], [200, 74], [228, 22], [268, 40]].map(([a, b]) => circ(a, b, 1.5, '#FFF6D8', NS)).join('')
      + P('M0 106Q39 122 78 106T156 106T234 106', 'none', 'stroke="#4A3A30" stroke-width="1"')
      + [12, 39, 66, 90, 117, 144, 168, 195, 222].map((a, i) => circ(a, i % 3 === 1 ? (i === 4 ? 98 : 114) : 110, 7, '#FFE08A', 'stroke="none" opacity=".3"') + circ(a, i % 3 === 1 ? (i === 4 ? 98 : 114) : 110, 3, '#FFF0B8', NS)).join('');
    return s;
  }
  // town: KS.scene(...).svg; sadece kitap odasının penceresinde görünür.
  function scene(id, o) {
    const rm = ROOMS.find(r => r.id === id);
    return `<svg viewBox="0 0 390 440" stroke="${K}" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${DRAW[id](o.town || '')}${o.night ? nightLayer(rm) : ''}</svg>`;
  }

  // ---------- Nerede kaldım ----------
  // Kutunun ilerlemesi: { done, total, unit }; ölçülemiyorsa null.
  function measure(b) {
    const m = (done, total, unit) => total > 0 ? { done: Math.max(0, Math.min(done, total)), total, unit } : null;
    if (b.type === 'sayac') return m(b.row - 1, g.PM.rowInfo(b, b.row).last, 'sıra');
    if (b.type === 'tur') return m(b.row - 1, b.rounds.length, 'tur');
    if (b.type === 'liste') return m(b.items.filter(i => i.done).length, b.items.length, 'adım');
    if (b.type === 'tablo') return m(b.rows.filter(r => g.PM.rowDone(b, r)).length, b.rows.length, 'parça');
    if (b.type === 'adet') { const s = g.PM.adetSum(b); return m(s.done, s.total, 'parça'); }
    return null;
  }
  // Projede en son iş yapılan yer (projeler.html'in p.last kaydı): { label, h, m }. Kayıt yoksa ya da silindiyse null.
  // Tablonun parçasında, parçaya bağlı sayaç varsa o, yoksa kalan aşamalar ölçülür.
  function lastAt(p) {
    const L = p.last, k = L && p.blocks.find(b => b.id === L.k);
    const r = k && L.r && (k.rows || k.motifs || []).find(x => x.id === L.r);
    if (!k || (L.r && !r)) return null;
    const h = `projeler.html#p=${p.id}&k=${k.id}${r ? '&r=' + r.id : ''}`;
    if (!r) return { label: k.title, h, m: measure(k) };
    const c = p.blocks.find(b => b.part === k.id + '/' + r.id && measure(b));
    const n = k.cols ? k.cols.filter(x => r.done.includes(x.id) || (r.na || []).includes(x.id)).length : 0;
    return { label: r.name, h, m: c ? measure(c) : k.cols && k.cols.length ? { done: n, total: k.cols.length, unit: 'aşama' } : null };
  }
  // Odanın devam eden projeleri, son çalışılan önde. Türü bilinmeyen proje "diger" sayılır (projeler.html'deki grpOf gibi).
  const GRP = ['orgu', 'tig', 'dikis'];
  const roomProjects = (id, projects) => projects
    .filter(p => p.status === 'devam' && ROOMS.find(r => r.id === id).groups.includes(GRP.includes(p.group) ? p.group : 'diger'))
    .sort((x, y) => y.updated - x.updated);

  const EV = { ROOMS, scene, lastAt, roomProjects };
  g.EV = EV;
  if (typeof module !== 'undefined') module.exports = EV;
})(typeof window !== 'undefined' ? window : globalThis);
