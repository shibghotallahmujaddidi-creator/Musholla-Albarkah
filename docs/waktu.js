/* Waktu sholat (kriteria Kemenag: Subuh -20°, Isya -18°, Ashar bayangan 1x) dan kalender hijriah */
const HARI=['Ahad','Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'],
 BLN=['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'],
 HBLN=['Muharram','Safar','Rabiul Awal','Rabiul Akhir','Jumadil Awal','Jumadil Akhir','Rajab',"Sya'ban",'Ramadhan','Syawal',"Dzulqa'dah",'Dzulhijjah'];
const p2=n=>String(n).padStart(2,'0'),
 iso=d=>d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate()),
 tgl=s=>{const a=String(s).split('-').map(Number);return new Date(a[0],a[1]-1,a[2],12)},
 geser=(s,n)=>{const d=tgl(s);d.setDate(d.getDate()+n);return iso(d)},
 selisih=(a,b)=>Math.round((tgl(b)-tgl(a))/864e5),
 kini=()=>iso(new Date()),
 fTgl=(s,th)=>{const d=tgl(s);return HARI[d.getDay()]+', '+d.getDate()+' '+BLN[d.getMonth()]+(th?' '+d.getFullYear():'')},
 fPendek=s=>{const d=tgl(s);return d.getDate()+' '+BLN[d.getMonth()].slice(0,3)},
 fJam=m=>{m=((Math.round(m)%1440)+1440)%1440;return p2(Math.floor(m/60))+'.'+p2(m%60)};
const LIMA=['subuh','dzuhur','ashar','maghrib','isya'],
 NAMA={imsak:'Imsak',subuh:'Subuh',terbit:'Terbit',dhuha:'Dhuha',dzuhur:'Dzuhur',ashar:'Ashar',maghrib:'Maghrib',isya:'Isya'};

/* Mengembalikan menit sejak tengah malam WIB */
function waktuSholat(s,S){
 const R=Math.PI/180,sin=x=>Math.sin(x*R),cos=x=>Math.cos(x*R),[y,m,h]=s.split('-').map(Number),
  jd=Date.UTC(y,m-1,h)/864e5+2440587.5,lat=+S.lat,lng=+S.lng,tz=+S.tz||7;
 const mth=jam=>{const d=jd+(jam-tz)/24-2451545,g=357.529+.98560028*d,q=280.459+.98564736*d,L=q+1.915*sin(g)+.02*sin(2*g),e=23.439-.00000036*d,
   ra=Math.atan2(cos(e)*sin(L),cos(L))/R/15;let eq=(q/15-ra)%24;if(eq>12)eq-=24;if(eq<-12)eq+=24;return{eq,de:Math.asin(sin(e)*sin(L))/R}};
 const siang=j=>12+tz-lng/15-mth(j).eq,
  ha=(alt,j)=>Math.acos((sin(alt)-sin(lat)*sin(mth(j).de))/(cos(lat)*cos(mth(j).de)))/R/15,
  cari=(alt,arah,j)=>{for(let i=0;i<3;i++)j=siang(j)+arah*ha(typeof alt=='function'?alt(j):alt,j);return j};
 const t={subuh:cari(-20,-1,5),terbit:cari(-.833,-1,6),dhuha:cari(4.5,-1,6.5),dzuhur:siang(12),
  ashar:cari(j=>Math.atan(1/(1+Math.tan(Math.abs(lat-mth(j).de)*R)))/R,1,15),maghrib:cari(-.833,1,18),isya:cari(-18,1,19)},o={};
 for(const k in t)o[k]=Math.round(t[k]*60+IHT[k])+(+((S.kor||{})[k])||0);
 o.imsak=o.subuh-10;return o}
/* Ihtiyat (menit), dicocokkan dengan jadwal Kemenag Kabupaten Bekasi 2026 */
const IHT={subuh:1.8,terbit:-4.4,dhuha:1.7,dzuhur:3,ashar:2,maghrib:2.4,isya:2};

const _hf=(()=>{try{return new Intl.DateTimeFormat('en-u-ca-islamic-umalqura',{day:'numeric',month:'numeric',year:'numeric'})}catch(e){return null}})();
function hijri(s,adj){const d=tgl(geser(s,+adj||0)),o={};if(!_hf)return{h:1,b:1,t:1448};
 for(const p of _hf.formatToParts(d))o[p.type]=parseInt(p.value);return{h:o.day,b:o.month,t:o.year}}
const fHijri=(s,adj)=>{const h=hijri(s,adj);return h.h+' '+HBLN[h.b-1]+' '+h.t+' H'};
/* Tanggal hijriah berikutnya, mulai `mundur` hari yang lalu supaya musim yang sedang berjalan tetap terpilih */
function cariHijri(b,h,mundur,adj){let s=geser(kini(),-mundur);for(let i=0;i<400;i++,s=geser(s,1)){const x=hijri(s,adj);if(x.b==b&&x.h==h)return{s,t:x.t}}return{s:kini(),t:1448}}
