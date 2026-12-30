/* Kartu hewan qurban: 1400 x 960 px, dua kartu pas di satu lembar A4 */
const _img={};const muatImg=n=>_img[n]=_img[n]||new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src='img/'+n+'.webp'});
const gbHewan=j=>/sapi|kerbau/i.test(j)?'sapi':'kambing';
async function kartuHewan(g,S,th){
 const W=1400,H=960,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d'),F=(b,s)=>x.font=b+' '+s+'px GSF, sans-serif';
 try{await document.fonts.load('800 40px GSF')}catch(e){}
 const muat=(t,max,b,s)=>{do F(b,s);while(x.measureText(t).width>max&&(s-=2)>20);return s};
 const sapi=g.cap>1,warna=sapi?'#ffd3b8':'#c3f0d2',tua=sapi?'#7a2e0c':'#0c4a2c';
 x.fillStyle='#fff';x.fillRect(0,0,W,H);x.fillStyle=warna;x.beginPath();x.roundRect(24,24,500,H-48,[70,70,240,70]);x.fill();
 x.fillStyle=tua;x.textAlign='left';F(700,38);x.fillText('HEWAN QURBAN',70,104);F(600,34);x.fillText(th+' H',70,150);
 muat(g.jenis.toUpperCase(),410,850,92);x.fillText(g.jenis.toUpperCase(),66,262);
 F(900,250);x.fillText(g.no,60,478);
 const im=await muatImg(gbHewan(g.jenis)),k=Math.min(420/im.width,370/im.height);x.drawImage(im,274-im.width*k/2+10,890-im.height*k,im.width*k,im.height*k);
 x.fillStyle='#0e1f22';muat(S.nama,790,800,54);x.fillText(S.nama,570,100);x.fillStyle='#4c6064';muat(S.alamat||'',790,500,30);x.fillText(S.alamat||'',570,146);
 x.fillStyle=tua;x.fillRect(570,176,782,5);F(650,30);x.fillText('Atas nama:',570,232);
 const n=g.isi,cap=Math.max(sapi&&!n.some(r=>r.bagian=='Utuh')?7:1,n.length),bh=Math.min(84,590/cap);
 for(let i=0;i<cap;i++){const y=256+i*bh,r=n[i];x.fillStyle=i%2||cap==1?'#fff':'#f1f5f4';x.beginPath();x.roundRect(570,y,782,bh-6,18);x.fill();
  if(cap>1){x.fillStyle=tua;F(850,34);x.fillText(i+1,594,y+bh/2+9)}
  if(r){x.fillStyle='#0e1f22';const t=r.nama+(r.bin?' '+r.bin:''),L=cap>1?650:594;if(n.length==1&&cap==1){muat(r.nama,740,800,64);x.fillText(r.nama,570,330);F(600,42);x.fillText(r.bin||'',570,390)}else{muat(t,1330-L-(r.rt?105:0),680,36);x.fillText(t,L,y+bh/2+9);if(r.rt){x.fillStyle='#4c6064';F(500,26);x.textAlign='right';x.fillText('RT '+r.rt,1334,y+bh/2+9);x.textAlign='left'}}}}
 const mt=n.filter(r=>r.minta).map(r=>r.nama.split(' ').slice(0,2).join(' ')+': '+r.minta).join('; ');
 x.fillStyle='#4c6064';muat(mt?'Permintaan: '+mt:'Semoga menjadi amal ibadah yang diterima. Aamiin.',782,500,28);x.fillText(mt?'Permintaan: '+mt:'Semoga menjadi amal ibadah yang diterima. Aamiin.',570,908);
 x.strokeStyle='#9fb0b0';x.lineWidth=3;x.setLineDash([14,12]);x.strokeRect(6,6,W-12,H-12);
 return c}
