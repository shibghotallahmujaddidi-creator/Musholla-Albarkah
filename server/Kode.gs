/**
 * MUSHOLLA ALBARKAH: penyimpanan data di Google Sheet
 * 1. Buka Google Sheet baru, menu Ekstensi > Apps Script, tempel seluruh kode ini.
 * 2. Pilih fungsi "siapkan" lalu Jalankan dan izinkan. PIN petugas muncul di tab "Akses".
 * 3. Terapkan > Deployment baru > Aplikasi web. Jalankan sebagai: Saya. Akses: Siapa saja.
 * 4. Salin URL yang berakhiran /exec ke aplikasi.
 */
var TABEL = {
  warga:    ['nama', 'rt', 'hp'],
  qurban:   ['th', 'nama', 'bin', 'rt', 'hp', 'jenis', 'bagian', 'no', 'bayar', 'minta'],
  hewan:    ['st'],
  zakat:    ['th', 'tgl', 'nama', 'rt', 'jiwa', 'bentuk', 'jumlah', 'infaq', 'amil', 'auto'],
  tarawih:  ['th', 'n', 'imam', 'bilal', 'kultum'],
  buka:     ['th', 'hr', 'nama', 'menu', 'porsi', 'hp'],
  kegiatan: ['jenis', 'judul', 'tgl', 'jam', 'hari', 'tempat', 'isi', 'ket'],
  setelan:  ['nama', 'alamat', 'awal', 'adha', 'berasJiwa', 'uangJiwa', 'lat', 'lng', 'hijriAdj',
             'kor_subuh', 'kor_dzuhur', 'kor_ashar', 'kor_maghrib', 'kor_isya']
};
var TETAP = ['id', 'u', 'del'];           // kolom pengelola, ada di paling kanan
var RAHASIA = ['hp'];                     // tidak pernah dikirim ke HP tanpa PIN

function kolom_(t) { return TABEL[t].concat(TETAP); }

function siapkan() {
  var ss = SpreadsheetApp.getActive();
  PropertiesService.getScriptProperties().setProperty('SS', ss.getId());
  Object.keys(TABEL).forEach(function (t) {
    var k = kolom_(t), s = ss.getSheetByName(t) || ss.insertSheet(t);
    s.getRange(1, 1, s.getMaxRows(), k.length).setNumberFormat('@');
    s.getRange(1, 1, 1, k.length).setValues([k]).setFontWeight('bold').setBackground('#b6eef3');
    s.setFrozenRows(1);
  });
  var a = ss.getSheetByName('Akses') || ss.insertSheet('Akses', 0);
  a.getRange('B1').setNumberFormat('@');
  if (!a.getRange('B1').getDisplayValue()) {
    a.getRange('A1:B1').setValues([['PIN petugas', String(Math.floor(100000 + Math.random() * 900000))]]);
    a.getRange('A2').setValue('Ganti PIN dengan mengubah sel B1. Jangan bagikan Google Sheet ini kepada umum.');
  }
}

function buka_() { return SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty('SS')); }

function periksaPin_(ss, pin) {
  var c = CacheService.getScriptCache(), gagal = Number(c.get('gagal') || 0);
  if (gagal >= 15) throw new Error('PIN terlalu sering salah. Coba lagi 10 menit lagi.');
  var benar = ss.getSheetByName('Akses').getRange('B1').getDisplayValue().trim();
  if (!benar || String(pin).trim() !== benar) {
    c.put('gagal', String(gagal + 1), 600);
    throw new Error('PIN petugas salah');
  }
}

function baca_(ss, t, petugas) {
  var s = ss.getSheetByName(t), k = kolom_(t), n = s.getLastRow() - 1;
  if (n < 1) return [];
  var nilai = s.getRange(2, 1, n, k.length).getDisplayValues(), iId = k.indexOf('id'), hasil = [];
  nilai.forEach(function (b, i) {
    if (!b.join('')) return;
    if (!b[iId]) {                        // baris yang diketik langsung di Sheet diberi id
      b[iId] = Utilities.getUuid();
      s.getRange(i + 2, iId + 1).setValue(b[iId]);
    }
    var r = {};
    k.forEach(function (x, j) { if (b[j] !== '' && (petugas || RAHASIA.indexOf(x) < 0)) r[x] = b[j]; });
    if (!r.del) hasil.push(r);
  });
  return hasil;
}

function tulis_(ss, ubah) {
  var per = {};
  ubah.forEach(function (x) { if (TABEL[x.t] && x.r && x.r.id) (per[x.t] = per[x.t] || []).push(x.r); });
  Object.keys(per).forEach(function (t) {
    var s = ss.getSheetByName(t), k = kolom_(t), n = Math.max(0, s.getLastRow() - 1),
        iId = k.indexOf('id'), iU = k.indexOf('u'), ada = {}, tambah = [], posTambah = {},
        lama = n ? s.getRange(2, 1, n, k.length).getDisplayValues() : [];
    lama.forEach(function (b, i) { ada[b[iId]] = i; });
    per[t].forEach(function (r) {
      var baris = k.map(function (x) { return r[x] === undefined || r[x] === null ? '' : String(r[x]).slice(0, 2000); });
      if (ada[r.id] !== undefined) {
        if (Number(lama[ada[r.id]][iU] || 0) > Number(r.u)) return;   // perubahan terbaru yang menang
        s.getRange(ada[r.id] + 2, 1, 1, k.length).setNumberFormat('@').setValues([baris]);
      } else if (posTambah[r.id] !== undefined) tambah[posTambah[r.id]] = baris;
      else { posTambah[r.id] = tambah.length; tambah.push(baris); }
    });
    if (tambah.length) {
      if (s.getMaxRows() < n + 1 + tambah.length) s.insertRowsAfter(s.getMaxRows(), tambah.length + 50);
      s.getRange(n + 2, 1, tambah.length, k.length).setNumberFormat('@').setValues(tambah);
    }
  });
}

function doPost(e) {
  var hasil, kunci = LockService.getScriptLock();
  try {
    kunci.waitLock(25000);
    var q = JSON.parse(e.postData.contents), ss = buka_(), petugas = !!q.pin;
    if (petugas) periksaPin_(ss, q.pin);
    if (q.a === 'cek') hasil = { ok: true };
    else {
      if (q.a === 'kirim') { if (!petugas) throw new Error('PIN petugas diperlukan'); tulis_(ss, q.ubah || []); }
      hasil = { ok: true, data: {} };
      Object.keys(TABEL).forEach(function (t) {
        if (t === 'warga' && !petugas) return;                         // daftar rumah hanya untuk petugas
        hasil.data[t] = baca_(ss, t, petugas);
      });
    }
  } catch (x) { hasil = { ok: false, pesan: x.message }; }
  finally { try { kunci.releaseLock(); } catch (y) {} }
  return ContentService.createTextOutput(JSON.stringify(hasil)).setMimeType(ContentService.MimeType.JSON);
}

function doGet() { return ContentService.createTextOutput('Musholla Albarkah aktif'); }
