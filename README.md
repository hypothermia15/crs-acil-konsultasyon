# ÇRS Acil & Pediatri Konsültasyon Cep Atlası

[![Regresyon ve Klinik Motor Doğrulaması](https://github.com/hypothermia15/crs-acil-konsultasyon/actions/workflows/dogrulama.yml/badge.svg)](https://github.com/hypothermia15/crs-acil-konsultasyon/actions/workflows/dogrulama.yml)
[![Haftalık DOI Doğrulaması](https://github.com/hypothermia15/crs-acil-konsultasyon/actions/workflows/doi-kontrol.yml/badge.svg)](https://github.com/hypothermia15/crs-acil-konsultasyon/actions/workflows/doi-kontrol.yml)
[![Canlı Atlas](https://img.shields.io/badge/Canl%C4%B1_Atlas-hypothermia15.github.io-273ba8?style=flat-square)](https://hypothermia15.github.io/crs-acil-konsultasyon/)
[![KVKK](https://img.shields.io/badge/Hasta_Verisi_Kayd%C4%B1-%250_S%C4%B1f%C4%B1r_Kal%C4%B1c%C4%B1l%C4%B1k-1f6b3e?style=flat-square)](#kvkk-ve-veri-mahremiyeti)
[![Lisans: CC BY-NC-SA 4.0](https://img.shields.io/badge/Lisans-CC_BY--NC--SA_4.0-7d5609?style=flat-square)](./LICENSE)

**Hazırlayan:** Doç. Dr. Miraç Barış Usta — Ondokuz Mayıs Üniversitesi Tıp Fakültesi, Çocuk ve Ergen Ruh Sağlığı ve Hastalıkları Anabilim Dalı ([ORCID: 0000-0002-1573-3165](https://orcid.org/0000-0002-1573-3165))

![ÇRS Acil & Pediatri Konsültasyon Cep Atlası Kapak Levhası](./kapak.jpg)

Çocuk Acil ve Pediatri servislerinde nöbetçi asistanlar, pediatri hekimleri, uzmanlar ve tıp fakültesi intörnleri için geliştirilmiş; **%100 tarayıcı içinde ve internetsiz (çevrimdışı PWA) çalışan**, **hiçbir hasta verisi kaydetmeyen** yatak başı konsültasyon karar destek ve eğitim atlası.

> **Canlı Erişim:** [https://hypothermia15.github.io/crs-acil-konsultasyon/](https://hypothermia15.github.io/crs-acil-konsultasyon/)

---

## Klinik Modüller

1. **Öz Kıyım Riski Triyajı & A4 Kişisel Güvenlik Planı (`#/intihar-guvenlik`)**
   - ASQ ve C-SSRS ilkeleriyle **1:1 güvenli gözlem / yataklı ÇRS koruması** gerektiren kırmızı bayrakları öz kıyım niyetsiz kendine zarar verme (NSSI) tablosundan ayırır.
   - **Stanley–Brown 6 Adımlı Kişisel Güvenlik Planı** oluşturucusu, tek tıkla **tek sayfa siyah-beyaz A4 hasta/aile teslim formu** (`@media print`) ve kopyalanabilir acil konsültasyon notu üretir.
2. **Pediatrik Akut Ajitasyon & Project BETA Protokolü (`#/akut-ajitasyon`)**
   - İlk 60 saniyede organik nedenler ve OSB/ZY çocukta ifade edilemeyen gizli ağrı taraması + Project BETA sözel/duyusal yatıştırma adımları.
   - Yaş ve ağırlık kademeli güvenlik sınırları (**4–5 yaş ilaçsız güvenlik kilidi**, **6–11 yaş çocuk tek doz tavanları**, **12–18 yaş ergen tek doz tavanları**) ve parenteral olanzapin + parenteral benzodiazepin kontrendikasyon kilidi.
3. **Pediatrik Katatoni (BFCRS), NMS, Serotonin Sendromu & Ensefalit (`#/katatoni-toksidrom`)**
   - **Bush–Francis 14 maddelik tarama**, katatonide D2 antagonisti/antipsikotik kaçınma uyarısı ve `0–15–30–60. dk` **yaşa ve ağırlığa göre dozlanan lorazepam yanıt testi (challenge)** protokolü.
   - **Hunter** Serotonin Toksisitesi ölçütleri, **Gurrera** NMS konsensüsü, Antikolinerjik toksidrom ve **CAPD / Graus 2016 Anti-NMDAR otoimmün ensefaliti** 4'lü ayırıcı tanı matrisi.
4. **Yeme Bozukluğu Tıbbi Yatış & Refeeding Sendromu Triyajı (`#/yeme-refeeding`)**
   - **Neyzi ve ark. 2015 (Türk çocukları 50. persentil — varsayılan)** ve **CDC 2000** medyan BKİ tablolarına göre `8–18 yaş` `%mBMI` hesaplayıcısı.
   - **AAP 2021 / SAHM 2022** fizyolojik yatış eşikleri ile **ASPEN 2020 / StRONG RKÇ (Garber 2021)** ilk 72 saat tiamin ve elektrolit/fosfor izlem protokolü.
5. **Eğitim & Doğrulama Araçları:** 30 Saniyelik Triyaj Pusulası (`#/pusula`), 12 Nöbet Vakası Simülasyonu (`#/test`) ve tamamı Crossref doğrulanmış **26 Hakemli Kaynakça** (`#/kaynakca`).

---

## Klinik güvenlik kontrolleri

- Öz kıyım kontrol listesinde yanıtsız alanlar negatif sayılmaz. Güncel düşünce acil uyarı üretir. Liste otomatik taburculuk veya ayaktan izlem önermez. [NIMH acil servis değerlendirme rehberi](https://www.nimh.nih.gov/research/research-conducted-at-nimh/asq-toolkit-materials/youth-ed/youth-emergency-department-brief-suicide-safety-assessment-guide)
- Etiyoloji seçilmeden doz gösterilmez. OSB dalında risperidon için [Gerson ve ark., 2019, Tablo 2](https://doi.org/10.5811/westjem.2019.1.41344) aralıklarının kesişimi kullanılır. Kesişim yoksa hesaplama durur. Bu kesişim ve içe yuvarlama atlasın ihtiyati uygulama tercihleridir.
- Son iki saatte parenteral olanzapin veya benzodiazepin uygulaması dışlanamıyorsa her iki ilacın parenteral seçenekleri gizlenir. Bu süre atlasın gösterim kuralıdır. Süre dolması ya da oral seçeneğin görünmesi güvenlik onayı sağlamaz. Her yeni olguda formu sıfırlayın.
- Katatonide lorazepam yanıt testi, ajitasyon modülüyle aynı aralığı ve yaş tavanlarını kullanır: 0,025–0,05 mg/kg; 6–11 yaşta en çok 1 mg, 12–18 yaşta en çok 2 mg. Yaş ya da ağırlık eksik veya aralık dışıysa ve 4–5 yaşta sayı gösterilmez. Çocuklarda en uygun test dozu henüz belirlenmemiştir ([Luccarelli ve ark., 2024](https://doi.org/10.1016/j.schres.2024.07.004)). [APA kaynak belgesi (2025)](https://www.psychiatry.org/getattachment/bd1b5149-2c2e-472c-8fa9-1e5e79aeb4d5/Resource-Document-on-Catatonia.pdf) çocuğa 1 mg, [Vanderbilt Çocuk Hastanesi protokolü (2025)](https://www.vumc.org/childrens-quality-safety/sites/default/files/public_files/Catatonia-CPG_11.2025.pdf) ağırlığa göre en çok 2 mg verir. Aralık ve tavanlar atlasın ihtiyati gösterim sınırıdır.
- Gerson 2019 Tablo 2’nin ilk baskısındaki haloperidol 0,55 mg/kg basım hatasıdır; dergi dozu 0,05–0,1 mg/kg olarak [düzeltti](https://doi.org/10.5811/westjem.2019.4.44160). Haloperidol kartları okuru bu hataya karşı uyarır.
- Toksidrom sıralamasında bir tablo ancak kendine özgü en az bir klinik bulgu işaretliyse öne alınır. İlaç maruziyeti, başlangıç hızı, terleme ve ajitasyon tek başına sıralama ya da tedavi önerisi üretmez. Serotonin sendromunun tedavi cümlesi yalnızca [Hunter kuralı](https://doi.org/10.1093/qjmed/hcg109) karşılandığında, NMS’ninki yalnızca dopamin antagonisti maruziyeti veya dopaminerjik ilacın kesilmesiyle birlikte ateş, rijidite, CK yüksekliği ve otonomik instabiliteden en az ikisi işaretlendiğinde yazılır ([Gurrera ve ark., 2011](https://doi.org/10.4088/JCP.10m06438) uzlaşı ölçütleri); ölçütün karşılanmaması tabloyu dışlamaz. Puanlama ve iki bulgu eşiği atlasın gösterim kuralıdır; doğrulanmış bir ölçek ya da kesme noktası değildir.
- Hatalı ölçümler diğer geçerli verilerle saptanan tıbbi uyarıları gizlemez.

## KVKK ve Veri Mahremiyeti

- Uygulamada **hasta adı, soyadı, T.C. kimlik numarası, doğum tarihi veya telefon numarası** isteyen hiçbir alan bulunmaz; basılı A4 güvenlik planındaki isim ve imzalar yalnızca kağıt çıktı alındıktan sonra el yazısıyla doldurulur.
- `localStorage` yalnızca okuma teması (`light` / `sepia` / `dark`) ve yazı boyutu (`crs_acil_ui`) bilgisini tutar; klinik seçimler, ölçüm değerleri ve vaka yanıtları sekme kapandığında bellekten silinir.
- Sıkı `Content-Security-Policy` (`connect-src 'none'; script-src 'self'; style-src 'self'; form-action 'none'`) dış ağa veri çıkışını tarayıcı düzeyinde kapatır.

---

## Klinik Sorumluluk Sınırı

Bu yazılım yalnızca tıp hekimleri ve tıp eğitimi alan sağlık profesyonelleri için kanıta dayalı eğitim ve karar destek aracı olarak hazırlanmıştır. Tanı, yatış, taburculuk ve ilaç/doz kararları hastayı muayene eden hekimin klinik değerlendirmesine, güncel Kısa Ürün Bilgisi (KÜB) kontrollerine ve kurum içi uzman konsültasyonuna dayanır.

---

## English Summary

**CAP Emergency & Pediatric Consultation Pocket Atlas (`crs-acil-konsultasyon`)** is an open-source, zero-data, offline-capable clinical decision-support and resident training atlas authored by **Assoc. Prof. Miraç Barış Usta, MD** (Ondokuz Mayıs University Faculty of Medicine, Department of Child and Adolescent Psychiatry, Samsun, Türkiye).

- **Clinical Coverage:** (1) ASQ / C-SSRS suicide-risk red-flag triage with a single-page monochrome A4 printable **Stanley–Brown 6-Step Personal Safety Plan** (`@media print`); (2) **Project BETA** pediatric acute agitation management with age-stratified single-dose ceilings (`4–5 y` non-pharmacological lock, `6–11 y` child ceilings, `12–18 y` adolescent ceilings) and contraindication guards; (3) **Bush–Francis (BFCRS)** 14-item catatonia screening, age- and weight-based lorazepam challenge protocol, and 4-way differential comparator (**Hunter** Serotonin Toxicity, **Gurrera** NMS, Anticholinergic Toxidrome, and **CAPD / Graus 2016 Anti-NMDAR encephalitis**); and (4) Restrictive eating-disorder medical hospitalization & refeeding syndrome triage supporting both **Neyzi et al. 2015 (Turkish reference)** and **CDC 2000** median BMI percentiles alongside **AAP 2021 / SAHM 2022 / ASPEN 2020 / StRONG RCT** protocols, plus 12 night-shift case simulations and **26 Crossref-verified DOIs**.
- **Privacy by Design (KVKK / GDPR):** Zero backend, zero cookies, strict CSP (`connect-src 'none'`), zero patient-identifying fields, and zero clinical persistence in `localStorage`.

## Atıf ve Lisans

Bu çalışma **Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International ([CC BY-NC-SA 4.0](./LICENSE))** lisansı ile açık erişime sunulmuştur. Akademik atıf metaverisi için [`CITATION.cff`](./CITATION.cff) dosyasını kullanabilirsiniz.
