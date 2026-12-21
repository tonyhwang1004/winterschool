/* 김엄마는 지금 — 8층 독서실을 그림으로 보여 주는 칸 (2026-12-21)
   학생 사진을 쓰지 않습니다. 실제 출입 기록과도 연결하지 않은 그림입니다.
   바뀌는 것: 한국 시각에 따라 장면·창밖 하늘·스탠드·앉은 캐릭터 수(대략)·전자시계.
   운영시간(08:00~01:00) 밖에는 불 꺼진 빈 자습실을 보여 줍니다. */
(function(){
  'use strict';
  var root=document.getElementById('kimmom-now');
  if(!root) return;
  var svg=root.querySelector('.kn-svg');
  if(!svg) return;
  const VP={x:640,y:350}, FLOOR=430, CEIL=-400, WALL_Z=4.4;
  const f=z=>1/(1+z);
  const P=(X,Y,z)=>[+(VP.x+X*f(z)).toFixed(1), +(VP.y+Y*f(z)).toFixed(1)];
  const poly=(pts,attr)=>'<polygon points="'+pts.map(p=>p.join(',')).join(' ')+'" '+attr+'/>';
  const line=(a,b,attr)=>'<line x1="'+a[0]+'" y1="'+a[1]+'" x2="'+b[0]+'" y2="'+b[1]+'" '+attr+'/>';
  function rng(seed){let a=seed>>>0;return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}

  const LAYOUT={
    cubicle:[{id:'LO',s:-1,Xa:730,Xb:1100,Xc:915},{id:'RO',s:1,Xa:730,Xb:1100,Xc:915},{id:'LI',s:-1,Xa:150,Xb:570,Xc:360},{id:'RI',s:1,Xa:150,Xb:570,Xc:360}],
    open:   [{id:'LO',s:-1,Xa:505,Xb:805,Xc:655},{id:'RO',s:1,Xa:505,Xb:805,Xc:655},{id:'LI',s:-1,Xa:165,Xb:465,Xc:315},{id:'RI',s:1,Xa:165,Xb:465,Xc:315}]
  };
  const ROWS=7, rowZ=i=>0.3+i*0.5;
  const HOOD=['#2f3a5c','#e9e3d6','#8c97ad','#a9b8a2','#c9a9a0','#b9a47a','#6e7f8c','#f2efe8','#4a4458','#7b8f86'];
  const HAIR=['#1f1b1a','#2a2220','#3a2a22','#15161a','#2b1d18'];
  const allSeats=[];['LO','RO','LI','RI'].forEach(id=>{for(let i=0;i<ROWS;i++)allSeats.push(id+'-'+i)});

  function pick(n,seed,must){
    const r=rng(seed), a=allSeats.slice();
    for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
    let out=a.slice(0,n);
    if(must&&!out.includes(must)){out[0]=must}
    return new Set(out);
  }

  function defs(T){
    return '<defs>'
    +'<linearGradient id="kn-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+T.sky[0]+'"/><stop offset="1" stop-color="'+T.sky[1]+'"/></linearGradient>'
    +'<linearGradient id="kn-refl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+T.sky[1]+'" stop-opacity=".55"/><stop offset="1" stop-color="'+T.sky[1]+'" stop-opacity="0"/></linearGradient>'
    +'<linearGradient id="kn-ceilG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ddd6c6"/><stop offset="1" stop-color="#f8f5ee"/></linearGradient>'
    +'<linearGradient id="kn-floorG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4f1ea"/><stop offset="1" stop-color="#d6d0c3"/></linearGradient>'
    +'<linearGradient id="kn-aisle" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff" stop-opacity=".95"/><stop offset="1" stop-color="#ffffff" stop-opacity=".12"/></linearGradient>'
    +'<linearGradient id="kn-partG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f8f2e4"/><stop offset="1" stop-color="#ddd1b8"/></linearGradient>'
    +'<linearGradient id="kn-wingG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e8dec9"/><stop offset="1" stop-color="#c9bc9f"/></linearGradient>'
    +'<linearGradient id="kn-deskG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3efe6"/><stop offset="1" stop-color="#d3ccbd"/></linearGradient>'
    +'<linearGradient id="kn-chairG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#343a4b"/><stop offset="1" stop-color="#1d212c"/></linearGradient>'
    +'<linearGradient id="kn-wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#84593a"/><stop offset="1" stop-color="#5a3a25"/></linearGradient>'
    +'<linearGradient id="kn-oak" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfa671"/><stop offset="1" stop-color="#e3c391"/></linearGradient>'
    +'<linearGradient id="kn-lceil" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2f2b29"/><stop offset="1" stop-color="#4b4540"/></linearGradient>'
    +'<linearGradient id="kn-under" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3f352e"/><stop offset="1" stop-color="#231e1b"/></linearGradient>'
    +'<linearGradient id="kn-haze" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffaf0" stop-opacity=".7"/><stop offset="1" stop-color="#fffaf0" stop-opacity="0"/></linearGradient>'
    +'<radialGradient id="kn-lampG"><stop offset="0" stop-color="#ffe1a0" stop-opacity=".85"/><stop offset="1" stop-color="#ffe1a0" stop-opacity="0"/></radialGradient>'
    +'<radialGradient id="kn-vg" cx=".5" cy=".46" r=".78"><stop offset=".5" stop-color="#0e1224" stop-opacity="0"/><stop offset="1" stop-color="#0e1224" stop-opacity=".46"/></radialGradient>'
    +'<filter id="kn-b3" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="3"/></filter>'
    +'<filter id="kn-b6" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="6"/></filter>'
    +'<filter id="kn-b14" x="-40%" y="-80%" width="180%" height="260%"><feGaussianBlur stdDeviation="14"/></filter>'
    +'</defs>';
  }

  function skyline(id,x0,y0,w,h,T,seed,u){
    let s='<clipPath id="'+id+'"><rect x="'+x0+'" y="'+y0+'" width="'+w+'" height="'+h+'"/></clipPath><g clip-path="url(#'+id+')">';
    s+='<rect x="'+x0+'" y="'+y0+'" width="'+w+'" height="'+h+'" fill="url(#kn-sky)"/>';
    if(T.orb){const cx=x0+w*T.orb[0], cy=y0+h*T.orb[1];
      s+='<circle cx="'+cx+'" cy="'+cy+'" r="'+(60*u)+'" fill="'+T.orb[2]+'" opacity=".45" filter="url(#kn-b14)"/><circle cx="'+cx+'" cy="'+cy+'" r="'+(15*u)+'" fill="'+T.orb[2]+'"/>';}
    const r=rng(seed), y1=y0+h;
    for(let x=x0-10;x<x0+w+10;){const bw=u*(34+r()*46), bh=h*(.42+r()*.46);
      s+='<rect x="'+x.toFixed(0)+'" y="'+(y1-bh).toFixed(0)+'" width="'+bw.toFixed(0)+'" height="'+bh.toFixed(0)+'" fill="'+T.bld+'" opacity=".42"/>';x+=bw+u*(6+r()*24)}
    for(let x=x0-10;x<x0+w+10;){
      const bw=u*(46+r()*70), bh=h*(.2+r()*.48), top=y1-bh;
      s+='<rect x="'+x.toFixed(0)+'" y="'+top.toFixed(0)+'" width="'+bw.toFixed(0)+'" height="'+bh.toFixed(0)+'" fill="'+T.bld+'"/>';
      for(let wy=top+7*u;wy<y1-6*u;wy+=11*u){for(let wx=x+6*u;wx<x+bw-8*u;wx+=10*u){
        const on=r()<T.lit;
        s+='<rect x="'+wx.toFixed(1)+'" y="'+wy.toFixed(1)+'" width="'+(5*u).toFixed(1)+'" height="'+(6*u).toFixed(1)+'" fill="'+T.win+'" opacity="'+(T.lit?(on?1:.1):.5)+'"/>';
      }}
      x+=bw+u*(4+r()*16);
    }
    if(T.snow){const q=rng(5);for(let i=0;i<Math.round(w/14);i++){
      s+='<circle class="kn-flake" cx="'+(x0+q()*w).toFixed(0)+'" cy="'+(y0+q()*20).toFixed(0)+'" r="'+((1.3+q()*2)*Math.sqrt(u)).toFixed(1)+'" fill="#fff" style="--d:'+(h+40)+'px;animation-duration:'+(4+q()*6).toFixed(1)+'s;animation-delay:-'+(q()*10).toFixed(1)+'s"/>';
    }}
    return s+'</g>';
  }

  /* ---------- 자습실(원근) ---------- */
  function hallShell(T){
    const y0=P(0,CEIL,WALL_Z)[1], y1=P(0,FLOOR,WALL_Z)[1];
    let s=skyline('kn-hw',0,y0,1280,y1-y0,T,77,1);
    const bay=160;
    for(let x=0;x<=1280;x+=bay){
      s+='<rect x="'+(x-8)+'" y="'+y0+'" width="16" height="'+(y1-y0)+'" fill="#f6f2ea"/>';
      s+='<line x1="'+(x+bay/2)+'" y1="'+(y0+16)+'" x2="'+(x+bay/2)+'" y2="'+y1+'" stroke="#aab2bc" stroke-width="2.5"/>';
      s+='<rect x="'+(x+8)+'" y="'+(y0+16)+'" width="'+(bay-16)+'" height="20" fill="#f7f4ec" opacity=".94"/>';
    }
    s+='<line x1="0" y1="'+(y0+84)+'" x2="1280" y2="'+(y0+84)+'" stroke="#aab2bc" stroke-width="2.5"/>';
    s+='<rect x="0" y="'+y0+'" width="1280" height="16" fill="#f6f2ea"/>';
    s+='<rect x="0" y="'+(y1-9)+'" width="1280" height="9" fill="#e6dfd0"/>';
    // 천장
    s+='<rect x="0" y="0" width="1280" height="'+y0+'" fill="url(#kn-ceilG)"/>';
    [0.25,0.6,1,1.5,2.2,3.2].forEach(z=>{const y=P(0,CEIL+18,z)[1];s+='<line x1="0" y1="'+y+'" x2="1280" y2="'+y+'" stroke="#d8d1c0" stroke-width="'+(14*f(z)).toFixed(1)+'" opacity=".8"/>'});
    [-1500,-900,-330,330,900,1500].forEach(X=>{const Y=CEIL+70;
      s+=poly([P(X-46,Y,-0.3),P(X+46,Y,-0.3),P(X+46,Y,4.1),P(X-46,Y,4.1)],'fill="#fff3c4" opacity=".75" filter="url(#kn-b6)"');
      s+=poly([P(X-10,Y,-0.3),P(X+10,Y,-0.3),P(X+10,Y,4.1),P(X-10,Y,4.1)],'fill="#ffffff"');
    });
    // 바닥
    s+='<rect x="0" y="'+y1+'" width="1280" height="'+(760-y1)+'" fill="url(#kn-floorG)"/>';
    s+='<rect x="0" y="'+y1+'" width="1280" height="190" fill="url(#kn-refl)"/>';
    s+=poly([P(-150,FLOOR,-0.4),P(150,FLOOR,-0.4),P(150,FLOOR,WALL_Z),P(-150,FLOOR,WALL_Z)],'fill="url(#kn-aisle)"');
    for(let z=0;z<4.4;z+=0.5){const y=P(0,FLOOR,z)[1];s+='<line x1="0" y1="'+y+'" x2="1280" y2="'+y+'" stroke="#cfc9bc" stroke-width="1" opacity=".7"/>'}
    [-150,0,150].forEach(X=>{s+=line(P(X,FLOOR,-0.4),P(X,FLOOR,WALL_Z),'stroke="#cfc9bc" stroke-width="1" opacity=".7"')});
    // 전자시계
    const x=548,y=y0+16,w=184,h=62;
    s+='<line x1="'+(x+30)+'" y1="'+(y-30)+'" x2="'+(x+30)+'" y2="'+y+'" stroke="#8d93a3" stroke-width="2"/><line x1="'+(x+w-30)+'" y1="'+(y-30)+'" x2="'+(x+w-30)+'" y2="'+y+'" stroke="#8d93a3" stroke-width="2"/>'
      +'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="3" fill="#162248" stroke="#0c1430" stroke-width="2"/>'
      +'<text x="'+(x+w/2)+'" y="'+(y+25)+'" text-anchor="middle" font-family="IBM Plex Sans KR,sans-serif" font-weight="600" font-size="19" fill="#ffffff">'+state.board+'</text>'
      +'<text id="kn-tick" x="'+(x+w/2)+'" y="'+(y+52)+'" text-anchor="middle" font-family="IBM Plex Sans KR,sans-serif" font-weight="600" font-size="23" letter-spacing="3" fill="#dfe8ff"></text>';
    // 통로 끝 화분
    s+=plant(VP.x-112*f(4.0),P(0,FLOOR,4.0)[1],0.17)+plant(VP.x+112*f(4.0),P(0,FLOOR,4.0)[1],0.17);
    return s;
  }
  function plant(x,y,k){
    const leaf=(a,l,c)=>'<ellipse cx="0" cy="'+(-l/2-70)+'" rx="'+(l*0.2)+'" ry="'+(l/2)+'" fill="'+c+'" transform="rotate('+a+' 0 -70)"/>';
    return '<g transform="translate('+x.toFixed(1)+','+y.toFixed(1)+') scale('+k+')">'
      +leaf(-48,170,'#3f6a4d')+leaf(42,180,'#3f6a4d')+leaf(-22,230,'#4f7d5c')+leaf(20,240,'#5a8a66')+leaf(0,270,'#467256')+leaf(-66,120,'#5a8a66')+leaf(64,130,'#4f7d5c')
      +'<path d="M-44 -76L44 -76L34 0L-34 0Z" fill="#f4f1ea" stroke="#d8d2c4" stroke-width="3"/></g>';
  }
  function foregroundLeaves(){
    const L=(cx,cy,rx,ry,a,c)=>'<ellipse cx="'+cx+'" cy="'+cy+'" rx="'+rx+'" ry="'+ry+'" fill="'+c+'" transform="rotate('+a+' '+cx+' '+cy+')"/>';
    return '<g filter="url(#kn-b3)" opacity=".96">'+L(1236,650,34,128,24,'#2c5540')+L(1282,600,36,140,8,'#3a6a4e')+L(1190,716,30,112,50,'#3a6a4e')+L(1268,724,32,120,-20,'#24483a')+L(1146,768,26,96,68,'#2c5540')+'</g>';
  }
  function shelf(s,a0,b0,T){
    const a=a0*s,b=b0*s,z0=-0.25,z1=4.1;
    let o=poly([P(a,T,z0),P(a,T,z1),P(a,FLOOR,z1),P(a,FLOOR,z0)],'fill="url(#kn-deskG)"');
    for(let z=0;z<z1;z+=0.25){o+=line(P(a,T+34,z),P(a,FLOOR,z),'stroke="#c9c1ae" stroke-width="'+(3*f(z)).toFixed(1)+'"')}
    o+=line(P(a,T+34,z0),P(a,T+34,z1),'stroke="#c9c1ae" stroke-width="1.5"');
    o+=line(P(a,T+180,z0),P(a,T+180,z1),'stroke="#c9c1ae" stroke-width="1.5"');
    o+=poly([P(a,T,z0),P(a,T,z1),P(b,T,z1),P(b,T,z0)],'fill="#fefdf9" stroke="#e2dccd"');
    return o;
  }
  function partition(b,i){
    const z=rowZ(i),s=b.s,T=140,sw=(2.2*f(z)).toFixed(1);
    let o=poly([P(b.Xa*s-20*s,FLOOR,z-0.5),P(b.Xb*s,FLOOR,z-0.5),P(b.Xb*s,FLOOR,z),P(b.Xa*s,FLOOR,z)],'fill="#5b5446" opacity=".10"');
    o+=poly([P(b.Xa*s,T,z),P(b.Xb*s,T,z),P(b.Xb*s,FLOOR,z),P(b.Xa*s,FLOOR,z)],'fill="url(#kn-partG)" stroke="#c6bba1" stroke-width="'+sw+'" stroke-linejoin="round"');
    o+=poly([P(b.Xa*s,T,z-0.34),P(b.Xa*s,T,z),P(b.Xa*s,FLOOR,z),P(b.Xa*s,FLOOR,z-0.34)],'fill="url(#kn-wingG)" stroke="#c6bba1" stroke-width="'+sw+'" stroke-linejoin="round"');
    o+=line(P(b.Xa*s,T,z),P(b.Xb*s,T,z),'stroke="#ffffff" stroke-width="'+(4*f(z)).toFixed(1)+'" opacity=".8"');
    o+=poly([P(b.Xa*s,T,z-0.34),P(b.Xb*s,T,z),P(b.Xb*s,FLOOR,z),P(b.Xa*s,FLOOR,z-0.34)],'fill="#f4f1ea" opacity="'+(i*0.07).toFixed(2)+'"');
    return o;
  }
  function desk(b,i){
    const z=rowZ(i),zN=z-0.02,zF=z+0.2,s=b.s,T=222,sw=(2*f(z)).toFixed(1);
    let o=poly([P(b.Xa*s,FLOOR,zN-0.45),P(b.Xb*s,FLOOR,zN-0.45),P(b.Xb*s,FLOOR,zF),P(b.Xa*s,FLOOR,zF)],'fill="#5b5446" opacity=".09"');
    o+=poly([P(b.Xa*s,T,zN),P(b.Xa*s,T,zF),P(b.Xa*s,FLOOR,zF),P(b.Xa*s,FLOOR,zN)],'fill="#d8d1c2" stroke="#c4bca9" stroke-width="'+sw+'"');
    o+=poly([P(b.Xa*s,T,zN),P(b.Xb*s,T,zN),P(b.Xb*s,FLOOR,zN),P(b.Xa*s,FLOOR,zN)],'fill="url(#kn-deskG)" stroke="#c4bca9" stroke-width="'+sw+'" stroke-linejoin="round"');
    o+=poly([P(b.Xa*s,T,zN),P(b.Xb*s,T,zN),P(b.Xb*s,T,zF),P(b.Xa*s,T,zF)],'fill="#ffffff" stroke="#d9d3c5" stroke-width="'+sw+'" stroke-linejoin="round"');
    // 스탠드
    const lx=(b.Xc+112)*s, zl=z+0.1, w=(5*f(zl)).toFixed(1);
    o+=line(P(lx,T,zl),P(lx,T-78,zl),'stroke="#b9bdc6" stroke-width="'+w+'" stroke-linecap="round"')+line(P(lx,T-78,zl),P(lx-58*s,T-96,zl),'stroke="#b9bdc6" stroke-width="'+w+'" stroke-linecap="round"');
    o+=poly([P(b.Xa*s,T,zN),P(b.Xb*s,T,zN),P(b.Xb*s,FLOOR,zN),P(b.Xa*s,FLOOR,zN)],'fill="#f4f1ea" opacity="'+(i*0.06).toFixed(2)+'"');
    return o;
  }
  function lampGlow(b,i,Y){
    const z=rowZ(i),k=f(z),c=P(b.Xc*b.s,Y,z);
    return '<ellipse cx="'+c[0]+'" cy="'+c[1]+'" rx="'+(190*k).toFixed(1)+'" ry="'+(120*k).toFixed(1)+'" fill="url(#kn-lampG)"/>';
  }
  function chair(){
    return '<ellipse cx="0" cy="420" rx="70" ry="12" fill="#1c1f28" opacity=".28"/>'
      +'<rect x="-7" y="330" width="14" height="82" fill="#3a3f4d"/>'
      +'<rect x="-66" y="318" width="132" height="22" rx="10" fill="#262a36"/>'
      +'<rect x="-56" y="178" width="112" height="150" rx="18" fill="url(#kn-chairG)"/>'
      +'<rect x="-44" y="192" width="88" height="96" rx="10" fill="#444a5b"/>'
      +'<path d="M-44 216H44M-44 240H44M-44 264H44" stroke="#2b2f3a" stroke-width="3"/>';
  }
  function person(r){
    const hood=HOOD[Math.floor(r()*HOOD.length)], hair=HAIR[Math.floor(r()*HAIR.length)];
    const style=Math.floor(r()*6), lean=(r()*10-5).toFixed(1);
    let head='<rect x="-13" y="112" width="26" height="36" rx="8" fill="#e8c4a2"/>';
    if(style===4){
      head+='<ellipse cx="0" cy="84" rx="54" ry="56" fill="'+hood+'"/><path d="M-30 50Q0 30 30 50" stroke="rgba(0,0,0,.12)" stroke-width="5" fill="none"/>';
    }else{
      head+='<ellipse cx="-46" cy="92" rx="8" ry="11" fill="#e8c4a2"/><ellipse cx="46" cy="92" rx="8" ry="11" fill="#e8c4a2"/>';
      head+='<ellipse cx="0" cy="82" rx="47" ry="50" fill="'+hair+'"/>';
      head+='<path d="M-24 46Q-4 34 18 44" stroke="rgba(255,255,255,.2)" stroke-width="6" stroke-linecap="round" fill="none"/>';
      if(style===1) head+='<path d="M-16 104Q0 96 16 104L10 186Q0 198 -10 186Z" fill="'+hair+'"/><rect x="-13" y="104" width="26" height="9" rx="4" fill="#b08d4f"/>';
      if(style===2) head+='<circle cx="0" cy="30" r="21" fill="'+hair+'"/>';
      if(style===3) head+='<path d="M-52 96Q-56 20 0 20Q56 20 52 96" stroke="#e9e4d8" stroke-width="9" fill="none" stroke-linecap="round"/><rect x="-62" y="80" width="20" height="34" rx="9" fill="#e9e4d8"/><rect x="42" y="80" width="20" height="34" rx="9" fill="#e9e4d8"/>';
      if(style===5) head+='<path d="M-47 86Q-50 132 -34 140L34 140Q50 132 47 86Z" fill="'+hair+'"/>';
    }
    const d=(5+r()*5).toFixed(1), dl=(r()*7).toFixed(1);
    return '<path d="M-78 330L-82 196Q-78 146 -34 138L34 138Q78 146 82 196L78 330Z" fill="'+hood+'"/>'
      +'<path d="M-82 196Q-78 146 -34 138L34 138Q78 146 82 196" stroke="rgba(255,255,255,.28)" stroke-width="4" fill="none"/>'
      +'<path d="M-78 330L-80 250Q0 276 80 250L78 330Z" fill="rgba(10,14,30,.14)"/>'
      +'<g class="kn-nod" style="animation-duration:'+d+'s;animation-delay:-'+dl+'s" transform="translate('+lean+',0)">'+head+'</g>';
  }
  function seatSVG(b,i,occupied,r,cls,hl){
    const z=rowZ(i)-0.17, k=f(z), x=VP.x+b.Xc*b.s*k;
    let o='<g transform="translate('+x.toFixed(1)+','+VP.y+') scale('+k.toFixed(3)+')"'+(cls?' class="'+cls+'"':'')+'>';
    if(hl) o+='<ellipse cx="0" cy="210" rx="130" ry="215" fill="#f1d596" opacity=".5"/>';
    if(occupied) o+=person(r);
    o+=chair()+'</g>';
    return o;
  }
  function hall(T,kind,parent){
    const blocks=LAYOUT[kind];
    const seedBase=state.seed+(kind==='open'?500:0);
    const occ=pick(state.show,seedBase*7+3,null);
    const look=rng(seedBase*13+1);
    let s=hallShell(T);
    const drawRows=ids=>{
      for(let i=ROWS-1;i>=0;i--){
        ids.forEach(id=>{const b=blocks.find(x=>x.id===id), key=id+'-'+i, on=occ.has(key);
          s+=(kind==='cubicle'?partition(b,i):desk(b,i));
          if(on&&T.lamp) s+=lampGlow(b,i,kind==='cubicle'?250:215);
          s+=seatSVG(b,i,on,look,'',false);
        });
      }
    };
    if(kind==='cubicle'){drawRows(['LO','RO']);s+=shelf(-1,590,700,120)+shelf(1,590,700,120);drawRows(['LI','RI']);}
    else{s+=shelf(-1,860,980,150)+shelf(1,860,980,150);drawRows(['LO','RO','LI','RI']);}
    s+=foregroundLeaves();
    return s;
  }

  /* ---------- 라운지 창가(정면) ---------- */
  function lounge(T){
    const wx=190,wy=250,ww=1090,wh=298;
    let s='<rect x="0" y="0" width="1280" height="760" fill="#ece6d9"/>';
    s+=skyline('kn-lw',wx,wy,ww,wh,T,31,1.7);
    s+='<line x1="'+wx+'" y1="506" x2="1280" y2="506" stroke="#ffffff" stroke-width="3" opacity=".55"/>';
    for(let x=wx+90;x<1280;x+=182){s+='<line x1="'+x+'" y1="506" x2="'+x+'" y2="548" stroke="#ffffff" stroke-width="2" opacity=".45"/>'}
    for(let x=wx;x<=1280;x+=182){s+='<rect x="'+(x-4)+'" y="'+wy+'" width="8" height="'+wh+'" fill="#8f98a3"/>'}
    s+='<rect x="'+wx+'" y="334" width="'+ww+'" height="7" fill="#8f98a3"/>';
    [1,2,5].forEach(k=>{s+='<rect x="'+(wx+182*k+12)+'" y="350" width="158" height="112" fill="none" stroke="#c3cbd4" stroke-width="6"/>'});
    s+='<rect x="'+(wx+4)+'" y="'+wy+'" width="174" height="150" fill="#f4f0e7" opacity=".95"/><line x1="'+(wx+4)+'" y1="400" x2="'+(wx+178)+'" y2="400" stroke="#d9d3c5" stroke-width="3"/>';
    s+='<rect x="'+wx+'" y="'+wy+'" width="'+ww+'" height="110" fill="url(#kn-haze)"/>';
    // 왼쪽 나무 벽과 문
    s+='<rect x="96" y="250" width="94" height="410" fill="url(#kn-wood)"/>';
    for(let x=112;x<190;x+=19){s+='<line x1="'+x+'" y1="250" x2="'+x+'" y2="660" stroke="#4d3120" stroke-width="1.5" opacity=".55"/>'}
    s+='<rect x="0" y="250" width="96" height="410" fill="#1f1c1b"/><rect x="10" y="300" width="76" height="350" fill="url(#kn-sky)" opacity=".6"/><rect x="74" y="470" width="5" height="46" rx="2" fill="#c9ccd2"/>';
    // 천장과 간접등
    s+='<rect x="0" y="0" width="1280" height="152" fill="url(#kn-lceil)"/>';
    s+='<rect x="0" y="132" width="1280" height="100" fill="#fff4d2" opacity=".9" filter="url(#kn-b14)"/>';
    s+='<rect x="0" y="152" width="1280" height="60" fill="#fffdf6"/>';
    s+='<rect x="0" y="212" width="1280" height="38" fill="#e4ddcf"/><rect x="0" y="246" width="1280" height="4" fill="#bdb5a4"/>';
    // 창가 긴 책상
    s+='<rect x="0" y="570" width="1280" height="100" fill="url(#kn-under)"/>';
    s+='<polygon points="150,548 1280,548 1280,576 138,576" fill="url(#kn-wood)"/><rect x="150" y="548" width="1130" height="3" fill="#ffffff" opacity=".28"/>';
    s+='<rect x="138" y="576" width="1142" height="10" fill="#1b1614" opacity=".45"/>';
    // 창가 의자와 사람
    const r=rng(state.seed+9);
    const idx=[0,1,2,3,4,5,6,7,8];for(let i=8;i>0;i--){const j=Math.floor(r()*(i+1));[idx[i],idx[j]]=[idx[j],idx[i]]}
    const on=new Set(idx.slice(0,state.lounge));
    for(let k=0;k<9;k++){
      const x=262+k*120;
      s+='<line x1="'+(x-34)+'" y1="604" x2="'+(x-40)+'" y2="672" stroke="#5a3d2a" stroke-width="6"/><line x1="'+(x+34)+'" y1="604" x2="'+(x+40)+'" y2="672" stroke="#5a3d2a" stroke-width="6"/>';
      s+='<rect x="'+(x-44)+'" y="598" width="88" height="15" rx="7" fill="#7f838b"/>';
      if(on.has(k)){
        if(T.lamp) s+='<ellipse cx="'+x+'" cy="556" rx="92" ry="26" fill="url(#kn-lampG)"/>';
        s+='<g transform="translate('+x+',474) scale(.6)">'+person(r)+'</g>';
        s+='<rect x="'+(x+54)+'" y="528" width="15" height="20" rx="3" fill="#f4f1ea"/>';
      }
      s+='<rect x="'+(x-47)+'" y="566" width="94" height="33" rx="14" fill="url(#kn-wood)" stroke="#4d3120" stroke-width="1.5"/>';
    }
    s+=plant(1226,668,0.82);
    // 앞쪽 큰 테이블과 의자 등받이
    for(let k=0;k<6;k++){const x=118+k*212;s+='<rect x="'+(x-72)+'" y="622" width="144" height="70" rx="30" fill="#c69a63" stroke="#a67c48" stroke-width="2"/><rect x="'+(x-56)+'" y="630" width="112" height="8" rx="4" fill="#ffffff" opacity=".22"/>'}
    s+='<polygon points="0,664 1280,664 1280,760 0,760" fill="url(#kn-oak)"/><rect x="0" y="664" width="1280" height="3" fill="#ffffff" opacity=".45"/>';
    s+='<rect x="0" y="716" width="1280" height="3" fill="#8f6b3e" opacity=".7"/>';
    [300,330,880,910].forEach(x=>{s+='<rect x="'+x+'" y="709" width="22" height="13" rx="2" fill="#2b2622"/>'});
    s+='<polygon points="420,664 640,664 520,760 300,760" fill="#ffffff" opacity=".12"/><polygon points="700,664 760,664 640,760 580,760" fill="#ffffff" opacity=".08"/>';
    return s;
  }


  /* ---------- 실제 시각에 맞추기 ---------- */
  const SCENES={cubicle:'8층 칸막이 자습실', open:'8층 오픈 책상 자습실', lounge:'8층 라운지 창가'};
  const ORDER=['cubicle','open','lounge'];
  const SKY={
    am:    {sky:['#bcdcf2','#f7eedd'], bld:'#b4c2d0', win:'#e6edf3', lit:0,   orb:[.74,.30,'#fff4cf'], lamp:false, tint:'rgba(255,238,200,.10)'},
    pm:    {sky:['#7fb9e6','#dcebf5'], bld:'#a3b5c7', win:'#d3e0ea', lit:0,   orb:null,                lamp:false, tint:'rgba(255,255,255,0)'},
    eve:   {sky:['#46538f','#f3a880'], bld:'#57526f', win:'#ffd98f', lit:.5,  orb:[.28,.86,'#ffd2a0'], lamp:true,  tint:'rgba(255,168,100,.15)'},
    night: {sky:['#0a1022','#222b52'], bld:'#141a36', win:'#ffd977', lit:.62, orb:[.84,.20,'#f3f0dc'], lamp:true,  tint:'rgba(104,114,180,.16)'},
    closed:{sky:['#070b18','#161d3c'], bld:'#0f1530', win:'#ffd977', lit:.28, orb:[.84,.20,'#e9e6d2'], lamp:false, tint:'rgba(44,52,104,.66)'}
  };
  const SUNSET=[17.6,18.1,18.6,19.1,19.5,19.9,19.8,19.3,18.6,17.9,17.3,17.2];   // 인천, 달마다 대략
  const SHOW={8:6,9:16,10:19,11:19,12:11,13:20,14:22,15:22,16:22,17:20,18:13,19:22,20:24,21:23,22:18,23:14,0:8};
  const LOUNGE={8:1,9:1,10:2,11:2,12:5,13:3,14:2,15:2,16:3,17:3,18:5,19:2,20:2,21:2,22:3,23:2,0:1};
  const DAYS='일월화수목금토';
  // 보는 사람이 어느 나라에 있든 한국 시각으로 계산한다
  function kst(){const n=window.KN_TEST_TIME?new Date(window.KN_TEST_TIME):new Date();  // KN_TEST_TIME: 다른 시각 모습을 시험해 볼 때만 씀
    return new Date(n.getTime()+(540+n.getTimezoneOffset())*60000)}
  const state={scene:'cubicle',seed:1,show:0,lounge:0,board:''};
  let picked=0, bucket=-1, timer=null, onScreen=true;

  function now(){
    const d=kst(), h=d.getHours(), hd=h+d.getMinutes()/60, open=(h>=8||h<1);
    let mode;
    if(!open) mode='closed';
    else if(h<1) mode='night';
    else if(hd<11) mode='am';
    else if(hd<SUNSET[d.getMonth()]-1) mode='pm';
    else if(hd<SUNSET[d.getMonth()]+0.5) mode='eve';
    else mode='night';
    const start=new Date(d.getFullYear(),0,0), doy=Math.floor((d-start)/86400000);
    const b=doy*144+Math.floor((h*60+d.getMinutes())/10);
    let line;
    if(!open) line='오늘 공부를 마쳤습니다';
    else if(h<1||h>=22) line='밤늦게까지 불이 켜져 있습니다';
    else if(h<12) line='아침 공부가 한창입니다';
    else if(h<13) line='점심시간, 잠깐 쉬어 갑니다';
    else if(h<18) line='오후 공부가 한창입니다';
    else if(h<19) line='저녁시간, 잠깐 쉬어 갑니다';
    else line='저녁 공부가 한창입니다';
    const ap=h<12?'오전':'오후', h12=(h%12)||12;
    return {d:d,h:h,open:open,mode:mode,bucket:b,line:line,
      board:(d.getMonth()+1)+'월 '+d.getDate()+'일 ('+DAYS[d.getDay()]+')',
      sub:open?((d.getMonth()+1)+'월 '+d.getDate()+'일 '+DAYS[d.getDay()]+'요일 '+ap+' '+h12+':'+String(d.getMinutes()).padStart(2,'0')):'아침 8시에 다시 엽니다'};
  }
  function render(){
    const n=now(), T=SKY[n.mode];
    bucket=n.bucket;
    state.seed=n.bucket%100000+7;
    state.show=n.open?(SHOW[n.h]||0):0;
    state.lounge=n.open?(LOUNGE[n.h]||0):0;
    state.board=n.board;
    let s=defs(T)+(state.scene==='lounge'?lounge(T):hall(T,state.scene,false));
    s+='<rect x="0" y="0" width="1280" height="760" fill="'+T.tint+'" style="mix-blend-mode:multiply;pointer-events:none"/>';
    s+='<rect x="0" y="0" width="1280" height="760" fill="url(#kn-vg)" style="pointer-events:none"/>';
    svg.innerHTML=s;
    root.querySelector('.kn-eye').textContent=SCENES[state.scene];
    root.querySelector('.kn-big').textContent=n.line;
    root.querySelector('.kn-sub').textContent=n.sub;
    root.querySelectorAll('.kn-tabs button').forEach(function(b){b.setAttribute('aria-pressed',String(b.dataset.kn===state.scene))});
    tick();
  }
  function tick(){
    const el=document.getElementById('kn-tick');
    const d=kst(), p=function(x){return String(x).padStart(2,'0')};
    if(el) el.textContent=p(d.getHours())+':'+p(d.getMinutes())+':'+p(d.getSeconds());
    // 10분이 지나면 자리 배치와 하늘을 새로 그린다
    const start=new Date(d.getFullYear(),0,0), b=Math.floor((d-start)/86400000)*144+Math.floor((d.getHours()*60+d.getMinutes())/10);
    if(bucket!==-1&&b!==bucket) render();
  }
  function firstScene(){
    const n=now();
    if(n.open&&(n.h===12||n.h===18)) return 'lounge';
    return ORDER[n.bucket%2];
  }
  function next(){
    if(!onScreen||document.hidden||Date.now()-picked<30000) return;
    state.scene=ORDER[(ORDER.indexOf(state.scene)+1)%ORDER.length];
    render();
  }
  root.querySelector('.kn-tabs').addEventListener('click',function(e){
    const b=e.target.closest('button');if(!b||!SCENES[b.dataset.kn]) return;
    state.scene=b.dataset.kn;picked=Date.now();render();
  });
  state.scene=firstScene();
  try{render()}catch(err){root.style.display='none';return}
  setInterval(tick,1000);
  const calm=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(!calm) timer=setInterval(next,9000);
  if('IntersectionObserver' in window){
    new IntersectionObserver(function(es){onScreen=es[0].isIntersecting;root.classList.toggle('kn-off',!onScreen)},{threshold:.05}).observe(root);
  }
})();
