(function installCovers() {
  "use strict";

  // Each palette runs from the horizon through the distant hills to the foreground.
  const palettes = {
    fjord: "a0f1d6 184e72 336a83 19405d 091b33 ffb34e",
    dawn: "ffe1ac 967399 c88d85 815277 261e44 7cfbe4",
    rust: "ffc081 982543 a3424c 622940 27162e ffe49a",
    jade: "ffe8b1 50857b 7aaa94 386862 102d3a ff9161",
    ice: "e2faf8 3e76a9 86bacc 486a91 162950 8dffef",
    neon: "ff9777 332767 93518f 482865 170f34 69fff3",
    wave: "86cfe3 313476 5767b6 293377 100f39 f887ce",
    abyss: "2288a5 071736 185b77 103855 04152b 73ffe1",
    honey: "ffd556 d7673f ae5637 703134 2a1730 fff79a"
  };
  const paintings = [
    'fjord dawn jade fjord ice rust wave jade',
    'wave abyss neon rust ice jade honey dawn',
    'jade dawn neon rust wave ice wave abyss',
    'rust dawn abyss ice rust fjord jade abyss',
    'jade fjord neon abyss wave neon wave honey fjord jade'
  ].join(' ').split(' ');

  let nextId = 0;
  window.createCover = function createCover(game, index) {
    const n = index + 1;
    const [sky, top, far, mid, ink, pop] = palettes[paintings[index] || 'fjord']
      .split(' ').map(c => '#' + c);
    const id = 'art' + ++nextId;
    const paint = name => `url(#${id}${name})`;
    const light = '#fff3cf';
    let seed = 100 + n;
    function random() {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    }
    const die = base => Math.floor(random() * base);
    const repeat = (count, fn) => Array.from({length: count}, (_, i) => fn(i)).join('');
    const path = (d, c = ink, opacity = 1) => `<path fill="${c}" opacity="${opacity}" d="${d}"/>`;
    const line = (d, c = sky, w = 1, alpha = 1) =>
      `<path fill="none" stroke="${c}" stroke-width="${w}" opacity="${alpha}" d="${d}"/>`;
    const box = (x,y,w,h,c = ink,a = 1) =>
      `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" opacity="${a}"/>`;
    const dot = (x,y,r,c = light,a = 1) =>
      `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" opacity="${a}"/>`;
    const orbit = (x,y,rx,ry,c = pop,width = 1) =>
      `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" stroke="${c}" stroke-width="${width}" fill="none"/>`;
    const at = (x,y,s,content,angle = 0) =>
      `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${s})">${content}</g>`;
    const glow = (x,y,r) => dot(x,y,r,paint('flare'));
    const birds = (x,y) => repeat(5,i => at(x+i*11,y+die(13),.65+random()*.45,
      line('M-5 -2 Q-1 -2 0 1 Q1 -2 5 -2',ink,1.25)));
    const sun = (x,y,r) => glow(x,y,r*2.5) + dot(x,y,r,light,.96) +
      repeat(5,i => box(x-r-2,y+r*i/5,r*2+4,.8+i*.48,sky,.7));
    const background = `<defs>
      <linearGradient id="${id}sky" x2="0" y2="1">
        <stop stop-color="${top}"/><stop offset=".64" stop-color="${sky}"/><stop offset="1" stop-color="${mid}"/>
      </linearGradient>
      <radialGradient id="${id}flare"><stop stop-color="${pop}"/><stop offset="1" stop-color="${pop}" stop-opacity="0"/></radialGradient>
      <pattern id="${id}scan" width="4" height="3" patternUnits="userSpaceOnUse"><path d="M0 0H4" stroke="#050620" stroke-opacity=".22"/></pattern>
    </defs>` + box(0,0,320,180,paint('sky')) +
      repeat(42,() => box(die(320),die(90),1+die(2),1,light,.25+random()*.75)) +
      repeat(14,() => box(die(320)-20,32+die(56),10+die(80),1+die(3),light,.1));
    function ridges() {
      return repeat(3,j => {
        const points = repeat(13,i => `L${i*29} ${45+j*23+die(31)+Math.max(0,34-Math.abs(i-6)*8)}`);
        return path(`M-5 180 ${points} V180Z`,[far,mid,ink][j]) +
          line(`M-5 180 ${points}`,sky,.7,.5);
      });
    }
    function skyline() {
      return repeat(2,j => repeat(17,i => {
        const x = i*20-6+die(9), y = 41+die(48)+j*24, c = j ? mid : far;
        return box(x,y,24,130,c)+box(x+5,y-5,13,6,c)+box(x+10,y-15,1,17,c)+
          box(x,y,3,80,ink,.32)+repeat(8,k=>box(x+5+die(3)*5,y+6+k*6,3,2,die(2)?light:pop,.68));
      })) + box(0,121,320,59);
    }
    function water(sx) {
      return box(0,111,320,69,mid)+box(0,111,320,1,sky)+
        repeat(80,()=>box(die(329)-16,113+die(70),4+die(37),1+die(2),die(2)?ink:sky,.23))+
        repeat(22,i=>box(sx-18+die(22),113+i*3,5+die(28),1,light,.65));
    }
    const pine = (x,y,s,c = ink) => at(x,y,s,path('M-2 0V-9H-14L-6 -23H-11L-4 -35H-8L0 -57L8 -35H4L11 -23H6L14 -9H2V0Z',c));
    const forest = () => repeat(26,i=>pine(i*13,137,.25+random()*.58)) +
      path('M0 125Q80 150 166 133T320 120V180H0Z');
    const coast = () => path('M0 128L43 147L86 157L135 180H0ZM320 136L287 150L230 173L203 180H320Z') +
      pine(14,150,1.4)+pine(34,154,.79)+pine(300,155,1.15)+pine(278,161,.64);
    const house = (x,y,s) => at(x,y,s,box(-14,-18,28,19,mid)+
      path('M-20 -17L-8 -30H11L20 -17Z')+line('M-20 -17L-8 -30H11L20 -17',sky,2)+
      box(-10,-13,7,7,pop)+box(3,-13,6,13,ink)+box(-4,-36,4,8,ink));
    const pagoda = (x,y,s) => at(x,y,s,box(-1,-76,2,76) +
      repeat(3,i=>at(0,-i*19,1-i*.15, box(-16,-16,32,16)+box(-13,-11,26,7,pop)+
        box(-6,-12,2,11)+box(4,-12,2,11)+path('M-30 -20Q-20 -14 -6 -26H6Q20 -14 30 -20L25 -14H-25Z')+
        line('M-29 -20Q-20 -14 -6 -26H6Q20 -14 29 -20',light,.9))));
    const rails = () => path('M0 180L147 110H181L320 180Z',ink) +
      repeat(9,i=>box(0,111+i*i,320,1+i/3,mid,.55))+
      line('M30 180L159 110M280 180L170 110',sky,2);
    const car = (x,y,s) => at(x,y,s,path('M-49 -4L-53 -25L-42 -29L-31 -46L29 -46L45 -29L53 -25L49 -4Z',pop)+
      path('M-37 -30L-27 -43H26L37 -30Z M-51 -25H51L46 -5H-47Z')+
      box(-43,-11,13,13)+box(30,-11,13,13)+box(-46,-21,25,6,'#ff4646')+
      box(21,-21,25,6,'#ff4646')+box(-10,-16,20,5,light)+
      line('M-45 -19H-23M23 -19H45',light,2)+line('M-44 -7H44',mid,2));
    const fish = (x,y,s,c) => at(x,y,s,path('M18 0Q1 -13 -13 -2L-23 -9L-21 0L-23 9L-13 2Q1 13 18 0',c)+dot(10,-1,1.6,ink));
    const flight = path('M-5 -35L0 -46L5 -35L6 -9L49 12V18L5 6L3 29L17 40V44L0 40L-17 44V40L-3 29L-5 6L-49 18V12L-6 -9Z',light)+
      path('M0 -34L3 -21L0 9L-3 -21ZM6 -6L39 12L6 1Z',mid);
    const grid = repeat(14,i => line(`M${i*24} 0V180M0 ${i*24}H320`,sky,.5,.17));
    const badge = n===1 || n===2 || n===25;
    const sx = badge ? 106 : [89,144,211,174][n%4];
    let scene = sun(sx,61,28+n%16)+ridges();
    if (n===1) {
      scene += water(sx)+path('M0 0V180H320V0ZM29 115L74 33L108 10L169 11L243 27L271 88L302 151L219 138L148 161L53 146Z')+
        path('M0 0L99 0L68 21L58 65L51 38L0 103ZM307 0H202L231 34L243 70L255 44L320 115Z')+
        path('M0 165L82 152L143 163L180 142L199 133L278 133L320 159V180H0Z')+
        glow(206,104,55)+line('M196 89V81Q206 65 216 81V89',ink,3)+
        path('M186 91L199 82H213L226 91H222L218 123H224V131H188V123H194L190 91Z')+
        path('M196 93H216L213 121H199Z',pop)+path('M206 99Q220 118 206 120Q196 117 206 99',light)+
        repeat(18,()=>dot(152+die(101),44+die(92),1,pop));
    } else if(n===2 || n===33) {
      scene = sun(sx,62,32)+(n===2 ? skyline()+path('M66 111Q90 84 95 18Q100 84 126 111H112Q95 81 80 111ZM83 55H107V59H83ZM74 84H116V89H74Z') : ridges()+forest()+house(58,123,1.25));
      scene += rails()+line('M0 2L320 56M0 21L320 7M18 0V155M292 0V155',ink,2)+
        path('M69 96L171 46L240 55L245 145H168L69 110Z',ink)+path('M69 96L171 46H235L243 53H171Z',sky)+
        repeat(8,i=>path(`M${76+i*11} ${96-i*5}l8 -4v${9+3*i}l-8 1Z`,sky,.82))+
        path('M71 108L167 97V109L71 110ZM166 55H241L247 135H166Z',n===2?pop:'#e37240')+
        path('M171 62H237L240 104H171Z')+box(177,73,26,25,mid)+box(206,73,26,25,mid)+box(188,65,32,4,light)+
        box(170,115,71,15)+dot(181,122,4.5)+dot(230,122,4.5)+glow(181,122,18)+glow(230,122,18);
    } else if([3,4,7,18].includes(n)) {
      scene += water(sx)+birds(90,35)+pagoda(n===7?269:61,111,n===4?1.38:.9);
      if(n===3 || n===18) {
        scene += line('M55 131Q160 32 265 131',ink,14)+line('M55 115Q160 16 265 115',pop,4)+
          repeat(15,i=>box(54+i*15,114-99*(i/14)*(1-i/14)*2,2,18,ink))+
          line('M55 127Q160 28 265 127',sky,2);
      }
      if(n===18) scene+=path('M223 39H297L291 46H230ZM231 55H291V61H231ZM238 44H245L242 132H234ZM275 44H282L286 132H278Z','#b54130');
      if(n===7 || n===3) scene+=at(n===7?148:181,148,n===7?1.4:.72,
        path('M-36 -7H39L27 2H-23ZM0 -7V-66H2V-7Z')+path('M-4 -61L-31 -13H-4ZM6 -52L25 -14H6Z',light)+line('M-24 6H20',sky,2));
      if(n===4) scene+=pine(272,139,2)+pine(247,128,1.05);
      scene += coast();
    } else if(n===5 || n===34 || n===28) {
      scene += n===34?grid:water(sx);
      if(n===5) scene+=repeat(46,()=>dot(die(320),130+die(63),10+die(25),light,.55));
      if(n===28) scene+=repeat(3,i=>at(53+i*116,101+i*18,.55,flight,49));
      scene+=at(157,91,1.44,flight,49)+line('M69 175L123 124M62 162L119 111',light,1,.8);
      if(n===34) scene+=orbit(157,91,77,77)+orbit(157,91,68,68,sky);
    } else if([6,19,26,27,29].includes(n)){
      scene=sun(sx,60,35)+skyline();
      if(n===6 || n===19) scene+=path('M0 111H80L152 180H0ZM320 85H250L180 180H320Z')+
        repeat(2,i=>at(38+i*235,0,1,box(0,16,4,151)+box(-13,25,30,3)+box(-12,40,30,3)))+
        line('M0 22Q120 96 320 8M0 29Q112 99 320 14',ink,1.8)+
        repeat(8,i=>box(84+die(183),127+die(52),6+die(14),2,pop,.63));
      if(n===26 || n===29) scene+=water(sx)+repeat(3,i=>at(42+i*127,118,1-i*.1,
        path('M-8 0L-3 -80H4L8 0ZM-33 -64H76V-59H-33Z')+line('M-30 -65L0 -89L72 -63M53 -61V-20',ink,2)+box(39,-23,28,16)))+
        path('M32 132H248L219 154H54ZM54 127V98H96V127ZM100 127V111H199V127Z')+box(60,103,28,6,pop);
      if(n===27)scene+=orbit(160,93,50,pop,3)+orbit(160,93,46,sky)+line('M160 30V60M160 125V155M100 93H130M190 93H220',pop,3)+dot(160,93,4,pop);
    } else if(n>=9 && n<=16) {
      scene = sun(161,67,37)+([9,15].includes(n)?skyline():ridges());
      if(n===14 || n===16) scene+=forest();
      scene+=path('M0 180L138 102H182L320 180Z',mid)+
        path('M15 180L143 102H177L305 180Z')+
        line('M0 178L138 102M320 178L182 102',pop,3)+
        line('M55 180L146 102M265 180L174 102',sky,1.5)+
        repeat(6,i=>box(158,103+i*i*3,2+i,1+i*2,light));
      if(n===13) scene+=path('M0 180L139 99H167L282 180Z',light,.85)+
        line('M65 180Q175 154 140 133T152 102',mid,3)+repeat(43,()=>dot(die(320),die(180),1));
      else if(n===14 || n===16) scene+=at(160,133,1,
        orbit(-34,0,19,sky,4)+orbit(34,0,19,sky,4)+line('M-34 0L-15 -24L2 0H-34M2 0L25 -30L34 0M-19 -29L-15 -24H25L22 -38H34',pop,4)+
        line('M-29 -30H-12',light,4)+(n===14?path('M-33 -27H-3L8 -36H20V-16L8 -6H-6Z',pop):''));
      else scene+=car(157,151,1.05)+(n===15?box(142,94,27,9,light):'');
      if(n===9||n===10) scene+=repeat(45,()=>line(`M${die(330)} ${die(180)}l-9 16`,sky,.8,.6));
    }
    if([17,21,22,39].includes(n)){
      scene+=birds(95,30)+forest();
      if(n===17 || n===22) {
        scene += path('M0 155L81 126L190 121L320 161V180H0Z',mid)+
          repeat(6,i=>house(43+i*44,139+die(20),.8+random()*.65))+
          at(163,132,1,path('M-15 0L-10 -51H10L15 0Z',light)+box(-3,-12,7,12)+
            repeat(4,i=>at(0,-43,1,box(-5,-34,8,29,ink)+box(-3,-32,4,22,pop),i*90+30))+dot(0,-43,6,mid));
        if(n===22)scene+=repeat(64,()=>dot(die(320),die(175),1));
      }
      if(n===21)scene+=pagoda(153,136,1.4)+pagoda(202,135,.83)+glow(173,82,52);
      if(n===39)scene+=at(176,133,1,path('M-34 0L-46 -68L-16 -51L9 -54L35 -74L28 -23L38 -13L18 8L-3 22Z')+
        path('M-32 -36L-6 -17L24 -38L5 -8H-12Z',pop)+dot(-3,-5,5));
      scene+=coast();
    }
    if(n===23 || n===42 || n===8 || n>=35 && n<=38 || n===40){
      scene = box(0,0,320,180,ink,.76)+grid+glow(160,87,110)+
        repeat(66,()=>dot(die(320),die(180),.5+random(),light,.6));
      if(n===23) scene+=at(160,89,1,dot(0,0,52,pop)+dot(9,10,47,mid)+
        orbit(0,0,112,13,sky,5)+orbit(0,0,122,17,light)+path('M-50 1A50 50 0 0 1 50 1',pop)+
        path('M-45 0Q-16 -50 38 -31L50 0Z',mid)+dot(-103,-29,11),-18);
      if(n===8)scene+=at(161,66,1,path('M-76 0A76 76 0 0 0 76 0Z','#4ae099')+
        path('M-68 0A68 68 0 0 0 68 0Z',light)+path('M-61 0A61 61 0 0 0 61 0Z','#fa515d')+
        repeat(7,i=>at(0,0,1,path('M-3 37Q0 22 3 37Q0 45 -3 37'),i*24-72)),-14);
      if(n===35)scene+=repeat(35,i=>line(`M0 ${125-i*2} C89 ${-81+i*6} 210 ${259-i*6} 320 ${36+i*3}`,i%3?pop:sky,1.4));
      if(n===36)scene+=orbit(160,92,68,pop)+
        line('M140 151L99 91Q97 76 110 83L133 105L121 49Q123 35 135 46L145 80L142 30Q149 18 156 31L160 78L167 38Q175 27 180 39L176 82L190 56Q198 49 201 60L190 122L174 151Z',pop,3)+
        repeat(5,i=>dot(120+i*17,89+die(24),3));
      if(n===37)scene+=repeat(2,i=>at(111+i*99,92,1,box(-37,-37,74,74)+box(-31,-31,62,62,i?pop:sky)+
        box(-25,-25,50,50)+repeat(6,k=>box(k*10-26,-46,3,9,sky)+box(k*10-26,37,3,9,sky))+
        dot(-10,-1,5,pop)+dot(10,-1,5,pop)+box(-8,13,16,3,light)));
      if(n===38) scene+=at(191,97,1,box(-23,-38,46,95,mid)+box(-22,-35,42,79,pop)+box(-12,-46,24,11,light)+
        box(-6,-54,12,8)+path('M-8 -53L-134 -77L-107 -5Z',pop,.75)+orbit(0,5,15,15,ink,4),-20);
      if(n===40) scene+=repeat(19,i=>{
        const row=Math.floor(i/5);
        return at(81+i%5*36+row%2*18,41+31*row,1,path('M0 -18L16 -9V9L0 18L-16 9V-9Z',i%3?sky:top)+dot(-6,-5,3,light));
      });
      if(n===42) scene+=repeat(12,i=>{
        const y=95+die(4)*13;
        return box(0+i*27,y,28,93,mid)+box(i*27,y,28,10,sky)+box(i*27+5,y+20,8,8,ink);
      })+box(157,58,11,63)+box(128,34,70,38,far)+box(138,23,50,31,sky)+box(146,10,33,21,sky);
    }
    if([24,32,41].includes(n)){
      scene = box(0,0,320,180,paint('sky'))+box(0,0,320,180,ink,.48)+
        repeat(7,i=>path(`M${i*61} 0h23l-88 148h-44Z`,sky,.12))+
        repeat(18,()=>{const x=die(320);return line(`M${x} 182q-18 -23 1 -${30+die(38)}`,ink,4)})+
        repeat(28,()=>orbit(die(320),die(162),1+die(3),2,sky,.65));
      if(n===32)scene+=at(142,94,1,box(-10,-31,20,21)+box(-4,-43,7,20)+
        path('M-40 -21H25A23 23 0 0 1 25 25H-40Q-65 6 -40 -21Z',pop)+
        dot(21,0,17,ink)+dot(21,0,12,mid)+dot(24,-4,5)+box(-58,-11,10,23)+path('M46 1L187 -25V70Z',light,.32));
      else scene+=repeat(n===41?13:11,i=>fish(42+i*20,n===41?75+Math.cos(i*.54)*37:28+die(101),i%3?1:1.55,i%2?pop:light));
    }
    if(n===30 || n===31) {
      scene+=water(sx)+birds(137,43)+coast();
      if(n===31)scene+=repeat(4,i=>orbit(82+i*49,155-i*10,23-i*3,4,light,2))+
        line('M82 151Q100 66 131 142Q151 82 180 132Q201 106 229 122',sky,2)+dot(225,117,5,ink);
      else scene+=path('M53 129L63 60H83L93 129ZM54 58L73 40L92 58Z',light)+box(58,78,30,16,top)+
        box(0,157,320,23)+at(189,141,1,path('M-33 25Q-43 -2 -21 -19L-33 -34L-30 -66L-13 -52H11L29 -67L33 -34L21 -19Q41 4 29 25Z')+
          line('M19 21Q85 21 65 -23',ink,11));
    }
    if(n===20 || n===25)scene+=at(170,95,1,
      path('M-81 85L-59 29L-24 18L-34 -12L-27 -41L0 -57L27 -41L34 -12L24 18L59 29L81 85Z')+
      path('M-61 31L-32 45L-22 84H-76ZM61 31L32 45L22 84H76Z',mid)+
      path('M-25 -24L0 -18L25 -24L18 -11L0 -7L-18 -11Z',pop)+
      (n===20?path('M-15 -45L-60 -69L-43 -34L-21 -18ZM15 -45L60 -69L43 -34L21 -18Z'):orbit(0,47,18,18,pop,3)+dot(0,47,9,light)));
    const cover = document.createElement('div');
    cover.setAttribute('aria-hidden','true');
    cover.style.cssText = 'width:100%;height:100%;overflow:hidden';
    cover.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" style="display:block;width:100%;height:100%" viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice">${background}${scene}${box(0,0,320,180,paint('scan'))}</svg>`;
    return cover;
  };
})();

