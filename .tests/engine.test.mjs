import test from 'node:test';
import assert from 'node:assert/strict';
import '../rehber.js';

const E = globalThis.CRSAcil;

test('parseKlinikSayi: bos alanlari asla 0 yapmaz ve Turkce virgulu ondalik sayiya cevirir', () => {
  assert.ok(E, 'globalThis.CRSAcil tanimli olmali');
  assert.equal(E.parseKlinikSayi(''), null);
  assert.equal(E.parseKlinikSayi('   '), null);
  assert.equal(E.parseKlinikSayi(null), null);
  assert.equal(E.parseKlinikSayi(undefined), null);
  assert.equal(E.parseKlinikSayi('abc'), null);
  assert.equal(E.parseKlinikSayi('35,4'), 35.4);
  assert.equal(E.parseKlinikSayi(' 42.5 '), 42.5);
  assert.equal(E.parseKlinikSayi(0), 0);
});

test('Modul 1 (Intihar Triyaj): NSSI ile intihar girisimini ve kisitlanabilir arac erisimini ayirir', () => {
  const bos = E.degerlendirIntiharTriyaj({});
  assert.equal(bos.duzey, 'veri-bekleniyor');

  const yalnizNssi = E.degerlendirIntiharTriyaj({
    pasifOlumDusuncesi: true,
    nssiOykusu: true,
    aktifPlanNiyet: false,
    son3AyGirisim: false,
    psikozKomutVarsanisi: false,
    agirAjitasyonMadde: false,
    guvenilirBakimverenYok: false,
    aracKisitlanamiyor: false,
  });
  assert.equal(yalnizNssi.duzey, 'veri-bekleniyor');
  assert.equal(yalnizNssi.tetiklenenKirmiziBayraklar.length, 0);

  for (const bayrak of ['aktifPlanNiyet', 'son3AyGirisim', 'psikozKomutVarsanisi', 'agirAjitasyonMadde', 'guvenilirBakimverenYok', 'aracKisitlanamiyor']) {
    const r = E.degerlendirIntiharTriyaj({ [bayrak]: true });
    assert.equal(r.duzey, 'acil-yatakli-gozlem', `${bayrak} acil yatakli gozlem tetiklemeli`);
    assert.ok(r.tetiklenenKirmiziBayraklar.length >= 1);
  }

  const not = E.uretGuvenlikPlaniNotu({
    duzey: 'veri-bekleniyor',
    uyariIsaretleri: 'Yalniz kalma, uykusuzluk',
    icselBasEtme: 'Nefes egzersizi, muzik dinleme',
    sosyalDestek: 'Abla ile salonda oturma',
    guvenilirEriskinler: 'Anne, Okul Psikolojik Danismani',
    aracKisitlama: ['ilac-kilitli', 'kesici-kaldirildi'],
  });
  assert.match(not, /112/);
  assert.match(not, /Stanley/i);
  assert.match(not, /ilaç/i);
});

test('Modul 2 (Akut Ajitasyon): yas kademeli (4-5, 6-11, 12-18) tek doz tavanlarini ve kontrendikasyonlari uygular', () => {
  assert.equal(E.hesaplaAjitasyonDoz({ yas: 3, kilo: 15, etiyoloji: 'osb' }).gecerli, false);
  assert.equal(E.hesaplaAjitasyonDoz({ yas: 12, kilo: 130, etiyoloji: 'psikoz' }).gecerli, false);
  assert.equal(E.hesaplaAjitasyonDoz({ yas: '', kilo: 40, etiyoloji: 'osb' }).gecerli, false);

  const kucuk = E.hesaplaAjitasyonDoz({ yas: 5, kilo: 20, etiyoloji: 'osb' });
  assert.equal(kucuk.gecerli, true);
  assert.equal(kucuk.farmakoterapiUygun, false);
  assert.equal(kucuk.yasGrubu, '4-5');
  assert.equal(kucuk.oneriler.length, 0);

  // 10 yas, 55 kg cocuk: lorazepam 0.05*55=2.75 mg -> cocuk tavani 1 mg olmali (2 mg degil!)
  const cocukAnk = E.hesaplaAjitasyonDoz({ yas: 10, kilo: 55, etiyoloji: 'anksiyete' });
  assert.equal(cocukAnk.gecerli, true);
  assert.equal(cocukAnk.yasGrubu, '6-11');
  const lor = cocukAnk.oneriler.find(x => /lorazepam/i.test(x.ajan));
  assert.ok(lor);
  assert.equal(lor.tavanMg, 1);
  assert.equal(lor.tavanUygulandi, true);

  // 10 yas, 60 kg psikoz: haloperidol cocuk tavani 2.5 mg, olanzapin cocuk tavani 5 mg + parenteral BZD kontrendikasyonu
  const cocukPsikoz = E.hesaplaAjitasyonDoz({ yas: 10, kilo: 60, etiyoloji: 'psikoz' });
  const halCocuk = cocukPsikoz.oneriler.find(x => /haloperidol/i.test(x.ajan));
  const olaCocuk = cocukPsikoz.oneriler.find(x => /olanzapin/i.test(x.ajan));
  assert.equal(halCocuk.tavanMg, 2.5);
  assert.equal(halCocuk.tavanUygulandi, true);
  assert.equal(olaCocuk.tavanMg, 5);
  assert.match(olaCocuk.uyari, /benzodiazepin/i);
  assert.match(cocukPsikoz.konsultasyonNotu, /benzodiazepin/i);

  // 16 yas, 110 kg ergen psikoz: haloperidol ergen tavani 5 mg, olanzapin ergen tavani 10 mg
  const ergenPsikoz = E.hesaplaAjitasyonDoz({ yas: 16, kilo: 110, etiyoloji: 'psikoz' });
  assert.equal(ergenPsikoz.yasGrubu, '12-18');
  assert.equal(ergenPsikoz.oneriler.find(x => /haloperidol/i.test(x.ajan)).tavanMg, 5);
  assert.equal(ergenPsikoz.oneriler.find(x => /olanzapin/i.test(x.ajan)).tavanMg, 10);

  // Deliryum dali: benzodiazepin ve antikolinerjik kacinma uyarisi zorunlu
  const del = E.hesaplaAjitasyonDoz({ yas: 15, kilo: 70, etiyoloji: 'deliryum' });
  assert.ok(del.genelUyarilar.some(u => /antikolinerjik/i.test(u) && /benzodiazepin/i.test(u)));
  assert.match(del.konsultasyonNotu, /antikolinerjik/i);
});

test('Modul 3 (Katatoni & Toksidrom): Bush-Francis >=2 esigi ve Hunter Serotonin karar kurallarini dogrular', () => {
  const tek = E.degerlendirKatatoniVeToksidrom({
    bfcrsSecili: ['mutizm'],
    belirtiler: [],
    serotonerjikAjan: false,
    dopaminAntagonisti: false,
  });
  assert.equal(tek.katatoniSuphesi, false);

  const kat = E.degerlendirKatatoniVeToksidrom({
    bfcrsSecili: ['mutizm', 'stupor', 'postur-alma'],
    belirtiler: [],
    serotonerjikAjan: false,
    dopaminAntagonisti: false,
  });
  assert.equal(kat.bfcrsSayisi, 3);
  assert.equal(kat.katatoniSuphesi, true);
  assert.ok(kat.lorazepamProtokolu.some(s => /antipsikotik/i.test(s)));

  const hunter1 = E.degerlendirKatatoniVeToksidrom({
    bfcrsSecili: [],
    belirtiler: ['spontan-klonus'],
    serotonerjikAjan: true,
    dopaminAntagonisti: false,
  });
  assert.equal(hunter1.hunterOlasi, true);

  const hunterNoAgent = E.degerlendirKatatoniVeToksidrom({
    bfcrsSecili: [],
    belirtiler: ['spontan-klonus'],
    serotonerjikAjan: false,
    dopaminAntagonisti: false,
  });
  assert.equal(hunterNoAgent.hunterOlasi, false);

  const hunter2 = E.degerlendirKatatoniVeToksidrom({
    bfcrsSecili: [],
    belirtiler: ['induklenebilir-klonus', 'diyaforez'],
    serotonerjikAjan: true,
    dopaminAntagonisti: false,
  });
  assert.equal(hunter2.hunterOlasi, true);
});

test('Modul 4 (Yeme & Refeeding): bos vitallerde sahte bradikardi uretmez, Neyzi 2015 vs CDC 2000 %mBMI farkini hesaplar', () => {
  const temiz = E.hesaplaYemeTriyaj({
    referans: 'neyzi2015',
    dogrudanMBmi: '88',
    kalpHizi: '',
    sistolikKb: '',
    ortostatikNabiz: '',
    ortostatikSistolik: '',
    sicaklik: '',
    qtc: '',
  });
  assert.equal(temiz.yatisGerekli, false);
  assert.equal(temiz.kirmiziBayraklar.length, 0);

  // 13 yas erkek, 158 cm, 35 kg -> BKI = 14.02
  // Neyzi 2015 medyan = 19.9 -> %mBMI = 70.5% (<=75% yatis kirmizi bayragi!)
  const neyzi = E.hesaplaYemeTriyaj({
    referans: 'neyzi2015',
    cinsiyet: 'erkek',
    yas: '13',
    boyCm: '158',
    kiloKg: '35',
  });
  assert.equal(neyzi.medyanBki, 19.9);
  assert.ok(Math.abs(neyzi.mBmiYuzde - 70.5) < 0.2);
  assert.equal(neyzi.yatisGerekli, true);
  assert.equal(neyzi.refeedingRiski, 'orta-standart');
  assert.match(neyzi.konsultasyonNotu, /Neyzi/i);

  // Ayni olguda CDC 2000 medyan = 18.44 -> %mBMI = 76.0% (>75%, tek basina yatis tetiklemez)
  const cdc = E.hesaplaYemeTriyaj({
    referans: 'cdc2000',
    cinsiyet: 'erkek',
    yas: '13',
    boyCm: '158',
    kiloKg: '35',
  });
  assert.equal(cdc.medyanBki, 18.44);
  assert.ok(cdc.mBmiYuzde > 75.5);
  assert.equal(cdc.yatisGerekli, false);

  // Agir refeeding riski (%mBMI < 70 veya bazal hipofosfatemi)
  const agir = E.hesaplaYemeTriyaj({
    referans: 'neyzi2015',
    dogrudanMBmi: '66,5',
    kalpHizi: '46',
    sicaklik: '35,4',
    hipofosfatemi: true,
  });
  assert.equal(agir.yatisGerekli, true);
  assert.equal(agir.refeedingRiski, 'yuksek');
  assert.ok(agir.kirmiziBayraklar.length >= 3);
  assert.match(agir.konsultasyonNotu, /tiamin/i);
});

test('Kaynakca (26 benzersiz DOI) ve 12 Nobet Vakasi sema butunlugu', () => {
  assert.equal(E.KAYNAKCA.length, 26);
  const dois = new Set(E.KAYNAKCA.map(k => k.doi));
  assert.equal(dois.size, 26);
  for (const d of dois) {
    assert.match(d, /^10\.\d{4,9}\/\S+$/);
  }
  assert.ok(dois.has('10.4274/jcrpe.2183'), 'Neyzi 2015 DOI bulunmali');

  assert.equal(E.VAKA_SORULARI_12.length, 12);
  for (const v of E.VAKA_SORULARI_12) {
    assert.equal(v.secenekler.length, 4);
    assert.ok(v.dogru >= 0 && v.dogru <= 3);
    assert.ok(dois.has(v.doi), `Vaka ${v.id} kaynakcada kayitli bir DOI gostermeli: ${v.doi}`);
  }
  const benzersizDogruIndeksler = new Set(E.VAKA_SORULARI_12.map(v => v.dogru));
  assert.ok(benzersizDogruIndeksler.size >= 3, '12 vakanin tamami ayni sik (dogru: 1) olmamali');
});

test('Modul 1, 2, 3, 4 sinir durumlari: veri-bekleniyor notu, bilinmeyen etiyoloji kilidi, saf katatoni notu ve yeme aralik dogrulamasi', () => {
  // Finding #5: veri-bekleniyor durumunda yanlis-negatif "kirmizi bayragi saptanmadi" yazilmamali
  const bekleyenNot = E.uretGuvenlikPlaniNotu({ duzey: 'veri-bekleniyor' });
  assert.doesNotMatch(bekleyenNot, /kırmızı bayrağı saptanmadı/i);
  assert.match(bekleyenNot, /henüz işaretlenmedi/i);

  // Finding #6: tanimsiz etiyoloji kapali hata vermeli (Lorazepam'a dusmemeli)
  const bilinmeyenEtiyoloji = E.hesaplaAjitasyonDoz({ yas: 14, kilo: 52, etiyoloji: 'delirium' });
  assert.equal(bilinmeyenEtiyoloji.gecerli, false);
  assert.equal(bilinmeyenEtiyoloji.oneriler.length, 0);

  // Finding #4: saf katatonide (0 toksidrom belirtisi) Serotonin Sendromu / siproheptadin onerilmemeli
  const safKatatoni = E.degerlendirKatatoniVeToksidrom({
    bfcrsSecili: ['mutizm', 'stupor', 'postur-alma'],
    belirtiler: [],
    serotonerjikAjan: false,
    dopaminAntagonisti: false,
  });
  assert.doesNotMatch(safKatatoni.konsultasyonNotu, /Serotonin Sendromu/i);
  assert.doesNotMatch(safKatatoni.konsultasyonNotu, /siproheptadin/i);
  assert.match(safKatatoni.konsultasyonNotu, /Lorazepam/i);

  // Finding #1: dogrudanMBmi boy/kilo dolu olsa bile acikca girildiginde oncelik almali
  const dogrudanOncelik = E.hesaplaYemeTriyaj({
    referans: 'neyzi2015',
    cinsiyet: 'kiz',
    yas: '15',
    boyCm: '162',
    kiloKg: '44',
    dogrudanMBmi: '66',
  });
  assert.equal(dogrudanOncelik.mBmiYuzde, 66);
  assert.equal(dogrudanOncelik.yatisGerekli, true);
  assert.equal(dogrudanOncelik.refeedingRiski, 'yuksek');

  // Finding #3a & #3b: hizli kilo kaybi (>=15%) ve negatif isaretli ortostatik KB (-24) yatis tetiklemeli
  const atipikAn = E.hesaplaYemeTriyaj({
    dogrudanMBmi: '92',
    hizliKayipYuzde: '20',
  });
  assert.equal(atipikAn.yatisGerekli, true);
  assert.equal(atipikAn.refeedingRiski, 'yuksek');

  const isaretliOrt = E.hesaplaYemeTriyaj({
    dogrudanMBmi: '88',
    ortostatikSistolik: '-24',
  });
  assert.equal(isaretliOrt.yatisGerekli, true);

  // Finding #3c: aralik disi veya sayisal olmayan girdiler yesil onay yerine gecerli: false dondurmeli
  for (const bozuk of [
    { yas: '7', boyCm: '130', kiloKg: '25' },
    { yas: '14', boyCm: '160', kiloKg: '14' },
    { dogrudanMBmi: '36' },
    { dogrudanMBmi: '85', sicaklik: '354' },
    { dogrudanMBmi: '85', kalpHizi: 'abc' },
  ]) {
    const r = E.hesaplaYemeTriyaj(bozuk);
    assert.equal(r.gecerli, false, `Bozuk girdi gecerli:false olmali: ${JSON.stringify(bozuk)}`);
    assert.ok(Array.isArray(r.hatalar) && r.hatalar.length >= 1);
  }
});

test('Modul 4: ortostatik diyastolik dusus, esik ve eksik olcumler', () => {
  const dusus = E.hesaplaYemeTriyaj({ ortostatikDiyastolik: '12,5' });
  assert.equal(dusus.yatisGerekli, true);
  assert.equal(dusus.veriBekleniyor, false);
  assert.equal(dusus.kirmiziBayraklar.length, 1);
  assert.match(dusus.konsultasyonNotu, /Ortostatik diyastolik KB düşüşü/);
  assert.equal(E.hesaplaYemeTriyaj({ ortostatikDiyastolik: '10' }).yatisGerekli, false);
  assert.equal(E.hesaplaYemeTriyaj({ ortostatikDiyastolik: '10,1' }).yatisGerekli, true);
  for (const invalid of ['-12', '101', 'abc']) {
    assert.equal(E.hesaplaYemeTriyaj({ ortostatikDiyastolik: invalid }).gecerli, false);
  }
  assert.equal(E.hesaplaYemeTriyaj({ ortostatikDiyastolik: '' }).veriBekleniyor, true);
  const normal = E.hesaplaYemeTriyaj({ kalpHizi: '70' });
  assert.match(normal.konsultasyonNotu, /eksik ölçümler değerlendirilmedi/i);
  assert.match(normal.konsultasyonNotu, /kararı verilemez/i);
  const nabiz = E.hesaplaYemeTriyaj({ yas: '15', ortostatikNabiz: '28' });
  assert.match(nabiz.kirmiziBayraklar[0], /AAP 2021/);
});

test('Eksik tarama izlem önermez, güncel düşünce diğer yanıtlardan bağımsız acildir', () => {
  for (const girdi of [{ niyetsizGeciciDusunce: true }, { nssiOykusu: true }, { pasifOlumDusuncesi: true }]) {
    const sonuc = E.degerlendirIntiharTriyaj(girdi);
    assert.equal(sonuc.duzey, 'veri-bekleniyor');
    assert.doesNotMatch(E.uretGuvenlikPlaniNotu(sonuc), /planlandı|ele alındı|24–72/);
  }
  assert.equal(E.degerlendirIntiharTriyaj({ guncelDusunce: true }).duzey, 'acil-yatakli-gozlem');
});

test('Etiyoloji zorunlu ve çelişen risperidon sınırlarında doz üretilmez', () => {
  const hasta = { yas: 6, kilo: 10 };
  assert.equal(E.hesaplaAjitasyonDoz(hasta).oneriler.length, 0);
  for (const kilo of [10, 12.5, 24.99, 25, 32, 50.5, 120]) {
    const r = E.hesaplaAjitasyonDoz({ ...hasta, kilo, etiyoloji: 'osb' });
    assert.equal(r.oneriler.some(o => o.ajan === 'Risperidon'), kilo >= 25);
    if (kilo === 32) assert.match(r.oneriler[0].dozMetni, /^0,25–0,32 mg/);
    if (kilo === 50.5) assert.match(r.oneriler[0].dozMetni, /^0,26–0,5 mg/);
    if (kilo < 25) assert.match(r.konsultasyonNotu, /Otomatik doz gösterilmedi/);
  }
});

test('Parenteral kilit çift yönlü, yalnızca açık negatif öyküde serbest', () => {
  for (const [etiyoloji, ajan] of [['psikoz', 'Olanzapin'], ['anksiyete', 'Lorazepam']]) {
    for (const parenteralGecmis of [undefined, '', 'bzd', 'ola', 'ikisi', 'hata', 'yok']) {
      const r = E.hesaplaAjitasyonDoz({ yas: 16, kilo: 55, etiyoloji, parenteralGecmis });
      const o = r.oneriler.find(x => x.ajan === ajan);
      assert.equal(/İM|İV/.test(o.yol + o.dozMetni), parenteralGecmis === 'yok');
      assert.equal(r.konsultasyonNotu.includes('GÜVENLİK KİLİDİ'), parenteralGecmis !== 'yok');
    }
  }
});

test('Geçersiz antropometri geçerli acil bulguları silmez', () => {
  const r = E.hesaplaYemeTriyaj({ kalpHizi: 38, boyCm: '1,6', senkopAritmi: true });
  assert.equal(r.gecerli, false);
  assert.equal(r.yatisGerekli, true);
  assert.equal(r.kirmiziBayraklar.length, 2);
  assert.match(r.konsultasyonNotu, /Boy .*bradikardi .*38.*Senkop/s);
});

test('Toksidrom: ilac maruziyeti ve ozgul olmayan bulgular tek basina tablo ya da tedavi onermez', () => {
  const kat = ['mutizm', 'stupor', 'postur-alma'];
  const tedavi = /Öncelikli Ayırıcı|derhal kesin|siproheptadin|bromokriptin|dantrolen/i;
  const girdiler = [
    { serotonerjikAjan: true },
    { dopaminAntagonisti: true },
    { serotonerjikAjan: true, dopaminAntagonisti: true },
    { serotonerjikAjan: true, belirtiler: ['hizli-baslangic', 'diyaforez', 'ajitasyon'] },
    { dopaminAntagonisti: true, belirtiler: ['yavas-baslangic', 'ajitasyon'] },
    { belirtiler: ['ajitasyon', 'hizli-baslangic'] },
  ];
  for (const girdi of girdiler) {
    for (const bfcrsSecili of [[], kat]) {
      const r = E.degerlendirKatatoniVeToksidrom({ ...girdi, bfcrsSecili });
      const ad = JSON.stringify({ ...girdi, bfcrs: bfcrsSecili.length });
      assert.ok(r.ayiriciSirali.every((s) => s.eslesen === 0), `${ad} puan uretmemeli`);
      assert.doesNotMatch(r.konsultasyonNotu, tedavi, ad);
      assert.ok(r.ayiriciSirali.every((s) => !tedavi.test(s.kritikNot)), `${ad} ekranda tedavi onermemeli`);
      assert.match(r.konsultasyonNotu, /Özgül toksidrom belirtisi işaretlenmedi/);
      assert.equal(/Serotonerjik ilaç maruziyeti var/.test(r.konsultasyonNotu), Boolean(girdi.serotonerjikAjan), ad);
      assert.equal(/Dopamin antagonisti maruziyeti/.test(r.konsultasyonNotu), Boolean(girdi.dopaminAntagonisti), ad);
      assert.equal(/Birincil Katatoni Yaklaşımı/.test(r.konsultasyonNotu), bfcrsSecili.length >= 2, ad);
    }
  }
});

test('Toksidrom: ozgul bulgu varken siralama ve tedavi cumlesi korunur, tedavi cumlesi Hunter kuralina ve antipsikotik oykusune baglidir', () => {
  const ust = (girdi) => E.degerlendirKatatoniVeToksidrom({ bfcrsSecili: [], belirtiler: [], ...girdi });

  const hunterPozitif = ust({ serotonerjikAjan: true, belirtiler: ['tremor', 'hiperrefleksi'] });
  assert.equal(hunterPozitif.hunterOlasi, true);
  assert.equal(hunterPozitif.ayiriciSirali[0].eslesen, 5);
  assert.match(hunterPozitif.konsultasyonNotu, /Öncelikli Ayırıcı Sıralama: Serotonin Sendromu.*derhal kesin.*siproheptadin/);

  for (const girdi of [
    { serotonerjikAjan: true, belirtiler: ['tremor'] },
    { serotonerjikAjan: false, belirtiler: ['spontan-klonus'] },
  ]) {
    const r = ust(girdi);
    assert.equal(r.hunterOlasi, false);
    assert.match(r.konsultasyonNotu, /Öncelikli Ayırıcı Sıralama: Serotonin Sendromu.*Hunter kuralı karşılanmadı.*dışlamaz/);
    assert.doesNotMatch(r.konsultasyonNotu, /derhal kesin|siproheptadin/);
  }

  const nms = ust({ dopaminAntagonisti: true, belirtiler: ['kursun-boru-rijidite', 'ates-38', 'yavas-baslangic'] });
  assert.equal(nms.ayiriciSirali[0].eslesen, 8);
  assert.match(nms.konsultasyonNotu, /Öncelikli Ayırıcı Sıralama: Nöroleptik Malign Sendrom.*derhal kesin.*dantrolen/);

  // Dopamin antagonisti maruziyeti isaretlenmemisse "antipsikotigi kesin" yazilmamali
  for (const girdi of [
    { belirtiler: ['kursun-boru-rijidite', 'ates-38'] },
    { serotonerjikAjan: true, belirtiler: ['ates-38'] },
  ]) {
    const r = ust(girdi);
    assert.match(r.konsultasyonNotu, /Nöroleptik Malign Sendrom.*bu öykü olmadan desteklenmez.*malign katatoni/);
    assert.doesNotMatch(r.konsultasyonNotu, /derhal kesin|dantrolen/);
  }

  const antikolinerjik = ust({ serotonerjikAjan: true, belirtiler: ['kuru-sicak-deri', 'ajitasyon'] });
  assert.equal(antikolinerjik.ayiriciSirali[0].eslesen, 4);
  assert.match(antikolinerjik.konsultasyonNotu, /Öncelikli Ayırıcı Sıralama: Antikolinerjik Toksidrom/);
  assert.match(antikolinerjik.konsultasyonNotu, /İlaç Maruziyeti: Serotonerjik ilaç maruziyeti var/);
});

test('Toksidrom: NMS tedavi cumlesi maruziyetle birlikte dort bulgudan en az ikisini ister', () => {
  const bulgular = ['ates-38', 'kursun-boru-rijidite', 'yuksek-ck', 'otonomik-instabilite'];
  const tedavi = /Antipsikotiği derhal kesin|bromokriptin|dantrolen/;
  const nms = (r) => r.ayiriciSirali.find((s) => s.tablo.startsWith('Nöroleptik'));
  // Dort bulgunun butun alt kumeleri, maruziyet var/yok, katatoni taramasi pozitif/negatif
  for (let maske = 0; maske < 16; maske += 1) {
    const belirtiler = bulgular.filter((_, i) => maske & (1 << i));
    for (const dopaminAntagonisti of [true, false]) {
      for (const bfcrsSecili of [[], ['mutizm', 'stupor']]) {
        for (const ek of [[], ['yavas-baslangic', 'diyaforez', 'ajitasyon']]) {
          const r = E.degerlendirKatatoniVeToksidrom({ bfcrsSecili, dopaminAntagonisti, belirtiler: [...belirtiler, ...ek] });
          const ad = JSON.stringify({ dopaminAntagonisti, belirtiler, bfcrs: bfcrsSecili.length, ek: ek.length });
          const beklenen = dopaminAntagonisti && belirtiler.length >= 2;
          assert.equal(tedavi.test(nms(r).kritikNot), beklenen, `ekran: ${ad}`);
          assert.equal(tedavi.test(r.konsultasyonNotu), beklenen, `not: ${ad}`);
          assert.equal(
            /Tek NMS bulgusu işaretlendi.*ne dışlar.*Sonraki antipsikotik dozundan önce/.test(r.konsultasyonNotu),
            dopaminAntagonisti && belirtiler.length === 1,
            `tek bulgu: ${ad}`
          );
        }
      }
    }
  }
});

test('Lorazepam yanit testi: ajitasyon moduluyle ayni aralik ve yas tavani; veri eksik, aralik disi ve 4-5 yasta sayi yok', () => {
  const degerlendir = (yas, kilo, bfcrsSecili = ['mutizm', 'stupor']) =>
    E.degerlendirKatatoniVeToksidrom({ bfcrsSecili, belirtiler: [], yas, kilo });
  const metinler = (r) => [r.lorazepamProtokolu.join('\n'), r.konsultasyonNotu];

  for (let yas = 6; yas <= 18; yas += 0.5) {
    for (const kilo of [10, 12.5, 19.9, 20, 32, 39.9, 40, 41, 55, 79, 80, 81, 120]) {
      const ad = `${yas} yas, ${kilo} kg`;
      const tavan = yas < 12 ? 1 : 2;
      const r = degerlendir(yas, kilo);
      const ajitasyon = E.hesaplaAjitasyonDoz({ yas, kilo, etiyoloji: 'anksiyete', parenteralGecmis: 'yok' }).oneriler[0];
      assert.equal(r.lorazepamTesti.durum, 'hesaplandi', ad);
      assert.equal(r.lorazepamTesti.tavanMg, tavan, ad);
      assert.equal(ajitasyon.tavanMg, tavan, ad);
      assert.ok(ajitasyon.dozMetni.startsWith(`${r.lorazepamTesti.aralik} tek doz`), `${ad}: iki modul ayni dozu vermeli`);
      const enYuksek = Math.max(...r.lorazepamTesti.aralik.match(/\d+(?:,\d+)?/g).map((s) => Number(s.replace(',', '.'))));
      assert.ok(enYuksek <= Math.min(tavan, kilo * 0.05) + 0.005, `${ad}: ${r.lorazepamTesti.aralik}`);
      for (const metin of metinler(r)) assert.ok(metin.includes(`${r.lorazepamTesti.aralik} tek doz`), ad);
    }
  }
  assert.equal(degerlendir('9', '32').lorazepamTesti.aralik, '0,8–1 mg');
  assert.equal(degerlendir('16', '64').lorazepamTesti.aralik, '1,6–2 mg');

  for (const [durum, girdiler] of Object.entries({
    eksik: [[undefined, undefined], ['', ''], ['9', ''], ['', '32'], ['abc', '32']],
    'aralik-disi': [[3, 15], [19, 60], [9, 9], [9, 121], [0, 32]],
    uzman: [[4, 16], [5, 20], ['5,9', '24']],
  })) {
    for (const [yas, kilo] of girdiler) {
      const r = degerlendir(yas, kilo);
      assert.equal(r.lorazepamTesti.durum, durum, `${yas} yas, ${kilo} kg`);
      for (const metin of metinler(r)) assert.doesNotMatch(metin, /\d mg tek doz/, `${yas} yas, ${kilo} kg`);
    }
  }

  const pozitif = degerlendir(9, 32);
  for (const metin of metinler(pozitif)) assert.match(metin, /parenteral olanzapin/);
  assert.match(pozitif.lorazepamProtokolu.join('\n'), /negatif test katatoniyi dışlamaz/);
  assert.doesNotMatch(degerlendir(9, 32, ['mutizm']).konsultasyonNotu, /Lorazepam/i, 'Tarama esik altindaysa test dozu yazilmamali');
});

test('Haloperidol kartlari Gerson 2019 basim hatasini bildirir; hatali sayi kopyalanan nota gecmez', () => {
  for (const [etiyoloji, yas, kilo] of [['psikoz', 9, 32], ['psikoz', 16, 64], ['deliryum', 11, 45], ['deliryum', 15, 70]]) {
    const r = E.hesaplaAjitasyonDoz({ yas, kilo, etiyoloji, parenteralGecmis: 'yok' });
    const [haloperidol, digerleri] = [true, false].map((h) => r.oneriler.filter((o) => /haloperidol/i.test(o.ajan) === h));
    assert.equal(haloperidol.length, 1);
    assert.match(haloperidol[0].kaynakNotu, /0,55 mg\/kg basım hatasıdır.*0,05–0,1 mg\/kg/);
    assert.ok(digerleri.every((o) => !o.kaynakNotu));
    assert.doesNotMatch(r.konsultasyonNotu, /0,55/);
  }
});
