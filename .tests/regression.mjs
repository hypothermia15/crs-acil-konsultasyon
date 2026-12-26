// ÇRS Acil & Pediatri Konsültasyon Cep Atlası — Çevrimdışı DOM, KVKK, CSP, Erişilebilirlik ve @media print Regresyon Testi
import { parseHTML } from 'linkedom/worker';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import assert from 'node:assert/strict';

const read = (file) => readFileSync(new URL('../' + file, import.meta.url), 'utf8');

const htmlText = read('index.html');
const cssText = read('rehber.css');
const jsText = read('rehber.js');

const { window, document } = parseHTML(htmlText);
const $ = (s) => document.querySelector(s);
const all = (s) => [...document.querySelectorAll(s)];
const text = (s) => $(s).textContent.trim();

// 1. Dil, CSP, sıfır harici betik/stil, sıfır satır içi betik/olay, benzersiz id, geçerli label[for] ve KVKK PII yasağı
assert.equal(document.documentElement.getAttribute('lang'), 'tr');

const cspMeta = $('meta[http-equiv="Content-Security-Policy"]');
assert.ok(cspMeta, 'CSP meta etiketi bulunmalı');
const csp = cspMeta.getAttribute('content') || '';
assert.match(csp, /default-src 'self'/);
assert.match(csp, /script-src 'self'/);
assert.match(csp, /style-src 'self'/);
assert.match(csp, /connect-src 'none'/);
assert.match(csp, /form-action 'none'/);

for (const sc of all('script')) {
  const src = sc.getAttribute('src');
  assert.ok(src, 'Satır içi <script> etiketi olmamalı');
  assert.ok(!/^https?:\/\//i.test(src), `Harici script yasak: ${src}`);
}
for (const lnk of all('link[rel="stylesheet"]')) {
  const href = lnk.getAttribute('href') || '';
  assert.ok(!/^https?:\/\//i.test(href), `Harici stil dosyası yasak: ${href}`);
}
for (const el of all('*')) {
  for (const attr of el.getAttributeNames()) {
    assert.ok(!attr.toLowerCase().startsWith('on'), `Satır içi olay dinleyicisi yasak: ${attr}`);
    assert.notEqual(attr.toLowerCase(), 'style', `CSP style-src 'self' için satır içi style yasak: ${el.tagName}`);
  }
}

const ids = all('[id]').map((x) => x.id);
assert.equal(ids.length, new Set(ids).size, 'Tüm [id] öznitelikleri benzersiz olmalı');

for (const label of all('label[for]')) {
  const targetId = label.getAttribute('for');
  assert.ok(document.getElementById(targetId), `label[for="${targetId}"] hedefi eksik`);
}

// Sıfır hasta kimlik (ad/soyad/TC/doğum tarihi/telefon) giriş alanı kontrolü
const yasakKimlikKalibi = /(tc[_-]?kimlik|hasta[_-]?ad|soyad|dogum[_-]?tarih|telefon|eposta)/i;
for (const alan of all('input, textarea, select')) {
  const birlesik = [
    alan.id,
    alan.getAttribute('name') || '',
    alan.getAttribute('placeholder') || '',
  ].join(' ');
  assert.ok(!yasakKimlikKalibi.test(birlesik), `KVKK ihlali olabilecek alan: ${birlesik}`);
}

// LinkeDOM select ve yardımcıları
for (const el of all('select')) {
  Object.defineProperties(el, {
    selectedIndex: {
      get() {
        return Math.max(0, [...this.options].findIndex((x) => x.selected));
      },
    },
    value: {
      get() {
        return this.options[this.selectedIndex]?.value || '';
      },
      set(v) {
        for (const o of this.options) o.toggleAttribute('selected', o.value === v);
      },
    },
  });
}
window.scrollTo = window.HTMLElement.prototype.scrollIntoView = () => {};
let yazdirCagrildi = 0;
window.print = () => {
  yazdirCagrildi += 1;
};

const storageKayitlari = [];
const storageDepo = new Map([['crs_acil_ui', JSON.stringify({ tema: 'sepia', yaziBoyutu: 'normal' })]]);
const localStorage = {
  getItem(k) {
    return storageDepo.has(k) ? storageDepo.get(k) : null;
  },
  setItem(k, v) {
    storageKayitlari.push({ k, v: String(v) });
    storageDepo.set(k, String(v));
  },
  removeItem(k) {
    storageDepo.delete(k);
  },
};

const location = { hash: '#/' };
const history = {
  pushState(_, __, hash) {
    location.hash = hash;
  },
};
const navigator = {
  clipboard: {
    sonKopyalanan: '',
    async writeText(metin) {
      this.sonKopyalanan = metin;
    },
  },
};

runInNewContext(jsText, { document, window, location, history, localStorage, navigator, console });

function input(sel, val, ev = 'input') {
  const el = typeof sel === 'string' ? $(sel) : sel;
  assert.ok(el, `Alan bulunamadı: ${sel}`);
  el.value = String(val);
  el.dispatchEvent(new window.Event(ev, { bubbles: true }));
}

function check(sel, checked = true) {
  const el = typeof sel === 'string' ? $(sel) : sel;
  assert.ok(el, `Onay kutusu bulunamadı: ${sel}`);
  el.checked = checked;
  el.dispatchEvent(new window.Event('change', { bubbles: true }));
}

function go(hash) {
  location.hash = hash;
  window.dispatchEvent(new window.Event('hashchange'));
}

// 2. 8 görünüm yönlendirmesi, arama, 3 tema ve yazı boyutu kontrolü
assert.equal(document.documentElement.dataset.theme, 'sepia');

const rotalar = [
  ['#/', 'v-giris'],
  ['#/intihar-guvenlik', 'v-intihar-guvenlik'],
  ['#/akut-ajitasyon', 'v-akut-ajitasyon'],
  ['#/katatoni-toksidrom', 'v-katatoni-toksidrom'],
  ['#/yeme-refeeding', 'v-yeme-refeeding'],
  ['#/pusula', 'v-pusula'],
  ['#/test', 'v-test'],
  ['#/kaynakca', 'v-kaynakca'],
];
for (const [hash, viewId] of rotalar) {
  go(hash);
  assert.equal($('.view.aktif')?.id, viewId, `Rota başarısız: ${hash}`);
}

// Arama kontrolü
for (const [sorgu, beklenenView] of [
  ['Stanley', 'v-intihar-guvenlik'],
  ['BETA', 'v-akut-ajitasyon'],
  ['Bush', 'v-katatoni-toksidrom'],
  ['Neyzi', 'v-yeme-refeeding'],
]) {
  input('#ara', sorgu);
  const ilkSonuc = $('#ara-sonuc button');
  assert.ok(ilkSonuc, `Arama sonucu bulunamadı: ${sorgu}`);
  ilkSonuc.click();
  assert.equal($('.view.aktif')?.id, beklenenView, `Arama yönlendirmesi hatalı: ${sorgu}`);
  assert.equal($('#ara-sonuc').hidden, true);
}

// Tema ve yazı boyutu yalnızca crs_acil_ui anahtarına yazmalı
$('[data-tema-sec="dark"]').click();
assert.equal(document.documentElement.dataset.theme, 'dark');
$('[data-tema-sec="light"]').click();
assert.equal(document.documentElement.dataset.theme, 'light');
$('#yazi-buyut').click();
assert.equal(document.documentElement.dataset.fontSize, 'lg');
$('#yazi-kucult').click();
assert.equal(document.documentElement.dataset.fontSize, 'md');

// 3. KVKK sıfır kalıcılık testi + 4 modül etkileşim ve konsültasyon notları
const uiKayitSayisiOnce = storageKayitlari.length;

// Finding #2: Türkçe virgüllü ondalıkların ("35,4") tarayıcı tarafından silinmemesi için type="number" kullanılmamalı
assert.equal(
  all('input[type="number"]').length,
  0,
  'Klinik sayısal alanlar tarayıcı yerel ayar bağımsızlığı için type="text" + inputmode kullanmalı'
);

// Modül 1: İntihar & Stanley-Brown Güvenlik Planı
go('#/intihar-guvenlik');
// Finding #5: Tarama öncesi sahte negatif onay ve geçmiş zamanlı araç kısıtlama metni olmamalı
assert.doesNotMatch(text('#ig-konsultasyon-notu'), /kırmızı bayrağı saptanmadı/i);
assert.match(text('#yazdir-adim-6'), /☐/);

input('#ig-nssi', 'evet', 'change');
assert.match(text('#ig-triyaj-sonuc'), /TARAMA EKSİK/);
input('#ig-aktif-plan', 'evet', 'change');
assert.match(text('#ig-triyaj-sonuc'), /1:1|Yataklı/i);

input('#sp-uyari', 'Odaya kapanma ve uyku bozukluğu');
input('#sp-icsel', '10 dakika tempolu yürüyüş ve nefes egzersizi');
input('#sp-sosyal', 'Salonda aileyle oturma');
input('#sp-eriskin', 'Anne / Baba ve Okul Psikolojik Danışmanı');
check('#ak-ilac', true);
check('#ak-kesici', true);

assert.match(text('#yazdir-guvenlik-plani'), /Odaya kapanma ve uyku bozukluğu/);
assert.match(text('#yazdir-guvenlik-plani'), /kilitli dolaba/);
assert.match(text('#ig-konsultasyon-notu'), /Stanley–Brown 6 Adımlı Güvenlik Planı/);

$('#sp-yazdir-btn').click();
assert.equal(yazdirCagrildi, 1, 'Yazdır düğmesi window.print() çağırmalı');

// Modül 2: Akut Ajitasyon (10 yaş, 55 kg -> çocuk tavanı; 4 yaş -> ilaçsız kilit)
go('#/akut-ajitasyon');
input('#aj-yas', '10');
input('#aj-kilo', '55');
input('#aj-etiyoloji', 'psikoz', 'change');
assert.match(text('#aj-doz-sonuc'), /2,5 mg/);
assert.match(text('#aj-doz-sonuc'), /KESİNLİKLE/i);
assert.match(text('#aj-konsultasyon-notu'), /6-11/);

input('#aj-yas', '4');
assert.match(text('#aj-doz-sonuc'), /4–5 yaş grubunda otomatik akut farmakoterapi dozu hesaplanmaz/);

// Modül 3: Katatoni & Toksidrom
go('#/katatoni-toksidrom');
check('[data-bfcrs="mutizm"]', true);
check('[data-bfcrs="stupor"]', true);
check('[data-bfcrs="postur-alma"]', true);
assert.match(text('#kt-lorazepam-kutu'), /antipsikotikleri/i);
for (const [yas, kilo, beklenen] of [['', '', /doz hesaplanmadı|yaş ve ağırlığı girin/], ['9', '32', /0,8–1 mg tek doz/], ['16', '64', /1,6–2 mg tek doz/], ['5', '20', /4–5 yaşta otomatik doz gösterilmez/]]) {
  input('#kt-yas', yas);
  input('#kt-kilo', kilo);
  for (const alan of ['#kt-lorazepam-kutu', '#kt-konsultasyon-notu']) assert.match(text(alan), beklenen, `${alan}: ${yas} yaş, ${kilo} kg`);
}
assert.doesNotMatch(text('#kt-konsultasyon-notu'), /Serotonin Sendromu/i);
check('#kt-serotonerjik', true);
for (const alan of ['#kt-konsultasyon-notu', '#kt-ayirici-sonuc']) {
  assert.doesNotMatch(text(alan), /derhal kesin|siproheptadin/i, `Yalnızca ilaç maruziyeti tedavi önermemeli: ${alan}`);
  assert.match(text(alan), /Serotonerjik ilaç maruziyeti var/);
}
assert.match(text('#kt-konsultasyon-notu'), /Birincil Katatoni Yaklaşımı/);
check('[data-toksidrom-belirti="induklenebilir-klonus"]', true);
check('[data-toksidrom-belirti="diyaforez"]', true);
assert.match(text('#kt-ayirici-sonuc'), /Serotonin Sendromu/);
assert.match(text('#kt-konsultasyon-notu'), /Öncelikli Ayırıcı Sıralama: Serotonin Sendromu.*siproheptadin/);
assert.match(text('#kt-konsultasyon-notu'), /3\/14/);
check('#kt-serotonerjik', false);
check('[data-toksidrom-belirti="induklenebilir-klonus"]', false);
check('[data-toksidrom-belirti="diyaforez"]', false);
check('#kt-dopamin', true);
check('[data-toksidrom-belirti="ates-38"]', true);
for (const alan of ['#kt-konsultasyon-notu', '#kt-ayirici-sonuc']) {
  assert.match(text(alan), /Tek NMS bulgusu işaretlendi/);
  assert.doesNotMatch(text(alan), /derhal kesin|dantrolen/i, `Tek NMS bulgusu tedavi önermemeli: ${alan}`);
}
check('[data-toksidrom-belirti="kursun-boru-rijidite"]', true);
assert.match(text('#kt-konsultasyon-notu'), /Öncelikli Ayırıcı Sıralama: Nöroleptik Malign Sendrom.*derhal kesin.*dantrolen/);

// Modül 4: Yeme Bozukluğu & Refeeding (Finding #1 & #3)
go('#/yeme-refeeding');
assert.equal($('#yb-boy').value, '', 'Boy alanı ön-dolgulu sahte değer içermemeli');
assert.equal($('#yb-kilo').value, '', 'Ağırlık alanı ön-dolgulu sahte değer içermemeli');
assert.doesNotMatch(text('#yb-konsultasyon-notu'), /79,9/);

input('#yb-kh', '70');
assert.match(text('#yb-triyaj-sonuc'), /Eksik Ölçümler Değerlendirilmedi/i);
assert.ok($('#yb-triyaj-sonuc').classList.contains('seviye-sari'));
assert.doesNotMatch(text('#yb-triyaj-sonuc h4'), /Ayaktan İzlem/i);
$('#yb-temizle').click();
input('#yb-ort-diyastolik', '12');
assert.match(text('#yb-triyaj-sonuc'), /Ortostatik diyastolik KB düşüşü/i);
assert.match(text('#yb-konsultasyon-notu'), /Ortostatik diyastolik KB düşüşü/i);
assert.ok($('#yb-triyaj-sonuc').classList.contains('seviye-kirmizi'));
$('#yb-temizle').click();
assert.equal($('#yb-ort-diyastolik').value, '');
assert.doesNotMatch(text('#yb-triyaj-sonuc'), /Ortostatik diyastolik KB düşüşü/i);

input('#yb-dogrudan-mbmi', '66');
assert.match(text('#yb-triyaj-sonuc'), /Tıbbi Risk Uyarısı/i);
assert.match(text('#yb-triyaj-sonuc'), /YÜKSEK RİSK/i);

input('#yb-sicaklik', '354');
assert.ok($('#yb-triyaj-sonuc').classList.contains('seviye-kirmizi'), 'Hatalı sıcaklık %mBMI uyarısını gizlememeli');
assert.doesNotMatch(text('#yb-triyaj-sonuc'), /Kırmızı Bayrağı Saptanmadı/i);

$('#yb-temizle').click();
assert.equal($('#yb-boy').value, '');
assert.equal($('#yb-kilo').value, '');
assert.equal($('#yb-dogrudan-mbmi').value, '');

input('#yb-yas', '15');
input('#yb-boy', '160');
input('#yb-kilo', '36');
input('#yb-kh', '44');
input('#yb-sicaklik', '35,2');
assert.match(text('#yb-triyaj-sonuc'), /Tıbbi Risk Uyarısı|YÜKSEK/i);
assert.match(text('#yb-konsultasyon-notu'), /Neyzi ve ark\. 2015/);
assert.match(text('#yb-konsultasyon-notu'), /tiamin/i);

// Hiçbir klinik etkileşim localStorage.setItem tetiklememiş olmalı!
assert.equal(
  storageKayitlari.length,
  uiKayitSayisiOnce,
  'Klinik form alanları localStorage.setItem çağrısı yapmamalı'
);
for (const kayit of storageKayitlari) {
  assert.equal(kayit.k, 'crs_acil_ui', 'Yalnızca crs_acil_ui anahtarına izin verilir');
  const parsed = JSON.parse(kayit.v);
  assert.deepEqual(Object.keys(parsed).sort(), ['tema', 'yaziBoyutu']);
  assert.ok(!/Odaya kapanma|55|35,2|mutizm/i.test(kayit.v));
}

// 4. @media print A4 Güvenlik Planı, prefers-reduced-motion ve koyu tema .cip:hover kontrastı (Finding #7)
assert.match(cssText, /@media\s+print/);
assert.match(cssText, /\.ust[\s\S]*display:\s*none\s*!important/);
assert.match(cssText, /#ffffff/i);
assert.match(cssText, /#000000/i);
assert.match(cssText, /prefers-reduced-motion:\s*reduce/);
assert.match(cssText, /data-theme="dark"\][\s\S]*\.cip:hover/);
const yazdirMetin = text('#yazdir-guvenlik-plani');
for (const zorunluImza of ['Tarih', 'Genç', 'Bakımveren', 'Hekim']) {
  assert.ok(yazdirMetin.includes(zorunluImza), `Baskı sayfasında el yazısı satırı eksik: ${zorunluImza}`);
}

// 5. Triyaj Pusulası (6 senaryo), 12 Nöbet Vakası (12/12, sıfır localStorage), 26 DOI ve README English Summary (Finding #8)
const readmeText = read('README.md');
assert.match(readmeText, /## English Summary/);
assert.match(readmeText, /actions\/workflows\/dogrulama\.yml\/badge\.svg/);
assert.match(readmeText, /actions\/workflows\/doi-kontrol\.yml\/badge\.svg/);

go('#/pusula');
const pusulaDugmeleri = all('[data-pusula-hedef]');
assert.equal(pusulaDugmeleri.length, 6, 'Triyaj pusulasında 6 acil başvuru senaryosu olmalı');
for (const btn of pusulaDugmeleri) {
  const hedef = btn.getAttribute('data-pusula-hedef');
  go('#/pusula');
  btn.click();
  assert.equal($('.view.aktif')?.id, 'v-' + hedef);
}

go('#/test');
const soruKartlari = all('[data-vaka-id]');
assert.equal(soruKartlari.length, 12, '12 nöbet vakası render edilmeli');
globalThis.CRSAcil?.VAKA_SORULARI_12 || [];
soruKartlari.forEach((kart) => {
  const dogruBtn = kart.querySelector('[data-dogru="1"]');
  assert.ok(dogruBtn, `Vaka için doğru seçenek bulunamadı: ${kart.dataset.vakaId}`);
  dogruBtn.click();
});
assert.match(text('#test-skor'), /12\s*\/\s*12/);
assert.equal(storageKayitlari.length, uiKayitSayisiOnce, 'Vaka yanıtları localStorage içine yazılmamalı');

go('#/kaynakca');
const doiLinkleri = all('#v-kaynakca a[href^="https://doi.org/10."]:not([data-duzeltme])');
const benzersizDoiler = new Set(doiLinkleri.map((a) => a.getAttribute('href')));
assert.equal(benzersizDoiler.size, 26, 'Kaynakça görünümünde 26 benzersiz https://doi.org/10... bağlantısı olmalı');
assert.equal($('#k-gerson2019 a[data-duzeltme]').getAttribute('href'), 'https://doi.org/10.5811/westjem.2019.4.44160', 'Gerson 2019 dergi düzeltmesi kaynakçada görünmeli');

// Kontrol listesindeki bilinmeyenler, uyarı önceliği ve sıfırlama
$('#ig-temizle').click();
assert.equal(all('[data-intihar-bayrak]').length, 10);
for (const el of all('[data-intihar-bayrak]')) {
  assert.equal(el.value, '');
  input(el, 'hayir', 'change');
}
assert.match(text('#ig-triyaj-sonuc'), /KLİNİK DEĞERLENDİRME/);
input('#ig-simdi', '', 'change');
assert.match(text('#ig-triyaj-sonuc'), /TARAMA EKSİK/);
input('#ig-simdi', 'evet', 'change');
assert.match(text('#ig-konsultasyon-notu'), /Yalnız bırakmayın/);

$('#aj-temizle').click();
input('#aj-yas', '16');
input('#aj-kilo', '50');
assert.match(text('#aj-doz-sonuc'), /etiyolojisini seçin/);
input('#aj-etiyoloji', 'psikoz', 'change');
assert.match(text('#aj-doz-sonuc'), /GÜVENLİK KİLİDİ/);
input('#aj-gecmis', 'yok', 'change');
assert.match(text('#aj-konsultasyon-notu'), /Olanzapin \(PO \/ ODT \/ İM/);
assert.match(text('#aj-doz-sonuc'), /0,55 mg\/kg basım hatasıdır/);
assert.doesNotMatch(text('#aj-konsultasyon-notu'), /0,55/, 'Kaynak uyarısı hasta notuna geçmemeli');
input('#aj-gecmis', 'bzd', 'change');
assert.doesNotMatch(text('#aj-konsultasyon-notu'), /Olanzapin \(PO \/ ODT \/ İM/);
$('#aj-temizle').click();
assert.equal($('#aj-gecmis').value, '');
assert.doesNotMatch(text('#aj-konsultasyon-notu'), /Olanzapin/);

$('#kt-temizle').click();
assert.equal($('#kt-yas').value + $('#kt-kilo').value, '', 'Sıfırlama yaş ve ağırlığı temizlemeli');
assert.doesNotMatch(text('#kt-konsultasyon-notu'), /Lorazepam/i);

$('#yb-temizle').click();
input('#yb-boy', '1,6');
input('#yb-kh', '38');
for (const id of ['#yb-triyaj-sonuc', '#yb-konsultasyon-notu']) {
  assert.match(text(id), /bradikardi/);
  assert.match(text(id), /Boy/);
}
assert.ok($('#yb-triyaj-sonuc').classList.contains('seviye-kirmizi'));

// Aynı kökendeki başka uygulamaların önbellekleri korunur.
const handlers = {};
const silinenler = [];
let aktif;
const self = {
  addEventListener: (ad, fn) => { handlers[ad] = fn; },
  clients: { claim() {} }, skipWaiting() {},
  registration: { scope: 'https://example.org/crs-acil-konsultasyon/' },
};
const caches = {
  open: async key => { aktif = key; return { addAll: async () => {} }; },
  keys: async () => [aktif, 'diger-proje-v1', 'crs-acil-konsultasyon-eski'],
  delete: async key => silinenler.push(key),
};
runInNewContext(read('sw.js'), { self, caches, URL });
for (const ad of ['install', 'activate']) {
  await new Promise((resolve) => handlers[ad]({ waitUntil: resolve }));
}
assert.deepEqual(silinenler, ['crs-acil-konsultasyon-eski']);
handlers.fetch({ request: { method: 'GET', url: 'https://example.org/baska/rehber.js' },
  respondWith() { assert.fail('Kapsam dışı istek'); } });

console.log('REGRESSION_OK: 8 rota, KVKK sifir-kalicilik, @media print A4, 6 pusula, 12/12 vaka, 26/26 DOI');
