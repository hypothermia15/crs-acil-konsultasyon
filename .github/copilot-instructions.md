# GitHub Copilot Yönergeleri — ÇRS Acil & Pediatri Konsültasyon Cep Atlası

Bu depo, Doç. Dr. Miraç Barış Usta (Ondokuz Mayıs Üniversitesi Tıp Fakültesi, Çocuk ve Ergen Ruh Sağlığı ve Hastalıkları AD) tarafından yürütülen, **%100 istemci taraflı, sıfır hasta verisi kaydeden (KVKK uyumlu) ve çevrimdışı çalışan** pediatrik acil psikiyatri konsültasyon ve eğitim atlasıdır.

## Değişmez Klinik ve Teknik İlkeler

1. **KVKK Sıfır-Kalıcılık Kuralı:**
   - Uygulamaya asla hasta adı, soyadı, T.C. kimlik numarası, doğum tarihi, telefon numarası veya e-posta isteyen form alanı eklemeyin.
   - `localStorage` yalnızca `crs_acil_ui` anahtarı altında `{ tema, yaziBoyutu }` arayüz tercihini saklayabilir; hiçbir klinik seçim, ölçüm, güvenlik planı metni veya vaka yanıtı depolanamaz.
2. **Sıkı CSP ve Çevrimdışı Bağımsızlık:**
   - Harici CDN (`script`, Google Fonts veya harici CSS), satır içi `<script>`, satır içi `on*=` olay dinleyicisi ve satır içi `style="..."` özniteliği yasaktır (`Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self'; connect-src 'none'; form-action 'none'`).
3. **Pediatrik Doz ve Klinik Güvenlik Sınırları:**
   - **4–5 yaş** grubunda otomatik akut ajitasyon farmakoterapisi hesaplanmaz (`farmakoterapiUygun: false`).
   - **6–11 yaş** çocuk tek doz tavanları ile **12–18 yaş** ergen tek doz tavanları ayrı tutulur; yüksek kilolu çocukta erişkin tavanına taşma engellenir.
   - Parenteral olanzapin ile parenteral benzodiazepin eşzamanlı / yakın zamanlı kombinasyon kontrendikasyonu, katatonide D2 antagonisti/antipsikotik kaçınma uyarısı ve pediatrik deliryumda benzodiazepin/antikolinerjik kaçınma kuralları korunmalıdır.
   - Boş form girdileri `parseKlinikSayi()` tarafından `null` döndürmeli, asla `0` sayısına zorlanarak sahte bradikardi/hipotermi üretmemelidir.
4. **Akademik Kaynakça ve Doğrulama:**
   - Yalnızca `doi.org` üzerinde çözümlenen gerçek hakemli DOI bağlantıları eklenebilir; uydurma kaynak yasaktır.
   - Her değişiklikten sonra `node --check rehber.js && node --check sw.js && node --test .tests/engine.test.mjs && node .tests/regression.mjs` yeşil geçmelidir.
   - `LICENSE` (`CC-BY-NC-SA-4.0`) dosyasına dokunulmaz.
