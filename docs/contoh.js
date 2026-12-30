/* Data contoh (nama rekaan) supaya aplikasi bisa langsung dicoba */
function dataContoh(thQ,thR,awal){
 const D={warga:{},qurban:{},hewan:{},zakat:{},tarawih:{},buka:{},kegiatan:{},setelan:{}},h=kini();let n=0;
 const t=(k,r)=>{r.id=r.id||k+'-c'+(++n);r.u=1;D[k][r.id]=r};
 const W=[['H. Rahmat Hidayat','01'],['Ust. Fauzan Aziz','01'],['Bapak Sarmili','01'],['Ibu Hj. Maryati','01'],['Bapak Junaedi','02'],['Bapak Mulyadi','02'],['Ibu Nurhasanah','02'],['Bapak Dedi Kurnia','02'],['Bapak Tohir','03'],['H. Abdul Gani','03'],['Bapak Iwan Setiawan','03'],['Ibu Romlah','03']];
 W.forEach(([nama,rt])=>t('warga',{nama,rt,hp:''}));
 const Q=(nama,bin,rt,jenis,bagian,no,bayar)=>t('qurban',{th:thQ,nama,bin,rt,jenis,bagian,no,bayar,hp:'',minta:''});
 [['H. Rahmat Hidayat','bin H. Usman','01'],['Hj. Aminah','binti Marzuki','01'],['Bapak Sarmili','bin Naman','01'],['Bapak Junaedi','bin Sakam','02'],['Ibu Nurhasanah','binti Ridwan','02'],['Bapak Mulyadi','bin Atmo','02'],['H. Abdul Gani','bin Saleh','03']].forEach((x,i)=>Q(...x,'Sapi','1/7',1,i==4?'Belum lunas':'Lunas'));
 [['Bapak Tohir','bin Enjen','03'],['Ibu Romlah','binti Asmat','03'],['Bapak Iwan Setiawan','bin Kosim','03'],['Bapak Dedi Kurnia','bin Tarjo','02']].forEach((x,i)=>Q(...x,'Sapi','1/7',2,i%2?'Belum lunas':'Lunas'));
 Q('Ust. Fauzan Aziz','bin Abdul Aziz','01','Kambing','Utuh',1,'Lunas');Q('Ibu Hj. Maryati','binti Sanusi','01','Kambing','Utuh',2,'Lunas');Q('Ananda Zahra','binti Mulyadi','02','Kambing','Utuh',3,'Belum lunas');
 [[0,5,'Beras',0],[2,4,'Beras',0],[4,6,'Uang',50000],[5,3,'Beras',20000],[8,4,'Uang',0]].forEach(([i,jiwa,bentuk,infaq],x)=>t('zakat',{th:thR,tgl:x<2?geser(h,-1):h,nama:W[i][0],rt:W[i][1],jiwa,bentuk,jumlah:bentuk=='Beras'?jiwa*2.5:jiwa*50000,auto:1,infaq,amil:'Petugas 1'}));
 const I=['Ust. Fauzan Aziz','Ust. Hamdani','Ust. Syarif','H. Abdul Gani','Ust. Zaenal'],B=['Bapak Tohir','Bapak Iwan','Bapak Mulyadi'];
 for(let i=1;i<=30;i++)t('tarawih',{id:'tw-'+thR+'-'+i,th:thR,n:i,imam:I[(i-1)%5],bilal:B[(i-1)%3],kultum:''});
 [[1,'H. Rahmat Hidayat','Nasi box dan kurma',60],[2,'Ibu Hj. Maryati','Kolak dan gorengan',50],[3,'Bapak Junaedi','Nasi uduk',50],[3,'Ibu Romlah','Es buah',50],[5,'H. Abdul Gani','Nasi kebuli',80],[8,'Bapak Sarmili','Lontong sayur',50],[10,'Warga RT 02','Nasi box',100],[17,'Ust. Fauzan Aziz','Buka bersama Nuzulul Quran',120]].forEach(([hr,nama,menu,porsi])=>t('buka',{th:thR,hr,nama,menu,porsi,hp:''}));
 const K=(jenis,judul,o)=>t('kegiatan',Object.assign({jenis,judul,tgl:'',jam:'',hari:'',tempat:'Musholla Albarkah',isi:'',ket:''},o));
 K('Pengajian Malam Sabtu','Pengajian rutin malam Sabtu',{hari:'5',jam:'19:45',isi:'Ust. Hamdani'});K('IKRA','Mengaji IKRA anak-anak',{hari:'1,2,3,4',jam:'18:15',isi:'Ustadzah Nurhasanah'});
 K('Tahlil','Alm. Bapak Marwan bin Sidik',{tgl:geser(h,-2),jam:'19:45',tempat:'Rumah duka, RT 02'});
 K('Rowahan','Rowahan menyambut Ramadhan',{tgl:geser(awal,-9),jam:'19:45'});K('Haul Umum','Haul umum warga Musholla Albarkah',{tgl:geser(awal,-16),jam:'08:00',ket:'Harap mengirim nama almarhum/almarhumah kepada pengurus.'});
 return D}
