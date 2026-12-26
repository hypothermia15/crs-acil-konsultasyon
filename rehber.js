/* ÇRS Acil & Pediatri Konsültasyon Cep Atlası — Doç. Dr. Miraç Barış Usta (OMÜ Tıp ÇRS)
   %100 istemci taraflı, sıfır hasta verisi kaydeden (KVKK uyumlu) klinik karar destek ve eğitim motoru.
   Lisans: CC BY-NC-SA 4.0 */
(function () {
  'use strict';

  const NEYZI_2015 = {
    erkek: { 8: 16.1, 9: 16.5, 10: 17.1, 11: 18.2, 12: 19.3, 13: 19.9, 14: 20.5, 15: 21.2, 16: 21.9, 17: 22.5, 18: 23.1 },
    kiz: { 8: 15.9, 9: 16.4, 10: 17.1, 11: 18.0, 12: 19.0, 13: 19.9, 14: 20.6, 15: 21.0, 16: 21.2, 17: 21.5, 18: 21.8 },
  };

  const CDC_2000 = {
    erkek: { 8: 15.77, 9: 16.15, 10: 16.62, 11: 17.18, 12: 17.79, 13: 18.44, 14: 19.13, 15: 19.83, 16: 20.53, 17: 21.21, 18: 21.87 },
    kiz: { 8: 15.81, 9: 16.28, 10: 16.84, 11: 17.44, 12: 18.07, 13: 18.71, 14: 19.33, 15: 19.91, 16: 20.43, 17: 20.89, 18: 21.26 },
  };

  const BFCRS_TARAMA_14 = [
    { id: 'stupor', ad: '1. Hareketsizlik / Stupor', ipucu: 'Aşırı hipoaktivite; uyaranlara minimal motor yanıt veya yanıtsızlık.' },
    { id: 'mutizm', ad: '2. Mutizm', ipucu: 'Sözel yanıt yokluğu veya anlaşılmaz fısıltı (<20 sözcük/5 dk; afazi dışı).' },
    { id: 'dik-bakma', ad: '3. Dik Bakma (Staring)', ipucu: 'Sabit bakış, çevresel görsel taramanın ve göz kırpmanın azalması.' },
    { id: 'postur-alma', ad: '4. Postür Alma / Katalepsi', ipucu: 'Sıradan veya tuhaf duruşu yerçekimine karşı uzun süre koruma (>1 dk).' },
    { id: 'yuz-burusturma', ad: '5. Yüz Buruşturma (Grimacing)', ipucu: 'Nedensiz tuhaf fasiyal ifade veya kasılmanın sürdürülmesi.' },
    { id: 'ekopraksi', ad: '6. Ekopraksi / Ekolali', ipucu: 'Muayene edenin hareketlerini veya sözlerini otomatik kopyalama.' },
    { id: 'stereotipi', ad: '7. Stereotipi', ipucu: 'Amaca yönelik olmayan, tekrarlayıcı motor hareketler (bazal OSB düzeyinden akut artış).' },
    { id: 'manyerizm', ad: '8. Manyerizm', ipucu: 'Amaca yönelik olağan hareketlerin abartılı, tuhaf veya karikatürize yapılması.' },
    { id: 'verbijerasyon', ad: '9. Verbijerasyon', ipucu: 'Kalıplaşmış cümle veya sözcük öbeklerinin bozuk plak gibi tekrarı.' },
    { id: 'rijidite', ad: '10. Rijidite', ipucu: 'Pasif harekete direnç (dişli çark veya distoni olmaksızın kas tonusu artışı).' },
    { id: 'negativizm', ad: '11. Negativizm (Gegenhalten)', ipucu: 'Yönergelere/harekete eşit güçte otomatik direnç veya tam tersini yapma.' },
    { id: 'balmumu', ad: '12. Balmumu Esnekliği (Waxy Flexibility)', ipucu: 'Yeniden konumlandırılan ekstremitede başlangıçta hafif direnç ardından yeni pozisyonu koruma.' },
    { id: 'geri-cekilme', ad: '13. Geri Çekilme (Yememe / İçmeme)', ipucu: 'Göz temasından kaçınma, oral besin/sıvı alımını reddetme (>24 saat).' },
    { id: 'heyecan', ad: '14. Katatonik Eksitasyon / İmpulsivite', ipucu: 'Dış uyaranla açıklanamayan, amaçsız ve ani motor taşkınlık dönemleri.' },
  ];

  const ARAC_KISITLAMA_ETIKET = {
    'ilac-kilitli': 'Evdeki tüm reçeteli ve reçetesiz ilaçlar (parasetamol, NSAİİ, psikotroplar dahil) kilitli dolaba alındı / tek sorumlu erişkine devredildi.',
    'kesici-kaldirildi': 'Kesici-delici aletler, jilet, halat/ip ve tarım-temizlik kimyasalları güvenli biçimde uzaklaştırıldı.',
    'silah-cikarildi': 'Evde ateşli silah varsa ev dışına çıkarıldı veya mühimmattan ayrı kilitli kasaya alındı.',
    'pencere-balkon': 'Yüksek kat pencere/balkon kilitleri ve yalnız kalmama / oda kapısı güvenliği sağlandı.',
  };

  const KAYNAKCA = [
    { id: 'k-stanley2012', doi: '10.1016/j.cbpra.2011.01.001', modul: 'intihar-guvenlik', atif: 'Stanley B, Brown GK (2012). Safety Planning Intervention: A Brief Intervention to Mitigate Suicide Risk. Cognitive and Behavioral Practice, 19(2), 256–264.' },
    { id: 'k-posner2011', doi: '10.1176/appi.ajp.2011.10111704', modul: 'intihar-guvenlik', atif: 'Posner K, Brown GK, Stanley B, et al. (2011). The Columbia–Suicide Severity Rating Scale (C-SSRS): Initial Validity and Internal Consistency Findings. Am J Psychiatry, 168(12), 1266–1277.' },
    { id: 'k-stanley2018', doi: '10.1001/jamapsychiatry.2018.1776', modul: 'intihar-guvenlik', atif: 'Stanley B, Brown GK, Brenner LA, et al. (2018). Comparison of the Safety Planning Intervention With Follow-up vs Usual Care of Suicidal Patients Treated in the Emergency Department. JAMA Psychiatry, 75(9), 894–900.' },
    { id: 'k-horowitz2012', doi: '10.1001/archpediatrics.2012.1276', modul: 'intihar-guvenlik', atif: 'Horowitz LM, Bridge JA, Teach SJ, et al. (2012). Ask Suicide-Screening Questions (ASQ): A Brief Instrument for the Pediatric Emergency Department. Arch Pediatr Adolesc Med, 166(12), 1170–1176.' },
    { id: 'k-nuij2021', doi: '10.1192/bjp.2021.50', modul: 'intihar-guvenlik', atif: 'Nuij C, van Ballegooijen W, De Beurs D, et al. (2021). Safety planning-type interventions for suicide prevention: meta-analysis. Br J Psychiatry, 219(2), 419–426.' },
    { id: 'k-barber2014', doi: '10.1016/j.amepre.2014.05.028', modul: 'intihar-guvenlik', atif: 'Barber CW, Miller MJ (2014). Reducing a Suicidal Person’s Access to Lethal Means of Suicide: A Research Agenda. Am J Prev Med, 47(3 Suppl 2), S264–S272.' },
    { id: 'k-gerson2019', doi: '10.5811/westjem.2019.1.41344', modul: 'akut-ajitasyon', atif: 'Gerson R, Malas N, Feuer V, Silver GH, Prasad R, Mroczkowski MM (2019). Best Practices for Evaluation and Treatment of Agitated Children and Adolescents (BETA). West J Emerg Med, 20(2), 409–418. Haloperidol dozu düzeltmesi: 20(4), 688–689.' },
    { id: 'k-chun2016a', doi: '10.1542/peds.2016-1570', modul: 'akut-ajitasyon', atif: 'Chun TH, Mace SE, Katz ER; AAP Committee on Pediatric Emergency Medicine (2016). Evaluation and Management of Children and Adolescents With Acute Mental Health or Behavioral Problems: Part I. Pediatrics, 138(3), e20161570.' },
    { id: 'k-chun2016b', doi: '10.1542/peds.2016-1573', modul: 'akut-ajitasyon', atif: 'Chun TH, Mace SE, Katz ER; AAP Committee on Pediatric Emergency Medicine (2016). Evaluation and Management of Children With Acute Mental Health or Behavioral Problems: Part II. Pediatrics, 138(3), e20161573.' },
    { id: 'k-richmond2012', doi: '10.5811/westjem.2011.9.6864', modul: 'akut-ajitasyon', atif: 'Richmond JS, Berlin JS, Fishkind AB, et al. (2012). Verbal De-escalation of the Agitated Patient: Consensus Statement of Project BETA. West J Emerg Med, 13(1), 17–25.' },
    { id: 'k-mcguire2016', doi: '10.1542/peds.2015-2851L', modul: 'akut-ajitasyon', atif: 'McGuire K, Fung LK, Hagopian L, et al. (2016). Irritability and Problem Behavior in Autism Spectrum Disorder: A Practice Pathway for Pediatric Primary Care. Pediatrics, 137(Suppl 2), S136–S148.' },
    { id: 'k-bush1996', doi: '10.1111/j.1600-0447.1996.tb09814.x', modul: 'katatoni-toksidrom', atif: 'Bush G, Fink M, Petrides G, Dowling F, Francis A (1996). Catatonia. I. Rating scale and standardized examination (BFCRS). Acta Psychiatr Scand, 93(2), 129–136.' },
    { id: 'k-sorg2018', doi: '10.1016/j.psym.2018.05.012', modul: 'katatoni-toksidrom', atif: 'Sorg EM, Chaney-Catchpole M, Hazen EP (2018). Pediatric Catatonia: A Case Series-Based Review of Presentation, Evaluation, and Management. Psychosomatics, 59(6), 531–538.' },
    { id: 'k-rogers2023', doi: '10.1177/02698811231158232', modul: 'katatoni-toksidrom', atif: 'Rogers JP, Oldham MA, Fricchione G, et al. (2023). Evidence-based consensus guidelines for the management of catatonia: British Association for Psychopharmacology recommendations. J Psychopharmacol, 37(4), 327–369.' },
    { id: 'k-luccarelli2024', doi: '10.1016/j.schres.2024.07.004', modul: 'katatoni-toksidrom', atif: 'Luccarelli J, McCoy TH Jr, York T, et al. (2024). The effectiveness of the lorazepam challenge test in pediatric catatonia: A multisite retrospective cohort study. Schizophr Res, 270, 410–415.' },
    { id: 'k-dunkley2003', doi: '10.1093/qjmed/hcg109', modul: 'katatoni-toksidrom', atif: 'Dunkley EJC, Isbister GK, Sibbritt D, Dawson AH, Whyte IM (2003). The Hunter Serotonin Toxicity Criteria: simple and accurate diagnostic decision rules for serotonin toxicity. QJM, 96(9), 635–642.' },
    { id: 'k-boyer2005', doi: '10.1056/NEJMra041867', modul: 'katatoni-toksidrom', atif: 'Boyer EW, Shannon M (2005). The Serotonin Syndrome. N Engl J Med, 352(11), 1112–1120.' },
    { id: 'k-strawn2007', doi: '10.1176/ajp.2007.164.6.870', modul: 'katatoni-toksidrom', atif: 'Strawn JR, Keck PE Jr, Caroff SN (2007). Neuroleptic Malignant Syndrome. Am J Psychiatry, 164(6), 870–876.' },
    { id: 'k-gurrera2011', doi: '10.4088/JCP.10m06438', modul: 'katatoni-toksidrom', atif: 'Gurrera RJ, Caroff SN, Cohen A, et al. (2011). An International Consensus Study of Neuroleptic Malignant Syndrome Diagnostic Criteria Using the Delphi Method. J Clin Psychiatry, 72(9), 1222–1228.' },
    { id: 'k-traube2014', doi: '10.1097/CCM.0b013e3182a66b76', modul: 'katatoni-toksidrom', atif: 'Traube C, Silver G, Kearney J, et al. (2014). Cornell Assessment of Pediatric Delirium: a valid, rapid, observational tool for screening delirium in the PICU. Crit Care Med, 42(3), 656–663.' },
    { id: 'k-graus2016', doi: '10.1016/S1474-4422(15)00401-9', modul: 'katatoni-toksidrom', atif: 'Graus F, Titulaer MJ, Balu R, et al. (2016). A clinical approach to diagnosis of autoimmune encephalitis. Lancet Neurol, 15(4), 391–404.' },
    { id: 'k-hornberger2021', doi: '10.1542/peds.2020-040279', modul: 'yeme-refeeding', atif: 'Hornberger LL, Lane MA; AAP Committee on Adolescence (2021). Identification and Management of Eating Disorders in Children and Adolescents. Pediatrics, 147(1), e2020040279.' },
    { id: 'k-sahm2022', doi: '10.1016/j.jadohealth.2022.08.006', modul: 'yeme-refeeding', atif: 'Society for Adolescent Health and Medicine (2022). Medical Management of Restrictive Eating Disorders in Adolescents and Young Adults. J Adolesc Health, 71(5), 648–654.' },
    { id: 'k-garber2021', doi: '10.1001/jamapediatrics.2020.3359', modul: 'yeme-refeeding', atif: 'Garber AK, Cheng J, Accurso EC, et al. (2021). Short-term Outcomes of the Study of Refeeding to Optimize Inpatient Gains (StRONG) for Patients With Anorexia Nervosa. JAMA Pediatr, 175(1), 19–27.' },
    { id: 'k-dasilva2020', doi: '10.1002/ncp.10474', modul: 'yeme-refeeding', atif: 'da Silva JSV, Seres DS, Sabino K, et al. (2020). ASPEN Consensus Recommendations for Refeeding Syndrome. Nutr Clin Pract, 35(2), 178–195.' },
    { id: 'k-neyzi2015', doi: '10.4274/jcrpe.2183', modul: 'yeme-refeeding', atif: 'Neyzi O, Bundak R, Gökçay G, et al. (2015). Reference Values for Weight, Height, Head Circumference, and Body Mass Index in Turkish Children. J Clin Res Pediatr Endocrinol, 7(4), 280–293.' },
  ];

  const VAKA_SORULARI_12 = [
    {
      id: 'v1',
      modul: 'intihar-guvenlik',
      soru: '15 yaşında ergen, okulda ön kol cildine yüzeysel çizikler attığı fark edilerek çocuk acile getiriliyor. Görüşmede ölüm niyeti veya planı olmadığını, gerginliğini azaltmak için yaptığını söylüyor; geçmiş intihar girişimi, psikoz veya madde kullanımı yok. Ailesi işbirlikçi ve evdeki ilaç/kesici araçları kilitlemeyi kabul ediyor. En uygun yönetim çerçevesi hangisidir?',
      secenekler: [
        'Yalnızca sözel teselli verip kontrol randevusu planlamadan taburcu etmek',
        'Öz kıyım niyetsiz kendine zarar verme (NSSI) ile aktif intihar girişimini ayırt ederek Stanley–Brown 6 adımlı güvenlik planı, ev içi araç kısıtlaması ve 24–72 saat içinde yakın ÇRS poliklinik izlemi düzenlemek',
        'NSSI varlığı tek başına zorunlu kapalı servis yatışı gerektirdiğinden doğrudan yatış kararı vermek',
        'Aileden gizli tutarak güvenlik planını yalnızca gençle paylaşmak',
      ],
      dogru: 1,
      aciklama: 'C-SSRS ve Stanley–Brown ilkelerine göre öz kıyım niyetsiz NSSI gelecekteki risk için önemli bir klinik sinyaldir ancak aktif plan/niyet/girişim yokluğunda ve güvenilir bakımveren + araç kısıtlaması sağlandığında yapılandırılmış güvenlik planı ve erken ayaktan izlemle yönetilir.',
      doi: '10.1016/j.cbpra.2011.01.001',
    },
    {
      id: 'v2',
      modul: 'intihar-guvenlik',
      soru: '16 yaşında ergen, 2 hafta önce yarım kalan (aborted) ası girişimi öyküsü ve bu akşam "evde yalnız kaldığımda kalan ilaçları içeceğim" düşüncesiyle başvuruyor. Evde çoklu kronik hastalık ilaçları var ve ebeveyn gözetimi güvensiz. Hangi karar en doğrudur?',
      secenekler: [
        'Acil serviste 1:1 güvenli gözlem altında tutmak, tıbbi/toksikolojik güvenliği sağlamak ve yataklı ÇRS koruması için değerlendirmek',
        'Yalnızca yazılı güvenlik planı verip ertesi hafta polikliniğe çağırmak',
        'Düşük doz benzodiazepin reçete edip eve göndermek',
        'Sayısal bir ölçekten kesme puanı altında kalırsa taburcu etmek',
      ],
      dogru: 0,
      aciklama: 'Yakın dönem durdurulan/vazgeçilen girişim + özgül yöntem/plan + güvenli bakımveren ve araç kısıtlama eksikliği, sayısal ölçek puanından bağımsız olarak 1:1 güvenli gözlem ve yataklı koruma kırmızı bayrağıdır.',
      doi: '10.1176/appi.ajp.2011.10111704',
    },
    {
      id: 'v3',
      modul: 'intihar-guvenlik',
      soru: 'Stanley–Brown Güvenlik Planı Müdahalesinin (SPI) acil serviste ölümcül araç kısıtlaması danışmanlığı ve taburculuk sonrası erken temasla birlikte uygulanmasına ilişkin JAMA Psychiatry çalışmasının temel bulgusu nedir?',
      secenekler: [
        'Yalnızca yataklı servis hastalarında etkili olup acil serviste fark yaratmamıştır',
        'İmzalı "intihar etmeme sözleşmesi" ile aynı klinik mekanizmaya sahiptir',
        'Olağan bakıma kıyasla intihar davranışını yaklaşık yarıya indirmiş ve ayaktan tedaviye katılımı iki kattan fazla artırmıştır',
        'Ailenin sürece katılması etkinliği azaltmaktadır',
      ],
      dogru: 2,
      aciklama: 'Stanley ve ark. (2018) acil serviste SPI + izlem telefonunun intihar davranışını anlamlı azalttığını ve tedaviye bağlanmayı iki kat artırdığını göstermiştir; "intihar etmeme sözleşmesi" ise kanıtsızdır ve güvenlik planının yerini tutmaz.',
      doi: '10.1001/jamapsychiatry.2018.1776',
    },
    {
      id: 'v4',
      modul: 'akut-ajitasyon',
      soru: '9 yaşında, sözel iletişimi sınırlı otizm spektrum bozukluğu (OSB) tanılı çocuk (32 kg) son 6 saattir başını vurma ve ajitasyonla acile getiriliyor. İlk adım olarak hangisi önceliklidir?',
      secenekler: [
        'Hemen İM lorazepam uygulamak',
        'Yüksek doz İM haloperidol + difenhidramin kombine etmek',
        'Fiziksel tespit uygulayıp sakinleşmesini beklemek',
        'Duyusal yükü azaltıp (sessiz/loş ortam, bakımveren desteği) diş apsesi, otit, konstipasyon, üriner retansiyon, kırık veya kornea abrazyonu gibi gizli ağrı/tıbbi nedenleri dışlamak',
      ],
      dogru: 3,
      aciklama: 'Konuşamayan OSB/ZY çocukta akut ajitasyonun en sık gözden kaçan nedeni ifade edilemeyen somatik ağrıdır (konstipasyon, diş ağrısı, otit, glob vezikale). Benzodiazepinler paradoksal disinhibisyon yapabilir.',
      doi: '10.1542/peds.2015-2851L',
    },
    {
      id: 'v5',
      modul: 'akut-ajitasyon',
      soru: 'Akut manik/psikotik ajitasyonla başvuran 16 yaşında ergene acil serviste İM olanzapin uygulanıyor. 20 dakika sonra ajitasyonu sürdüğü için nöbetçi hekim İM lorazepam eklemeyi düşünüyor. Project BETA kılavuzuna göre en doğru uyarı hangisidir?',
      secenekler: [
        'Parenteral olanzapin ile parenteral benzodiazepin eşzamanlı veya 1–2 saat içinde kesinlikle kombine edilmez; ağır kardiyorespiratuvar depresyon ve hipotansiyon riski taşır',
        'Her iki ajan sinerjik olduğu için aynı enjektörde uygulanabilir',
        'Yalnızca 12 yaş altında sakıncalıdır, ergende güvenlidir',
        'Yan etkiyi önlemek için İV biperiden eklenmelidir',
      ],
      dogru: 0,
      aciklama: 'Parenteral olanzapin ile parenteral benzodiazepinlerin yakın zamanlı birlikte uygulanması bradikardi, hipotansiyon ve ölümcül solunum depresyonu riski nedeniyle kontrendikedir.',
      doi: '10.5811/westjem.2019.1.41344',
    },
    {
      id: 'v6',
      modul: 'akut-ajitasyon',
      soru: 'Pediatri yoğun bakımdan servise yeni çıkan 11 yaşında çocukta (52 kg) akşam saatlerinde kötüleşen dikkat dağınıklığı, görsel varsanılar, dalgalı bilinç ve ajitasyon gelişiyor (CAPD pozitif deliryum). Hangi farmakolojik yaklaşımdan özellikle kaçınılmalıdır?',
      secenekler: [
        'Altta yatan enfeksiyon, hipoksi, elektrolit ve iyatrojenik ilaç yükünü gözden geçirmek',
        'Gece-gündüz döngüsü, gözlük/işitme desteği ve aile varlığıyla çevresel oryantasyon sağlamak',
        'Sedasyon amacıyla difenhidramin/hidroksizin (antikolinerjik) veya rutin benzodiazepin başlamak',
        'Ağır fiziksel tehlike varsa QTc kontrolüyle düşük doz risperidon/haloperidol düşünmek',
      ],
      dogru: 2,
      aciklama: 'Pediatrik deliryumda antikolinerjikler (difenhidramin, hidroksizin, biperiden) ve sedatif yoksunluğu dışındaki benzodiazepinler deliryumu belirgin biçimde ağırlaştırır.',
      doi: '10.1097/CCM.0b013e3182a66b76',
    },
    {
      id: 'v7',
      modul: 'katatoni-toksidrom',
      soru: '14 yaşında ergen; 3 gündür konuşmama (mutizm), boşluğa sabit bakma, yeme-içmeyi reddetme ve muayenede kolunun bırakıldığı pozisyonda kalması (katalepsi/postür alma) ile getiriliyor. Bu aşamada en kritik ilaç güvenliği kuralı ve tanısal test hangisidir?',
      secenekler: [
        'Psikoz düşünerek yüksek potensli İM haloperidol başlamak',
        'Malign katatoni/NMS tetikleme riski nedeniyle antipsikotiklerden kaçınmak/kesmek ve BFCRS puanlayarak yaşa ve ağırlığa göre dozlanan lorazepam yanıt testini (0–15–30–60. dk) uygulamak',
        'Antikolinerjik toksidrom kabul edip fizostigmin vermek',
        '24 saat hiçbir girişim yapmadan beklemek',
      ],
      dogru: 1,
      aciklama: 'BFCRS taramasında >=2 bulgu katatoniyi düşündürür. Katatonide dopamin D2 blokajı (özellikle tipik antipsikotikler) tabloyu ölümcül malign katatoni/NMS’ye çevirebilir; birinci basamak lorazepam challenge ve organik taramadır.',
      doi: '10.1177/02698811231158232',
    },
    {
      id: 'v8',
      modul: 'katatoni-toksidrom',
      soru: 'Sertralin doz artışından bir gün sonra yüksek doz dekstrometorfan içeren soğuk algınlığı şurubu içen 15 yaşında ergende ajitasyon, 38.6 °C ateş, terleme, alt ekstremitede belirgin hiperrefleksi ve ayak bileğinde indüklenebilir klonus saptanıyor. Hunter karar kurallarına göre tanı ve NMS’den en ayırt edici bulgu nedir?',
      secenekler: [
        'Nöroleptik Malign Sendrom — hızlı başlangıç ve klonus',
        'Antikolinerjik Toksidrom — yoğun terleme ve hiperrefleksi',
        'Malign Hipertermi — uçucu anestezik maruziyeti olmadan gelişmesi',
        'Serotonin Sendromu — serotonerjik ajan varlığında nöromüsküler hiperaktivite (klonus + hiperrefleksi) ve <24 saatte hızlı başlangıç',
      ],
      dogru: 3,
      aciklama: 'Hunter ölçütlerinde serotonerjik ajan varlığında spontan klonus veya indüklenebilir/oküler klonus + ajitasyon/diyaforez/hipertoni/ateş serotonin toksisitesini yüksek duyarlılıkla tanımlar; NMS ise bradikinezi, kurşun boru rijiditesi ve günler süren başlangıçla seyreder.',
      doi: '10.1093/qjmed/hcg109',
    },
    {
      id: 'v9',
      modul: 'katatoni-toksidrom',
      soru: 'Öncesinde sağlıklı 13 yaşında kız hastada 10 gün içinde gelişen akut davranış değişikliği, uykusuzluk, katatonik mutizm, orofasiyal diskineziler, kısa fokal nöbet ve otonomik dalgalanma mevcut. Çocuk nörolojisi ile birlikte öncelikle hangi tablo dışlanmalıdır?',
      secenekler: [
        'Anti-NMDAR reseptör otoimmün ensefaliti',
        'Basit konversiyon bozukluğu',
        'Tipik dikkat eksikliği hiperaktivite bozukluğu alevlenmesi',
        'Yalnızca mevsimsel duygudurum bozukluğu',
      ],
      dogru: 0,
      aciklama: 'Graus ve ark. (2016) ölçütlerine göre subakut psikiyatrik/katatonik belirtilere eşlik eden konuşma bozukluğu, diskinezi/hareket bozukluğu, nöbet veya otonomik instabilite pediatrik anti-NMDAR ensefaliti için birincil kırmızı bayraktır.',
      doi: '10.1016/S1474-4422(15)00401-9',
    },
    {
      id: 'v10',
      modul: 'yeme-refeeding',
      soru: '4 ayda 14 kg kaybeden 15 yaşında anoreksiya nervoza tanılı ergenin pediatri acil muayenesinde gündüz istirahat nabzı 44/dk, kan basıncı 84/48 mmHg, vücut sıcaklığı 35.3 °C ve ayağa kalkınca nabız artışı +28/dk ölçülüyor. AAP (2021) ve SAHM (2022) kılavuzlarına göre karar ne olmalıdır?',
      secenekler: [
        'Laboratuvar sonuçları normalse poliklinik diyet listesiyle eve göndermek',
        'Kardiyak yükü artırmak için yoğun aerobik egzersiz önermek',
        'Bradikardi (<50/dk), hipotansiyon (<90/45 mmHg), hipotermi (<35.6 °C) ve ortostatik instabilite (>20/dk) nedeniyle acil pediatri servisi tıbbi yatışı ve kardiyak monitörizasyon önermek',
        'Yalnızca fluoksetin başlayıp 1 ay sonra görmek',
      ],
      dogru: 2,
      aciklama: 'Gündüz KH <50/dk, hipotermi <35.6 °C, hipotansiyon ve ortostatik nabız artışı >20/dk, tek bir tanesi bile pediatrik tıbbi stabilizasyon yatışı gerektiren fizyolojik dekompansasyon bulgularıdır.',
      doi: '10.1542/peds.2020-040279',
    },
    {
      id: 'v11',
      modul: 'yeme-refeeding',
      soru: 'Tıbbi stabilizasyon için yatırılan, %mBMI değeri %73 olan ve bazal serum fosfor/potasyum/magnezyum düzeyleri normal bulunan ergen anoreksiya nervoza olgusunda StRONG randomize kontrollü çalışması (Garber ve ark., 2021) beslenme başlangıcı hakkında ne göstermiştir?',
      secenekler: [
        'Tüm olgularda mutlaka 400–600 kcal/gün ile başlanıp 3 hafta artırılmamalıdır',
        'Yakın tıbbi gözetim ve proaktif elektrolit/fosfor izlemi altında daha yüksek kalorili beslenme protokolü, hastanede yatış süresini kısaltmış ve elektrolit bozukluğu oranını artırmamıştır (aşırı düşük besleme "underfeeding" sendromunu önler)',
        'İlk 7 gün yalnızca İV dekstroz verilmelidir',
        'Elektrolit takibine hiç gerek yoktur',
      ],
      dogru: 1,
      aciklama: 'StRONG RKÇ (%mBMI >=%60 orta-ağır malnütrisyonda yakın fosfor izlemi ve replasmanı eşliğinde) daha yüksek kalorili yeniden beslemenin yatışı anlamlı kısalttığını ve güvenli olduğunu kanıtlamıştır; çok ağır riskte (<%70 %mBMI veya bazal hipofosfatemi) ise ASPEN tiamin ve sıkı elektrolit protokolü uygulanır.',
      doi: '10.1001/jamapediatrics.2020.3359',
    },
    {
      id: 'v12',
      modul: 'yeme-refeeding',
      soru: 'Son 8 gündür neredeyse hiç katı gıda almayan (%mBMI %64) 14 yaşında ergende yeniden beslenme (refeeding) sendromunun en erken ve karakteristik biyokimyasal göstergesi ile beslenme öncesi zorunlu vitamin desteği hangisidir?',
      secenekler: [
        'Hipernatremi — C vitamini',
        'Hiperkalsemi — D vitamini bolus dozu',
        'Polisitemi — folik asit',
        'Hipofosfatemi (eşlik edebilen hipokalemi ve hipomagnezemiyle birlikte) — beslenme öncesi tiamin (B1 vitamini) desteği',
      ],
      dogru: 3,
      aciklama: 'ASPEN konsensüsüne göre karbonhidrat yüküyle tetiklenen insülin salınımı hücre içine fosfor, potasyum ve magnezyum çekerek ağır hipofosfatemiye (kardiyak/solunumsal yetmezlik) ve tiamin eksikliğinde Wernicke ensefalopatisine yol açar.',
      doi: '10.1002/ncp.10474',
    },
  ];

  function parseKlinikSayi(raw) {
    if (raw === null || raw === undefined) return null;
    if (typeof raw === 'number') return Number.isFinite(raw) ? raw : null;
    const temiz = String(raw).trim().replace(',', '.');
    if (!temiz) return null;
    const n = Number(temiz);
    return Number.isFinite(n) ? n : null;
  }

  function yuvarlaDoz(mg) {
    return Math.round(mg * 100) / 100;
  }

  function bicimMg(mg) {
    const y = yuvarlaDoz(mg);
    return Number.isInteger(y) ? String(y) : y.toFixed(2).replace(/0$/, '').replace('.', ',');
  }

  function degerlendirIntiharTriyaj(girdi = {}) {
    const kirmizi = [];
    if (girdi.guncelDusunce) {
      kirmizi.push('Şu anda öz kıyım düşüncesi var. Yalnız bırakmayın ve acil ruh sağlığı değerlendirmesi sağlayın.');
    }
    if (girdi.aktifPlanNiyet) {
      kirmizi.push('Aktif öz kıyım niyeti, özgül yöntem/zaman planı veya hazırlık davranışı');
    }
    if (girdi.son3AyGirisim) {
      kirmizi.push('Son 3 ayda gerçek, durdurulan (interrupted) veya vazgeçilen (aborted) öz kıyım girişimi');
    }
    if (girdi.psikozKomutVarsanisi) {
      kirmizi.push('Akut psikotik bulgu, komut varsanısı veya gerçeği değerlendirme bozukluğu');
    }
    if (girdi.agirAjitasyonMadde) {
      kirmizi.push('Kontrol edilemeyen ağır ajitasyon, ağır dürtüsellik veya akut madde/alkol intoksikasyonu');
    }
    if (girdi.guvenilirBakimverenYok) {
      kirmizi.push('Güvenilir, işbirlikçi ve kesintisiz erişkin/bakımveren gözetiminin sağlanamaması');
    }
    if (girdi.aracKisitlanamiyor) {
      kirmizi.push('Ev içi ölümcül araçların (ateşli silah, yüksek riskli ilaç/toksin) güvenli biçimde kısıtlanamaması');
    }

    if (kirmizi.length > 0) {
      return {
        duzey: 'acil-yatakli-gozlem',
        tetiklenenKirmiziBayraklar: kirmizi,
        onerilenAdimlar: [
          'Acil serviste 1:1 kesintisiz güvenli gözlem sağlayın; hastanın üzerindeki ve odadaki kesici/ip/ilaç risklerini uzaklaştırın.',
          'Olası ilaç/toksin alımı açısından tıbbi ve toksikolojik stabilizasyonu (vital bulgular, EKG/QTc, parasetamol/salisilat/serum düzeyleri) doğrulayın.',
          'Yataklı çocuk-ergen psikiyatrisi servisi koruması veya güvenli devir için kıdemli/icapçı ÇRS uzmanı ile görüşün.',
          'Bakımverenle acil ev içi ölümcül araç kısıtlama görüşmesini şimdiden kayıt altına alın.',
        ],
      };
    }

    const alanlar = [
      'guncelDusunce', 'aktifPlanNiyet', 'son3AyGirisim', 'psikozKomutVarsanisi',
      'agirAjitasyonMadde', 'guvenilirBakimverenYok', 'aracKisitlanamiyor',
      'pasifOlumDusuncesi', 'niyetsizGeciciDusunce', 'nssiOykusu',
    ];
    const eksik = alanlar.filter(k => typeof girdi[k] !== 'boolean').length;
    const onerilenAdimlar = [];
    if (eksik) onerilenAdimlar.push('Değerlendirilmeyen alan sayısı: ' + eksik + '. Önce güncel öz kıyım düşüncesini sorgulayın.');
    if (girdi.nssiOykusu) onerilenAdimlar.push('Kendine zarar verme davranışının işlevini ve niyet değişimini değerlendirin.');
    onerilenAdimlar.push(
      'Pozitif taramada kısa öz kıyım güvenlik değerlendirmesi (BSSA) yapın. Bu listeyle taburculuk kararı verilemez.',
      'Güvenlik planını, bakımveren gözetimini, ölümcül araçlara erişimi ve izlem gereksinimini değerlendirin.'
    );
    return {
      duzey: eksik ? 'veri-bekleniyor' : 'klinik-degerlendirme',
      tetiklenenKirmiziBayraklar: [],
      onerilenAdimlar,
    };
  }

  function uretGuvenlikPlaniNotu(plan = {}) {
    const satirlar = [
      'ÇOCUK VE ERGEN PSİKİYATRİSİ ACİL KONSÜLTASYON & GÜVENLİK PLANI ÖZETİ',
      '--------------------------------------------------------------------',
    ];
    if (plan.duzey === 'acil-yatakli-gozlem') {
      satirlar.push('Klinik Triyaj Çerçevesi: ACİL YATAKLI KORUMA / 1:1 YAKIN GÜVENLİ GÖZLEM GEREKTİREN KIRMIZI BAYRAK SAPTANDI.');
      if (Array.isArray(plan.tetiklenenKirmiziBayraklar) && plan.tetiklenenKirmiziBayraklar.length > 0) {
        satirlar.push('Saptanan Kırmızı Bayraklar: ' + plan.tetiklenenKirmiziBayraklar.join('; ') + '.');
      }
    } else if (plan.duzey === 'klinik-degerlendirme') {
      satirlar.push('Kontrol listesi tamamlandı. Pozitif taramada BSSA gerekir. Taburculuk kararı verilmedi.');
    } else {
      satirlar.push('Tarama eksik. Tüm alanlar henüz işaretlenmedi. İzlem kararı verilemez.');
    }

    satirlar.push('');
    satirlar.push('Stanley–Brown 6 Adımlı Güvenlik Planı Özeti:');
    satirlar.push('1. Uyarı İşaretleri: ' + (plan.uyariIsaretleri || 'Belirtilmedi.'));
    satirlar.push('2. İçsel Baş Etme Adımları: ' + (plan.icselBasEtme || 'Belirtilmedi.'));
    satirlar.push('3. Güvenli Sosyal Ortamlar / Kişiler: ' + (plan.sosyalDestek || 'Belirtilmedi.'));
    satirlar.push('4. Yardım İstenecek Güvenilir Erişkin Rolleri: ' + (plan.guvenilirEriskinler || 'Belirtilmedi.'));
    satirlar.push('5. Acil Başvuru Hatları: 112 Acil Çağrı Merkezi, en yakın Çocuk Acil / Psikiyatri Acil Servisi ve takip eden ÇRS Polikliniği.');

    const seciliAraclar = Array.isArray(plan.aracKisitlama) ? plan.aracKisitlama : [];
    const aracMetni = seciliAraclar.length
      ? seciliAraclar.map(k => ARAC_KISITLAMA_ETIKET[k] || k).join(' ')
      : 'Bakımverenle ev içi ölümcül araç kısıtlaması (ilaçların kilitlenmesi, kesici/toksik araçların ve varsa ateşli silahın uzaklaştırılması) görüşülecek / teyit edilecek.';
    satirlar.push('6. Ev İçi Ölümcül Araç Kısıtlaması: ' + aracMetni);
    satirlar.push('');
    satirlar.push('Not: Bu metin hasta kimlik verisi içermez; klinik karar destek özeti olup hekim değerlendirmesiyle birlikte dosyaya işlenir.');
    return satirlar.join('\n');
  }

  const HALOPERIDOL_KAYNAK_NOTU =
    'Kaynak uyarısı: Gerson 2019 Tablo 2’nin ilk baskısındaki 0,55 mg/kg basım hatasıdır. Dergi haloperidol dozunu 0,05–0,1 mg/kg olarak düzeltti (West J Emerg Med 2019;20(4):688–689).';

  function hesaplaMgKgAralik(kilo, minMgKg, maxMgKg, tavanMg, altSinirMg = 0) {
    const hamMin = Math.max(altSinirMg, kilo * minMgKg);
    const hamMax = Math.max(altSinirMg, kilo * maxMgKg);
    const tavanUygulandi = hamMin > tavanMg || hamMax > tavanMg;
    const dMin = Math.min(hamMin, tavanMg);
    const dMax = Math.min(hamMax, tavanMg);
    const aralik = Math.abs(dMax - dMin) < 0.01 ? `${bicimMg(dMax)} mg` : `${bicimMg(dMin)}–${bicimMg(dMax)} mg`;
    return { aralik, tavanUygulandi };
  }

  // Lorazepam için tek kural: ajitasyon ve katatoni modülleri aynı mg/kg aralığını ve yaş tavanını kullanır.
  function lorazepamTekDoz(yas, kilo) {
    const tavanMg = yas < 12 ? 1 : 2;
    return { ...hesaplaMgKgAralik(kilo, 0.025, 0.05, tavanMg, 0.25), tavanMg };
  }

  // Katatonide lorazepam yanıt testinin dozu. Yaş ya da ağırlık eksik veya aralık dışıysa ve 4–5 yaşta sayı üretmez.
  function lorazepamTestDozu(hamYas, hamKilo) {
    const yas = parseKlinikSayi(hamYas);
    const kilo = parseKlinikSayi(hamKilo);
    const kural = '0,025–0,05 mg/kg; tek doz tavanı 6–11 yaşta 1 mg, 12–18 yaşta 2 mg';
    if (yas === null || kilo === null) {
      return {
        durum: 'eksik',
        protokol: `doz için yaş ve ağırlığı girin (${kural}). PO / İM / yavaş İV uygulanır.`,
        not: `yaş ve ağırlık girilmedi, doz hesaplanmadı (${kural})`,
      };
    }
    if (yas < 4 || yas > 18 || kilo < 10 || kilo > 120) {
      return {
        durum: 'aralik-disi',
        protokol: 'yaş 4–18, ağırlık 10–120 kg aralığının dışında; doz hesaplanmadı. Dozu uzman hekim belirler.',
        not: 'yaş ya da ağırlık aralık dışında; doz hesaplanmadı',
      };
    }
    if (yas < 6) {
      return {
        durum: 'uzman',
        protokol: '4–5 yaşta otomatik doz gösterilmez; dozu ÇRS uzmanı çocuk acil veya yoğun bakım ekibiyle yatak başında belirler.',
        not: '4–5 yaşta otomatik doz gösterilmez; dozu uzman yatak başında belirler',
      };
    }
    const lor = lorazepamTekDoz(yas, kilo);
    const tavan = `yaş grubu tek doz tavanı ${bicimMg(lor.tavanMg)} mg${lor.tavanUygulandi ? ', tavan uygulandı' : ''}`;
    const olgu = `${bicimMg(yas)} yaş, ${bicimMg(kilo)} kg`;
    return {
      durum: 'hesaplandi',
      aralik: lor.aralik,
      tavanMg: lor.tavanMg,
      protokol: `${lor.aralik} tek doz, PO / İM / yavaş İV (${olgu}; 0,025–0,05 mg/kg; ${tavan}).`,
      not: `${lor.aralik} tek doz; ${olgu}; ${tavan}`,
    };
  }

  function hesaplaAjitasyonDoz(girdi = {}) {
    const GECERLI_ETIYOLOJILER = ['osb', 'psikoz', 'deliryum', 'anksiyete'];
    const yas = parseKlinikSayi(girdi.yas);
    const kilo = parseKlinikSayi(girdi.kilo);
    const etiyoloji = girdi.etiyoloji;

    if (!GECERLI_ETIYOLOJILER.includes(etiyoloji)) {
      return {
        gecerli: false,
        hata: 'Lütfen ajitasyon etiyolojisini seçin.',
        farmakoterapiUygun: false,
        genelUyarilar: [],
        oneriler: [],
        konsultasyonNotu: '',
      };
    }

    if (yas === null || kilo === null) {
      return {
        gecerli: false,
        hata: 'Lütfen yaş (4–18) ve vücut ağırlığı (10–120 kg) değerlerini girin.',
        farmakoterapiUygun: false,
        genelUyarilar: [],
        oneriler: [],
        konsultasyonNotu: '',
      };
    }

    if (yas < 4 || yas > 18 || kilo < 10 || kilo > 120) {
      return {
        gecerli: false,
        hata: 'Bu karar destek modülü yalnızca 4–18 yaş ve 10–120 kg pediatrik aralık için doğrulanmıştır.',
        farmakoterapiUygun: false,
        genelUyarilar: [],
        oneriler: [],
        konsultasyonNotu: '',
      };
    }

    const genelUyarilar = [
      'İlk 60 saniyede hipoksi, hipoglisemi, kafa travması, nöbet/postiktal durum, intoksikasyon ve gizli ağrıyı (otit, diş, konstipasyon, üriner retansiyon) dışlayın.',
      'Project BETA sözel ve çevresel/duyusal yatıştırma adımlarını sürdürün; oral yolu her zaman İM yola tercih edin.',
    ];

    if (yas < 6) {
      const uyari45 = '4–5 yaş grubunda otomatik akut farmakoterapi dozu hesaplanmaz; çevresel/duyusal yatıştırma, bakımveren eşliği ve somatik ağrı taraması esastır. İlaç gereksinimi yalnızca doğrudan ÇRS uzmanı yatak başı değerlendirmesiyle düşünülür.';
      genelUyarilar.unshift(uyari45);
      return {
        gecerli: true,
        farmakoterapiUygun: false,
        yasGrubu: '4-5',
        genelUyarilar,
        oneriler: [],
        konsultasyonNotu: `PEDİATRİK AKUT AJİTASYON KONSÜLTASYON NOTU (${yas} yaş, ${bicimMg(kilo)} kg): ${uyari45}`,
      };
    }

    const parenteralKilit = girdi.parenteralGecmis !== 'yok';
    if (parenteralKilit && ['anksiyete', 'psikoz'].includes(etiyoloji)) {
      genelUyarilar.push('GÜVENLİK KİLİDİ: Son 2 saatte parenteral olanzapin veya benzodiazepin kullanımı var ya da dışlanamadı. Her iki ilacın parenteral seçenekleri gizlendi. Önceki dozları ve etkileşimleri hekim değerlendirmelidir.');
    }
    const cocukMu = yas < 12;
    const yasGrubu = cocukMu ? '6-11' : '12-18';
    const oneriler = [];

    if (etiyoloji === 'osb') {
      genelUyarilar.push('OSB / Zihinsel Yetersizlikte benzodiazepinler ve difenhidramin sık paradoksal disinhibisyon/ajitasyon artışı yapar; kaçının.');
      const rispTavan = cocukMu ? (kilo < 40 ? 0.5 : 1) : 1;
      // Gerson 2019, Tablo 2. İki aralığın kesişimini 0,01 mg hassasiyetle içe yuvarla.
      const alt = Math.max(0.25, Math.ceil(kilo / 2) / 100);
      const ust = Math.min(rispTavan, Math.floor(kilo) / 100);
      if (alt > ust) {
        genelUyarilar.push('Risperidon için Project BETA (Gerson 2019, Tablo 2) alt sınırı 0,25 mg, ağırlığa göre üst sınırı aşıyor. Otomatik doz gösterilmedi. Uzman değerlendirmesi gerekir.');
      } else {
        const aralik = alt === ust ? bicimMg(alt) : bicimMg(alt) + '–' + bicimMg(ust);
        oneriler.push({
          ajan: 'Risperidon',
          yol: 'PO (tablet / oral solüsyon)',
          dozMetni: `${aralik} mg tek doz (Gerson 2019, Tablo 2: 0,005–0,01 mg/kg ve 0,25–1 mg; tek doz tavanı: ${bicimMg(rispTavan)} mg)`,
          tavanMg: rispTavan,
          tavanUygulandi: kilo * 0.01 > rispTavan,
          uyari: 'Somatik ağrı/konstipasyon dışlandıktan sonra oral ilk seçenek; sedasyon ve EPS açısından izleyin.',
        });
      }
      const ariTavan = cocukMu ? 2.5 : 5;
      const ariMetin = cocukMu ? '1–2 mg' : '2–5 mg';
      oneriler.push({
        ajan: 'Aripiprazol',
        yol: 'PO',
        dozMetni: `${ariMetin} tek doz (yaş kademesi; tek doz tavanı: ${bicimMg(ariTavan)} mg)`,
        tavanMg: ariTavan,
        tavanUygulandi: false,
        uyari: 'Risperidona göre daha az sedatiftir; akatizi ve huzursuzluk açısından gözlemleyin.',
      });
    } else if (etiyoloji === 'psikoz') {
      genelUyarilar.push('KIRMIZI GÜVENLİK KURALI: Parenteral (İM) olanzapin ile parenteral benzodiazepin eşzamanlı veya 1–2 saat içinde KESİNLİKLE birlikte uygulanmaz (ağır solunum ve dolaşım depresyonu).');
      const rispTavan = cocukMu ? 1 : 2;
      const rispAralik = cocukMu ? '0,5 mg' : '0,5–1 mg';
      oneriler.push({
        ajan: 'Risperidon',
        yol: 'PO / Ağızda dağılan',
        dozMetni: `${rispAralik} tek doz (tek doz tavanı: ${bicimMg(rispTavan)} mg)`,
        tavanMg: rispTavan,
        tavanUygulandi: false,
        uyari: 'Oral kabul eden hastada birinci basamak; öncesinde katatoni bulgularını dışlayın.',
      });
      const olaTavan = cocukMu ? 5 : 10;
      const olaAralik = cocukMu ? '1,25–2,5 mg' : '2,5–5 mg';
      oneriler.push({
        ajan: 'Olanzapin',
        yol: cocukMu ? 'PO / ODT (<12 yaş sınırlı veri)' : parenteralKilit ? 'PO / ODT' : 'PO / ODT / İM (oral alamıyorsa)',
        dozMetni: `${olaAralik} (tek doz tavanı: ${bicimMg(olaTavan)} mg)`,
        tavanMg: olaTavan,
        tavanUygulandi: false,
        uyari: 'KONTRAENDİKASYON: Parenteral olanzapin ile parenteral benzodiazepin 1–2 saat içinde kesinlikle kombine edilmez (solunum depresyonu).',
      });
      const halTavan = cocukMu ? 2.5 : 5;
      const hal = hesaplaMgKgAralik(kilo, 0.025, 0.05, halTavan, 0.5);
      oneriler.push({
        ajan: 'Haloperidol',
        yol: 'PO / İM (ağır ve oral alamayan olguda)',
        dozMetni: `${hal.aralik} tek doz (0,025–0,05 mg/kg; tek doz tavanı: ${bicimMg(halTavan)} mg)`,
        tavanMg: halTavan,
        tavanUygulandi: hal.tavanUygulandi,
        uyari: 'Bazal/izlem EKG (QTc) kontrolü yapın; akut distoni riskine karşı antikolinerjik kurtarma tedavisini yatak başında hazır bulundurun.',
        kaynakNotu: HALOPERIDOL_KAYNAK_NOTU,
      });
    } else if (etiyoloji === 'deliryum') {
      genelUyarilar.push('Pediatrik deliryumda altta yatan tıbbi nedenin (enfeksiyon, hipoksi, metabolik/iyatrojenik yük) düzeltilmesi esastır; benzodiazepinlerden (sedatif yoksunluğu/katatoni hariç) ve antikolinerjiklerden (difenhidramin, hidroksizin, biperiden) kesinlikle kaçının.');
      const rispTavan = cocukMu ? 0.5 : 1;
      const rispDoz = cocukMu ? '0,25 mg' : '0,5 mg';
      oneriler.push({
        ajan: 'Risperidon (yalnızca ağır fiziksel tehlikede)',
        yol: 'PO',
        dozMetni: `${rispDoz} düşük tek doz (tek doz tavanı: ${bicimMg(rispTavan)} mg)`,
        tavanMg: rispTavan,
        tavanUygulandi: false,
        uyari: 'QTc ve elektrolitleri doğrulayın; deliryum düzelince hızla azaltarak kesin.',
      });
      const halTavan = cocukMu ? 1 : 2.5;
      const hal = hesaplaMgKgAralik(kilo, 0.01, 0.025, halTavan, 0.25);
      oneriler.push({
        ajan: 'Haloperidol (oral alamayan ağır deliryum ajitasyonunda)',
        yol: 'PO / İM',
        dozMetni: `${hal.aralik} düşük tek doz (0,01–0,025 mg/kg; tek doz tavanı: ${bicimMg(halTavan)} mg)`,
        tavanMg: halTavan,
        tavanUygulandi: hal.tavanUygulandi,
        uyari: 'Bazal EKG/QTc ve potasyum/magnezyum kontrolü zorunludur; antikolinerjik eklemeyin.',
        kaynakNotu: HALOPERIDOL_KAYNAK_NOTU,
      });
    } else {
      genelUyarilar.push('Sempatomimetik intoksikasyonu veya şiddetli akut anksiyete krizinde deliryum, solunum depresyonu ve OSB paradoksal reaksiyon olasılığını dışlayın.');
      const lor = lorazepamTekDoz(yas, kilo);
      oneriler.push({
        ajan: 'Lorazepam',
        yol: parenteralKilit ? 'PO' : 'PO / İM / İV',
        dozMetni: `${lor.aralik} tek doz (0,025–0,05 mg/kg; tek doz tavanı: ${bicimMg(lor.tavanMg)} mg)`,
        tavanMg: lor.tavanMg,
        tavanUygulandi: lor.tavanUygulandi,
        uyari: 'Solunum hızı, oksijen satürasyonu ve paradoksal disinhibisyon açısından yakından izleyin.',
      });
    }

    const etiyolojiAd = {
      osb: 'OSB / Zihinsel Yetersizlik Eşlikli Ajitasyon',
      psikoz: 'Akut Psikoz / Manik Ajitasyon',
      deliryum: 'Pediatrik Deliryum / Organik Etiyoloji Şüphesi',
      anksiyete: 'Akut Anksiyete / Travmatik Kriz / Sempatomimetik Ajitasyon',
    }[etiyoloji] || etiyoloji;

    const notSatirlari = [
      `PEDİATRİK AKUT AJİTASYON KONSÜLTASYON ÖZETİ (${yas} yaş [${yasGrubu} grubu], ${bicimMg(kilo)} kg — ${etiyolojiAd})`,
      '- Somatik/organik acil nedenlerin (hipoksi, hipoglisemi, ağrı, intoksikasyon) dışlanması ve Project BETA sözel/duyusal yatıştırma protokolü önerildi.',
      ...genelUyarilar.slice(2).map(u => `- Güvenlik Uyarısı: ${u}`),
      '- Kılavuz Referans Seçenekleri (klinik karar ve KÜB kontrolü hekime aittir):',
      ...oneriler.map(o => `  • ${o.ajan} (${o.yol}): ${o.dozMetni}${o.tavanUygulandi ? ' [Yaş grubu tek doz tavanı uygulandı]' : ''} — ${o.uyari}`),
      '- Uygulama sonrası 15–30 dk aralıklarla vital bulgular, sedasyon düzeyi, solunum ve EPS/QTc izlemi önerilir.',
    ];

    return {
      gecerli: true,
      farmakoterapiUygun: true,
      yasGrubu,
      genelUyarilar,
      oneriler,
      konsultasyonNotu: notSatirlari.join('\n'),
    };
  }

  function degerlendirKatatoniVeToksidrom(girdi = {}) {
    const bfcrsSecili = Array.isArray(girdi.bfcrsSecili) ? girdi.bfcrsSecili : [];
    const belirtiler = new Set(Array.isArray(girdi.belirtiler) ? girdi.belirtiler : []);
    const serotonerjikAjan = Boolean(girdi.serotonerjikAjan);
    const dopaminAntagonisti = Boolean(girdi.dopaminAntagonisti);

    const bfcrsSayisi = bfcrsSecili.length;
    const katatoniSuphesi = bfcrsSayisi >= 2;
    const lorazepamTesti = lorazepamTestDozu(girdi.yas, girdi.kilo);

    const lorazepamProtokolu = katatoniSuphesi
      ? [
          'KIRMIZI UYARI: Tüm antipsikotikleri (D2 antagonistlerini) durdurun / kaçının; malign katatoni ve NMS tetikleyebilir.',
          'Bazal BFCRS şiddet puanını, vital bulguları (ateş, KB, nabız), CK, demir, tam kan, elektrolit ve pediatrik ensefalit (anti-NMDAR) kırmızı bayraklarını kaydedin.',
          `Lorazepam Yanıt Testi (Challenge): ${lorazepamTesti.protokol} 15., 30. ve 60. dakikalarda BFCRS puanını yeniden değerlendirin (%50 ve üzeri düşüş katatoni tanısını güçlü biçimde destekler).`,
          'Test boyunca solunum hızını, oksijen satürasyonunu ve sedasyonu izleyin. Son 2 saatte parenteral olanzapin uygulandıysa ya da dışlanamıyorsa parenteral yolu kullanmayın.',
          'Tek bir negatif test katatoniyi dışlamaz: 54 çocuk ve ergenlik çok merkezli seride ilk dozdan sonra yalnızca %37’sinde puan yarıdan fazla düştü (Luccarelli 2024). Şüphe sürüyorsa testi uzman görüşüyle yineleyin.',
          'Malign katatoni bulguları (ateş, otonomik fırtına, rijidite, yüksek CK) veya lorazepam yanıtsızlığında acil pediatrik yoğun bakım ve EKT konsültasyonu planlayın.',
        ]
      : [
          'Bush–Francis taramasında <2 bulgu işaretlendi; klinik şüphe sürüyorsa dalgalı seyir, mutizm/beslenme reddi ve pediatrik deliryum/ensefalit ayırıcı tanısını yeniden gözden geçirin.',
        ];

    // Hunter Serotonin Toxicity Criteria (Dunkley et al., 2003)
    const hunterOlasi =
      serotonerjikAjan &&
      (belirtiler.has('spontan-klonus') ||
        (belirtiler.has('induklenebilir-klonus') && (belirtiler.has('ajitasyon') || belirtiler.has('diyaforez'))) ||
        (belirtiler.has('okuler-klonus') && (belirtiler.has('ajitasyon') || belirtiler.has('diyaforez'))) ||
        (belirtiler.has('tremor') && belirtiler.has('hiperrefleksi')) ||
        (belirtiler.has('hipertoni') && belirtiler.has('ates-38') && (belirtiler.has('okuler-klonus') || belirtiler.has('induklenebilir-klonus'))));

    // Bir tablo ancak kendine özgü en az bir klinik bulgu işaretliyse puan alır. İlaç maruziyeti, başlangıç hızı,
    // terleme ve ajitasyon tek başına sıralama ya da tedavi önerisi üretmez; yalnızca özgül bulguya puan ekler.
    const topla = (kalemler) => kalemler.reduce((toplam, [isaretli, puan]) => toplam + (isaretli ? puan : 0), 0);
    const puanla = (ozgul, destekleyici) => (topla(ozgul) > 0 ? topla(ozgul) + topla(destekleyici) : 0);

    // NMS tedavi cümlesi için dopamin antagonisti maruziyetine ek olarak bu dört bulgudan en az ikisi aranır.
    // Bulgular Gurrera 2011 uzlaşısındandır; iki bulgu eşiği atlasın gösterim kuralıdır, doğrulanmış bir kesme noktası değildir.
    const nmsBulguSayisi = ['ates-38', 'kursun-boru-rijidite', 'yuksek-ck', 'otonomik-instabilite'].filter((b) =>
      belirtiler.has(b)
    ).length;

    const skorlar = [
      {
        tablo: 'Serotonin Sendromu (Hunter Ölçütleri)',
        eslesen: puanla(
          [
            [belirtiler.has('spontan-klonus'), 3],
            [belirtiler.has('induklenebilir-klonus'), 2],
            [belirtiler.has('okuler-klonus'), 2],
            [belirtiler.has('hiperrefleksi'), 2],
            [belirtiler.has('tremor'), 1],
          ],
          [
            [serotonerjikAjan, 2],
            [belirtiler.has('hizli-baslangic'), 1],
            [belirtiler.has('diyaforez'), 1],
          ]
        ),
        maruziyetNotu: serotonerjikAjan
          ? 'Serotonerjik ilaç maruziyeti var; serotonin sendromuna özgü bulgu işaretlenmedi. Klonus, hiperrefleksi, tremor, kas tonusu ve ateşi muayene ederek izleyin.'
          : '',
        kritikNot: hunterOlasi
          ? 'Serotonerjik ajanları derhal kesin, destekleyici soğutma/hidrasyon ve benzodiazepin uygulayın; ağır olguda siproheptadin / yoğun bakım değerlendirin.'
          : 'Hunter kuralı karşılanmadı; bu sonuç tabloyu tek başına dışlamaz. Serotonerjik ilaç öyküsünü ve doz artışını netleştirin; klonus (spontan, indüklenebilir, oküler), hiperrefleksi, tremor ve kas tonusunu yeniden muayene edin.',
      },
      {
        tablo: 'Nöroleptik Malign Sendrom (Gurrera Konsensüs)',
        eslesen: puanla(
          [
            [belirtiler.has('kursun-boru-rijidite'), 3],
            [belirtiler.has('ates-38'), 2],
            [belirtiler.has('yuksek-ck'), 2],
            [belirtiler.has('otonomik-instabilite'), 2],
          ],
          [
            [dopaminAntagonisti, 2],
            [belirtiler.has('yavas-baslangic'), 1],
          ]
        ),
        maruziyetNotu: dopaminAntagonisti
          ? 'Dopamin antagonisti maruziyeti (veya dopaminerjik ilacın kesilmesi) var; NMS’ye özgü bulgu işaretlenmedi. Rijidite, ateş, otonomik bulgular ve CK’yi izleyin.'
          : '',
        kritikNot: !dopaminAntagonisti
          ? 'Dopamin antagonisti maruziyeti (veya dopaminerjik ilacın kesilmesi) işaretlenmedi; NMS bu öykü olmadan desteklenmez. İlaç öyküsünü netleştirin; malign katatoni, serotonin sendromu, enfeksiyon/ensefalit ve metabolik nedenleri değerlendirin, vital bulguları ve CK’yi izleyin.'
          : nmsBulguSayisi >= 2
            ? 'Antipsikotiği derhal kesin, agresif İV hidrasyon, CK/böbrek fonksiyonu/miyoglobinüri takibi, benzodiazepin ve yoğun bakım (bromokriptin/dantrolen/EKT) planlayın.'
            : 'Tek NMS bulgusu işaretlendi; bu sonuç NMS’yi ne doğrular ne dışlar. Ateş, rijidite, bilinç durumu ve otonomik bulguları yeniden muayene edin, CK isteyin; enfeksiyon/ensefalit, malign katatoni, serotonin sendromu ve metabolik nedenleri değerlendirin. Sonraki antipsikotik dozundan önce hastayı yeniden değerlendirin.',
      },
      {
        tablo: 'Antikolinerjik Toksidrom',
        eslesen: puanla(
          [
            [belirtiler.has('kuru-sicak-deri'), 3],
            [belirtiler.has('midriyazis'), 2],
            [belirtiler.has('uriner-retansiyon'), 2],
          ],
          [
            [belirtiler.has('ajitasyon'), 1],
            [belirtiler.has('hizli-baslangic'), 1],
          ]
        ),
        kritikNot: 'Antikolinerjik yükü kesin, EKG (QRS/QTc) ve mesane globunu kontrol edin; antipsikotik eklemeyin.',
      },
      {
        tablo: 'Pediatrik Deliryum (CAPD) / Anti-NMDAR Ensefaliti Şüphesi',
        eslesen: puanla(
          [
            [belirtiler.has('dalgali-bilinc'), 2],
            [belirtiler.has('orofasiyal-diskinezi-nobet'), 3],
          ],
          [
            [belirtiler.has('otonomik-instabilite'), 1],
            [katatoniSuphesi && belirtiler.has('orofasiyal-diskinezi-nobet'), 2],
          ]
        ),
        kritikNot: 'Subakut davranış/katatoni + nöbet, orofasiyal diskinezi veya otonomik bulguda (Graus 2016) acil çocuk nörolojisi konsültasyonu (EEG, MRG, BOS otoantikor) isteyin.',
      },
    ]
      .map((s) =>
        s.eslesen > 0 ? s : { ...s, kritikNot: s.maruziyetNotu || 'Bu tabloya özgü klinik bulgu işaretlenmedi.' }
      )
      .sort((a, b) => b.eslesen - a.eslesen);

    const enYuksekPuan = skorlar[0].eslesen;
    const eslesenUstTablolar = enYuksekPuan > 0 ? skorlar.filter((s) => s.eslesen === enYuksekPuan) : [];
    const notSatirlari = [
      'PEDİATRİK KATATONİ & TOKSİDROM AYIRICI DEĞERLENDİRME NOTU',
      `- Bush–Francis (BFCRS) Tarama Bulgusu: ${bfcrsSayisi}/14 madde (${katatoniSuphesi ? 'Katatoni şüphesi POZİTİF — antipsikotiklerden kaçınılması ve lorazepam yanıt testi [0–15–30–60. dk] önerilir' : 'Eşik altı (<2 madde)'}).`,
      `- Hunter Serotonin Toksisitesi Karar Kuralı: ${hunterOlasi ? 'POZİTİF (Serotonin sendromu ile uyumlu nöromüsküler bulgu kümesi)' : 'Karşılanmadı'}.`,
    ];
    if (katatoniSuphesi) {
      notSatirlari.push(
        `- Lorazepam Yanıt Testi Dozu: ${lorazepamTesti.not}. Son 2 saatte parenteral olanzapin varsa ya da dışlanamıyorsa parenteral yol kullanılmaz; solunum, satürasyon ve sedasyon izlenir.`
      );
    }
    if (eslesenUstTablolar.length > 0) {
      eslesenUstTablolar.forEach((s) => {
        notSatirlari.push(`- Öncelikli Ayırıcı Sıralama: ${s.tablo} — ${s.kritikNot}`);
      });
    } else {
      notSatirlari.push('- Toksidrom / Otonomik Ayırıcı Bulgular: Özgül toksidrom belirtisi işaretlenmedi.');
    }
    skorlar
      .filter((s) => s.eslesen === 0 && s.maruziyetNotu)
      .forEach((s) => notSatirlari.push(`- İlaç Maruziyeti: ${s.maruziyetNotu}`));
    if (eslesenUstTablolar.length === 0 && katatoniSuphesi) {
      notSatirlari.push(
        '- Birincil Katatoni Yaklaşımı: Tüm D2 antagonistlerinden (antipsikotiklerden) kaçının; CK, demir, elektrolit ve organik/anti-NMDAR taraması ile lorazepam yanıt testi planlayın.'
      );
    }
    const not = notSatirlari.join('\n');

    return {
      bfcrsSayisi,
      katatoniSuphesi,
      lorazepamProtokolu,
      lorazepamTesti,
      hunterOlasi,
      ayiriciSirali: skorlar,
      konsultasyonNotu: not,
    };
  }

  function medyanBkiBul(referans, cinsiyet, yas) {
    const tablo = (referans === 'cdc2000' ? CDC_2000 : NEYZI_2015)[cinsiyet === 'erkek' ? 'erkek' : 'kiz'];
    if (yas < 8 || yas > 18) return null;
    const alt = Math.floor(yas);
    const ust = Math.ceil(yas);
    if (alt === ust) return tablo[alt];
    const oran = yas - alt;
    return Math.round((tablo[alt] + (tablo[ust] - tablo[alt]) * oran) * 100) / 100;
  }

  function bosGirdiMi(raw) {
    return raw === null || raw === undefined || String(raw).trim() === '';
  }

  function hesaplaYemeTriyaj(girdi = {}) {
    const referans = girdi.referans === 'cdc2000' ? 'cdc2000' : 'neyzi2015';
    const referansEtiket = referans === 'cdc2000' ? 'CDC 2000 (ABD 50. Persentil)' : 'Neyzi ve ark. 2015 (Türk Çocukları 50. Persentil)';

    const hatalar = [];
    function sayiOkuVeDogrula(anahtar, etiket, alt, ust) {
      const ham = girdi[anahtar];
      if (bosGirdiMi(ham)) return null;
      const n = parseKlinikSayi(ham);
      if (n === null || n < alt || n > ust) {
        hatalar.push(`${etiket} alanı ${alt}–${ust} aralığında geçerli bir sayı olmalıdır.`);
        return null;
      }
      return n;
    }

    const yas = sayiOkuVeDogrula('yas', 'Yaş', 8, 18);
    const boyCm = sayiOkuVeDogrula('boyCm', 'Boy (cm)', 100, 210);
    const kiloKg = sayiOkuVeDogrula('kiloKg', 'Ağırlık (kg)', 15, 120);
    const dogrudanMBmi = sayiOkuVeDogrula('dogrudanMBmi', 'Doğrudan %mBMI', 40, 130);
    const kalpHizi = sayiOkuVeDogrula('kalpHizi', 'Gündüz kalp hızı', 20, 220);
    const geceNabiz = sayiOkuVeDogrula('geceNabiz', 'Gece kalp hızı', 20, 220);
    const sistolikKb = sayiOkuVeDogrula('sistolikKb', 'Sistolik KB', 40, 220);
    const diyastolikKb = sayiOkuVeDogrula('diyastolikKb', 'Diyastolik KB', 20, 140);
    const ortostatikNabiz = sayiOkuVeDogrula('ortostatikNabiz', 'Ortostatik nabız artışı', 0, 120);
    const ortostatikSistolik = sayiOkuVeDogrula('ortostatikSistolik', 'Ortostatik sistolik KB değişimi', -100, 100);
    const ortostatikDiyastolik = sayiOkuVeDogrula('ortostatikDiyastolik', 'Ortostatik diyastolik KB düşüşü', 0, 100);
    const sicaklik = sayiOkuVeDogrula('sicaklik', 'Vücut sıcaklığı', 25, 43);
    const qtc = sayiOkuVeDogrula('qtc', 'EKG QTc', 250, 750);
    const akutAclikGun = sayiOkuVeDogrula('akutAclikGun', 'Akut açlık süresi', 0, 90);
    const hizliKayipYuzde = sayiOkuVeDogrula('hizliKayipYuzde', 'Kilo kaybı yüzdesi', 0, 70);

    let bki = null;
    let medyanBki = null;
    let mBmiYuzde = null;

    if (boyCm !== null && kiloKg !== null) {
      const boyM = boyCm / 100;
      bki = Math.round((kiloKg / (boyM * boyM)) * 100) / 100;
      if (yas !== null) {
        medyanBki = medyanBkiBul(referans, girdi.cinsiyet || 'kiz', yas);
        if (medyanBki) {
          mBmiYuzde = Math.round(((bki / medyanBki) * 100) * 10) / 10;
        }
      }
    }

    // Açıkça girilen doğrudan %mBMI değeri her zaman öncelik alır
    if (dogrudanMBmi !== null) {
      mBmiYuzde = Math.round(dogrudanMBmi * 10) / 10;
    }

    const ortSistolikMutlak = ortostatikSistolik !== null ? Math.abs(ortostatikSistolik) : null;

    const kirmiziBayraklar = [];
    if (kalpHizi !== null && kalpHizi < 50) {
      kirmiziBayraklar.push(`Gündüz bradikardi (KH: ${bicimMg(kalpHizi)}/dk < 50/dk)`);
    }
    if (geceNabiz !== null && geceNabiz < 45) {
      kirmiziBayraklar.push(`Uykuda ağır bradikardi (${bicimMg(geceNabiz)}/dk < 45/dk)`);
    }
    if (sistolikKb !== null && sistolikKb < 90) {
      kirmiziBayraklar.push(`Hipotansiyon (Sistolik KB: ${bicimMg(sistolikKb)} mmHg < 90 mmHg)`);
    }
    if (diyastolikKb !== null && diyastolikKb < 45) {
      kirmiziBayraklar.push(`Diyastolik hipotansiyon (${bicimMg(diyastolikKb)} mmHg < 45 mmHg)`);
    }
    if (ortostatikNabiz !== null && ortostatikNabiz > 20) {
      kirmiziBayraklar.push(`Ortostatik nabız artışı (AAP 2021; Δ nabız: +${bicimMg(ortostatikNabiz)}/dk > 20/dk)`);
    }
    if (ortSistolikMutlak !== null && ortSistolikMutlak > 20) {
      kirmiziBayraklar.push(`Ortostatik sistolik KB düşüşü (Δ KB: -${bicimMg(ortSistolikMutlak)} mmHg > 20 mmHg)`);
    }
    if (ortostatikDiyastolik !== null && ortostatikDiyastolik > 10) {
      kirmiziBayraklar.push(`Ortostatik diyastolik KB düşüşü (${bicimMg(ortostatikDiyastolik)} mmHg > 10 mmHg)`);
    }
    if (sicaklik !== null && sicaklik < 35.6) {
      kirmiziBayraklar.push(`Hipotermi (Vücut sıcaklığı: ${bicimMg(sicaklik)} °C < 35,6 °C)`);
    }
    if (mBmiYuzde !== null && mBmiYuzde <= 75) {
      kirmiziBayraklar.push(`Ağır malnütrisyon (%mBMI: %${bicimMg(mBmiYuzde)} ≤ %75 [${referansEtiket}])`);
    }
    if (hizliKayipYuzde !== null && hizliKayipYuzde >= 15) {
      kirmiziBayraklar.push(`Hızlı ve belirgin ağırlık kaybı (%${bicimMg(hizliKayipYuzde)} ≥ %15 — atipik anoreksiya / akut dekompansasyon riski)`);
    }
    if (qtc !== null && qtc > 450) {
      kirmiziBayraklar.push(`Uzamış QTc (${bicimMg(qtc)} ms > 450 ms)`);
    }
    if (girdi.hipofosfatemi || girdi.elektrolitBozuklugu) {
      kirmiziBayraklar.push('Bazal elektrolit bozukluğu (hipofosfatemi / hipokalemi / hipomagnezemi / hipoglisemi)');
    }
    if (girdi.senkopAritmi) {
      kirmiziBayraklar.push('Senkop, kardiyak aritmi veya kontrolsüz kusma/pürgasyon');
    }
    if (girdi.akutBeslenmeReddi || (akutAclikGun !== null && akutAclikGun >= 3)) {
      kirmiziBayraklar.push('Akut oral beslenme / sıvı reddi veya dehidratasyon');
    }

    const klinikVeriGirildi =
      mBmiYuzde !== null ||
      kirmiziBayraklar.length > 0 ||
      kalpHizi !== null ||
      geceNabiz !== null ||
      sistolikKb !== null ||
      diyastolikKb !== null ||
      ortostatikNabiz !== null ||
      ortSistolikMutlak !== null ||
      ortostatikDiyastolik !== null ||
      sicaklik !== null ||
      qtc !== null ||
      akutAclikGun !== null ||
      hizliKayipYuzde !== null;

    const yuksekRefeeding =
      (mBmiYuzde !== null && mBmiYuzde < 70) ||
      Boolean(girdi.hipofosfatemi) ||
      Boolean(girdi.elektrolitBozuklugu) ||
      (akutAclikGun !== null && akutAclikGun >= 5) ||
      (hizliKayipYuzde !== null && hizliKayipYuzde >= 15);

    let refeedingRiski = 'dusuk-belirsiz';
    if (yuksekRefeeding) {
      refeedingRiski = 'yuksek';
    } else if ((mBmiYuzde !== null && mBmiYuzde <= 75) || kirmiziBayraklar.length > 0) {
      refeedingRiski = 'orta-standart';
    }

    const yatisGerekli = kirmiziBayraklar.length > 0;
    const veriBekleniyor = !klinikVeriGirildi;
    const izlemProtokolu = [];

    if (veriBekleniyor) {
      izlemProtokolu.push('Boy ve ağırlık (veya doğrudan %mBMI) ile vital bulguları girerek AAP 2021 / SAHM 2022 tıbbi yatış ve ASPEN refeeding risk kademesini hesaplayın.');
    } else if (refeedingRiski === 'yuksek') {
      izlemProtokolu.push('ASPEN Yüksek Refeeding Riski: İlk karbonhidrat/kalori yüklemesinden ÖNCE tiamin (B1 vitamini) desteği başlayın ve bazal P, K, Mg eksikliğini düzeltin.');
      izlemProtokolu.push('İlk 72 saat–7 gün boyunca günde 1–2 kez serum fosfor, potasyum, magnezyum, glukoz, sıvı dengesi (ödem/kalp yetmezliği) ve sürekli kardiyak monitörizasyon izleyin.');
      izlemProtokolu.push('Çok düşük %mBMI (<%70) veya bazal hipofosfatemide dikkatli kademeli kalori artışı ve proaktif fosfat replasmanı uygulayın.');
    } else if (refeedingRiski === 'orta-standart') {
      izlemProtokolu.push('StRONG RKÇ (Garber 2021) Çerçevesi: Bazal elektrolitleri normal orta-ağır malnütrisyonda (%mBMI %70–75) yakın fosfor/elektrolit izlemi altında aşırı düşük kalorili yavaş besleme ("underfeeding") tuzağından kaçının.');
      izlemProtokolu.push('İlk 72 saat günlük serum fosfor, potasyum, magnezyum, glukoz + sabah yatak içi ortostatik vital ve kardiyak monitörizasyon planlayın.');
    } else {
      izlemProtokolu.push('Girilen ölçümlerde taranan kırmızı bayrak saptanmadı. Eksik ölçümler değerlendirilmedi; bu sonuç ayaktan izlem veya taburculuk önerisi değildir.');
    }

    const olcumOzet = [
      bki !== null ? `BKİ: ${bicimMg(bki)} kg/m²` : null,
      medyanBki !== null ? `50p Medyan BKİ: ${bicimMg(medyanBki)} kg/m² (${referansEtiket})` : `Referans: ${referansEtiket}`,
      mBmiYuzde !== null ? `%mBMI: %${bicimMg(mBmiYuzde)}` : 'Antropometri henüz girilmedi',
    ].filter(Boolean).join(' · ');

    const not = [
      'PEDİATRİ SERVİSİ YEME BOZUKLUĞU & REFEEDING KONSÜLTASYON NOTU',
      `- Antropometrik Özet: ${olcumOzet}`,
      `- Tıbbi Risk Taraması (kaynaklara göre seçilmiş ölçütler): ${
        veriBekleniyor
          ? 'Klinik ölçüm ve vital bulgu girişi bekleniyor.'
          : yatisGerekli
            ? 'TIBBİ RİSK UYARISI: Yatış gereksinimini klinik değerlendirmeyle belirleyin.'
            : 'Girilen ölçümlerde uyarı yok; eksik ölçümler değerlendirilmedi. Yatış veya ayaktan izlem kararı verilemez.'
      }`,
      ...(kirmiziBayraklar.length ? ['- Tetiklenen Kırmızı Bayraklar: ' + kirmiziBayraklar.join('; ') + '.'] : []),
      `- Refeeding Sendromu Risk Kademesi: ${refeedingRiski === 'yuksek' ? 'YÜKSEK RİSK' : refeedingRiski === 'orta-standart' ? 'ORTA / STANDART YATIŞ RİSKİ' : 'DÜŞÜK / DEĞERLENDİRME BEKLENİYOR'}.`,
      ...izlemProtokolu.map(p => `- İzlem Önerisi: ${p}`),
      '- Psikiyatrik Ortak Bakım: Yatak istirahati (bradikardi/ortostatik düzelene dek), öğün sırası ve öğün sonrası 30–60 dk yapılandırılmış gözlem/banyo-tuvalet denetimi ve aile destekli beslenme iş birliği önerilir.',
    ].join('\n');

    return {
      gecerli: !hatalar.length,
      veriBekleniyor,
      hatalar,
      referans,
      bki,
      medyanBki,
      mBmiYuzde,
      yatisGerekli,
      kirmiziBayraklar,
      refeedingRiski,
      izlemProtokolu,
      konsultasyonNotu: hatalar.length
        ? ['Ölçüm hatası. Değerlendirme eksik.', ...hatalar, ...kirmiziBayraklar].join('\n')
        : not,
    };
  }

  function temizleEleman(el) {
    while (el.firstChild) el.removeChild(el.firstChild);
  }

  function elOlustur(etiket, sinif, metin) {
    const e = document.createElement(etiket);
    if (sinif) e.className = sinif;
    if (metin !== undefined) e.textContent = metin;
    return e;
  }

  function initDom() {
    const GECERLI_TEMALAR = ['light', 'sepia', 'dark'];
    const YAZI_ADIMLARI = ['sm', 'md', 'lg', 'xl'];
    const GECERLI_ROTALAR = [
      'giris',
      'intihar-guvenlik',
      'akut-ajitasyon',
      'katatoni-toksidrom',
      'yeme-refeeding',
      'pusula',
      'test',
      'kaynakca',
    ];

    const uiDurum = { tema: 'light', yaziBoyutu: 'md' };
    try {
      const ham = typeof localStorage !== 'undefined' ? localStorage.getItem('crs_acil_ui') : null;
      if (ham) {
        const cozulmus = JSON.parse(ham);
        if (cozulmus && GECERLI_TEMALAR.includes(cozulmus.tema)) {
          uiDurum.tema = cozulmus.tema;
        }
        if (cozulmus && YAZI_ADIMLARI.includes(cozulmus.yaziBoyutu)) {
          uiDurum.yaziBoyutu = cozulmus.yaziBoyutu;
        }
      }
    } catch (_) {
      // localStorage erisimi engelliyse varsayilan bellekte devam et
    }

    function uiUygula(kaydet = false) {
      document.documentElement.dataset.theme = uiDurum.tema;
      document.documentElement.dataset.fontSize = uiDurum.yaziBoyutu;
      document.querySelectorAll('[data-tema-sec]').forEach((btn) => {
        btn.setAttribute('aria-pressed', String(btn.getAttribute('data-tema-sec') === uiDurum.tema));
      });
      if (kaydet && typeof localStorage !== 'undefined') {
        try {
          localStorage.setItem(
            'crs_acil_ui',
            JSON.stringify({ tema: uiDurum.tema, yaziBoyutu: uiDurum.yaziBoyutu })
          );
        } catch (_) {
          // Gizli sekme kota hatasini yut
        }
      }
    }
    uiUygula(false);

    document.querySelectorAll('[data-tema-sec]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const secilen = btn.getAttribute('data-tema-sec');
        if (GECERLI_TEMALAR.includes(secilen)) {
          uiDurum.tema = secilen;
          uiUygula(true);
        }
      });
    });

    const yaziBuyut = document.getElementById('yazi-buyut');
    const yaziKucult = document.getElementById('yazi-kucult');
    if (yaziBuyut) {
      yaziBuyut.addEventListener('click', () => {
        const idx = YAZI_ADIMLARI.indexOf(uiDurum.yaziBoyutu);
        uiDurum.yaziBoyutu = YAZI_ADIMLARI[Math.min(YAZI_ADIMLARI.length - 1, idx + 1)];
        uiUygula(true);
      });
    }
    if (yaziKucult) {
      yaziKucult.addEventListener('click', () => {
        const idx = YAZI_ADIMLARI.indexOf(uiDurum.yaziBoyutu);
        uiDurum.yaziBoyutu = YAZI_ADIMLARI[Math.max(0, idx - 1)];
        uiUygula(true);
      });
    }

    // Mobil menü
    const menuDugme = document.getElementById('menu-dugme');
    const yanMenu = document.getElementById('yan');
    if (menuDugme && yanMenu) {
      menuDugme.addEventListener('click', () => {
        const acik = yanMenu.classList.toggle('acik');
        menuDugme.setAttribute('aria-expanded', String(acik));
      });
    }

    // Yönlendirme (8 görünüm)
    function rotaCoz() {
      const ham = (typeof location !== 'undefined' && location.hash) ? location.hash : '#/';
      const parca = ham.replace(/^#\/?/, '').split('/')[0].trim();
      return GECERLI_ROTALAR.includes(parca) ? parca : 'giris';
    }

    function rotaGuncelle() {
      const aktifRota = rotaCoz();
      document.querySelectorAll('.view').forEach((sec) => {
        sec.classList.toggle('aktif', sec.id === 'v-' + aktifRota);
      });
      document.querySelectorAll('[data-nav]').forEach((a) => {
        const eslesti = a.getAttribute('data-nav') === aktifRota;
        a.classList.toggle('aktif', eslesti);
        if (eslesti) a.setAttribute('aria-current', 'page');
        else a.removeAttribute('aria-current');
      });
      if (yanMenu && menuDugme) {
        yanMenu.classList.remove('acik');
        menuDugme.setAttribute('aria-expanded', 'false');
      }
      if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
        window.scrollTo(0, 0);
      }
    }

    function git(rota) {
      const hedefHash = rota === 'giris' ? '#/' : '#/' + rota;
      if (typeof location !== 'undefined') {
        location.hash = hedefHash;
      }
      rotaGuncelle();
    }

    if (typeof window !== 'undefined') {
      window.addEventListener('hashchange', rotaGuncelle);
    }

    // Hızlı Arama
    const ARAMA_DIZINI = [
      {
        rota: 'intihar-guvenlik',
        baslik: '01 · Öz Kıyım Triyajı & Stanley–Brown A4 Güvenlik Planı',
        anahtar: 'intihar öz kıyım stanley brown spi asq c-ssrs nssi kesi güvenlik planı ölümcül araç kısıtlaması a4 baskı',
      },
      {
        rota: 'akut-ajitasyon',
        baslik: '02 · Pediatrik Akut Ajitasyon & Project BETA Doz Güvenliği',
        anahtar: 'ajitasyon project beta gerson risperidon olanzapin haloperidol aripiprazol lorazepam osb otizm psikoz deliryum tavan doz',
      },
      {
        rota: 'katatoni-toksidrom',
        baslik: '03 · Bush–Francis Katatoni (BFCRS), NMS, Serotonin & Anti-NMDAR',
        anahtar: 'katatoni bush francis bfcrs mutizm stupor lorazepam challenge hunter serotonin klonus gurrera nms antikolinerjik capd anti-nmdar ensefalit',
      },
      {
        rota: 'yeme-refeeding',
        baslik: '04 · Yeme Bozukluğu Tıbbi Yatış & Neyzi 2015 / Refeeding Triyajı',
        anahtar: 'yeme bozukluğu anoreksiya arfid neyzi cdc mbmi bradikardi hipotermi ortostatik refeeding hipofosfatemi tiamin strong aspen sahm aap',
      },
      {
        rota: 'pusula',
        baslik: '30 Saniyelik Acil Triyaj Pusulası',
        anahtar: 'pusula hızlı triyaj yönlendirme nöbet çağrısı',
      },
      {
        rota: 'test',
        baslik: '12 Nöbet Vakası Karar Simülasyonu',
        anahtar: 'vaka soru test sınav asistan intörn simülasyon',
      },
      {
        rota: 'kaynakca',
        baslik: '26 Hakemli Kaynakça (DOI Doğrulanmış)',
        anahtar: 'kaynakça doi literatür makale kılavuz crossref',
      },
    ];

    const araInput = document.getElementById('ara');
    const araSonuc = document.getElementById('ara-sonuc');
    if (araInput && araSonuc) {
      araInput.addEventListener('input', () => {
        const sorgu = araInput.value.trim().toLocaleLowerCase('tr-TR');
        temizleEleman(araSonuc);
        if (!sorgu) {
          araSonuc.hidden = true;
          return;
        }
        const eslesenler = ARAMA_DIZINI.filter(
          (m) =>
            m.baslik.toLocaleLowerCase('tr-TR').includes(sorgu) ||
            m.anahtar.toLocaleLowerCase('tr-TR').includes(sorgu)
        );
        if (eslesenler.length === 0) {
          araSonuc.hidden = true;
          return;
        }
        eslesenler.forEach((m) => {
          const btn = elOlustur('button', '', m.baslik);
          btn.type = 'button';
          btn.addEventListener('click', () => {
            araInput.value = '';
            araSonuc.hidden = true;
            git(m.rota);
          });
          araSonuc.appendChild(btn);
        });
        araSonuc.hidden = false;
      });
    }

    // Panoya kopyalama yardımcısı
    function panoyaKopyala(kaynakId, durumId) {
      const pre = document.getElementById(kaynakId);
      const durum = document.getElementById(durumId);
      if (!pre) return;
      const metin = pre.textContent || '';
      if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(metin).then(
          () => {
            if (durum) durum.textContent = 'Konsültasyon notu panoya kopyalandı.';
          },
          () => {
            if (durum) durum.textContent = 'Metni seçerek kopyalayabilirsiniz.';
          }
        );
      } else if (durum) {
        durum.textContent = 'Metin kutusundan seçerek kopyalayabilirsiniz.';
      }
    }

    // MODÜL 1: ÖZ KIYIM TRİYAJI & A4 GÜVENLİK PLANI
    function guncelleIntiharModulu() {
      const girdi = {};
      document.querySelectorAll('[data-intihar-bayrak]').forEach((cb) => {
        girdi[cb.getAttribute('data-intihar-bayrak')] = cb.value === 'evet' ? true : cb.value === 'hayir' ? false : null;
      });
      const sonuc = degerlendirIntiharTriyaj(girdi);
      const kutu = document.getElementById('ig-triyaj-sonuc');
      if (kutu) {
        temizleEleman(kutu);
        kutu.className =
          'sonuc-kutu ' +
          (sonuc.duzey === 'acil-yatakli-gozlem'
            ? 'seviye-kirmizi'
            : 'seviye-sari');

        const baslikMetin =
          sonuc.duzey === 'acil-yatakli-gozlem'
            ? 'ACİL 1:1 GÜVENLİ GÖZLEM & YATAKLI ÇRS KORUMA DEĞERLENDİRMESİ'
            : sonuc.duzey === 'klinik-degerlendirme'
              ? 'KLİNİK DEĞERLENDİRME GEREKİR'
              : 'TARAMA EKSİK — İZLEM KARARI VERİLEMEZ';

        kutu.appendChild(elOlustur('h4', '', baslikMetin));

        if (sonuc.tetiklenenKirmiziBayraklar.length > 0) {
          const kbBaslik = elOlustur('p', 'ust-bosluk', 'Tetiklenen Kırmızı Bayraklar:');
          kutu.appendChild(kbBaslik);
          const ulKb = elOlustur('ul', 'madde-liste');
          sonuc.tetiklenenKirmiziBayraklar.forEach((m) => ulKb.appendChild(elOlustur('li', '', m)));
          kutu.appendChild(ulKb);
        }

        const ulAdim = elOlustur('ul', 'madde-liste ust-bosluk');
        sonuc.onerilenAdimlar.forEach((a) => ulAdim.appendChild(elOlustur('li', '', a)));
        kutu.appendChild(ulAdim);
      }

      const uyari = (document.getElementById('sp-uyari')?.value || '').trim();
      const icsel = (document.getElementById('sp-icsel')?.value || '').trim();
      const sosyal = (document.getElementById('sp-sosyal')?.value || '').trim();
      const eriskin = (document.getElementById('sp-eriskin')?.value || '').trim();
      const aracKisitlama = [...document.querySelectorAll('[data-arac-kisitlama]')]
        .filter((c) => c.checked)
        .map((c) => c.getAttribute('data-arac-kisitlama'));

      const adim1El = document.getElementById('yazdir-adim-1');
      const adim2El = document.getElementById('yazdir-adim-2');
      const adim3El = document.getElementById('yazdir-adim-3');
      const adim4El = document.getElementById('yazdir-adim-4');
      const adim6El = document.getElementById('yazdir-adim-6');

      if (adim1El) adim1El.textContent = uyari || '1) ____________________________  2) ____________________________';
      if (adim2El) adim2El.textContent = icsel || '1) ____________________________  2) ____________________________';
      if (adim3El) adim3El.textContent = sosyal || '1) ____________________________  2) ____________________________';
      if (adim4El) adim4El.textContent = eriskin ? `Belirlenen erişkin rolleri: ${eriskin}` : 'Güvenilir aile üyesi / okul danışmanı:';
      if (adim6El) {
        adim6El.textContent = aracKisitlama.length
          ? aracKisitlama.map((k) => '☑ ' + (ARAC_KISITLAMA_ETIKET[k] || k)).join('\n')
          : '☐ Evdeki tüm ilaçların kilit altına alınması   ☐ Kesici/toksik araçların ve varsa ateşli silahın uzaklaştırılması   ☐ Pencere/oda güvenliği';
      }

      const notPre = document.getElementById('ig-konsultasyon-notu');
      if (notPre) {
        notPre.textContent = uretGuvenlikPlaniNotu({
          duzey: sonuc.duzey,
          tetiklenenKirmiziBayraklar: sonuc.tetiklenenKirmiziBayraklar,
          uyariIsaretleri: uyari,
          icselBasEtme: icsel,
          sosyalDestek: sosyal,
          guvenilirEriskinler: eriskin,
          aracKisitlama,
        });
      }
    }

    document.querySelectorAll('[data-intihar-bayrak], [data-arac-kisitlama]').forEach((cb) => {
      cb.addEventListener('change', guncelleIntiharModulu);
    });
    ['sp-uyari', 'sp-icsel', 'sp-sosyal', 'sp-eriskin'].forEach((id) => {
      document.getElementById(id)?.addEventListener('input', guncelleIntiharModulu);
    });
    document.querySelectorAll('[data-sp-ekle]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const hedef = document.getElementById(btn.getAttribute('data-sp-ekle'));
        const ek = (btn.getAttribute('data-metin') || '').trim();
        if (hedef && ek) {
          hedef.value = hedef.value.trim() ? `${hedef.value.trim()}; ${ek}` : ek;
          guncelleIntiharModulu();
        }
      });
    });
    document.getElementById('sp-yazdir-btn')?.addEventListener('click', () => {
      if (typeof window !== 'undefined' && typeof window.print === 'function') window.print();
    });
    document.getElementById('ig-not-kopyala')?.addEventListener('click', () =>
      panoyaKopyala('ig-konsultasyon-notu', 'ig-kopya-durum')
    );
    document.getElementById('ig-temizle')?.addEventListener('click', () => {
      document.querySelectorAll('[data-intihar-bayrak]').forEach(el => { el.value = ''; });
      document.querySelectorAll('[data-arac-kisitlama]').forEach((cb) => {
        cb.checked = false;
      });
      ['sp-uyari', 'sp-icsel', 'sp-sosyal', 'sp-eriskin'].forEach((id) => {
        const el = document.getElementById(id);
        if (el) el.value = '';
      });
      guncelleIntiharModulu();
    });

    // MODÜL 2: PEDİATRİK AKUT AJİTASYON
    function guncelleAjitasyonModulu() {
      const yas = document.getElementById('aj-yas')?.value;
      const kilo = document.getElementById('aj-kilo')?.value;
      const etiyoloji = document.getElementById('aj-etiyoloji')?.value;
      const parenteralGecmis = document.getElementById('aj-gecmis')?.value;
      const sonuc = hesaplaAjitasyonDoz({ yas, kilo, etiyoloji, parenteralGecmis });

      const kutu = document.getElementById('aj-doz-sonuc');
      if (kutu) {
        temizleEleman(kutu);
        if (!sonuc.gecerli) {
          kutu.className = 'sonuc-kutu seviye-sari';
          kutu.appendChild(elOlustur('h4', '', 'Doz hesaplanmadı'));
          kutu.appendChild(elOlustur('p', '', sonuc.hata));
        } else if (!sonuc.farmakoterapiUygun) {
          kutu.className = 'sonuc-kutu seviye-kirmizi';
          kutu.appendChild(elOlustur('h4', '', '4–5 Yaş Güvenlik Kilidi: Otomatik Farmakoterapi Hesaplanmaz'));
          const ul = elOlustur('ul', 'madde-liste');
          sonuc.genelUyarilar.forEach((u) => ul.appendChild(elOlustur('li', '', u)));
          kutu.appendChild(ul);
        } else {
          kutu.className = 'sonuc-kutu seviye-sari';
          kutu.appendChild(
            elOlustur(
              'h4',
              '',
              `Yaş Kademesi: ${sonuc.yasGrubu === '6-11' ? '6–11 Yaş (Çocuk Tek Doz Tavanı Aktif)' : '12–18 Yaş (Ergen Tek Doz Tavanı Aktif)'}`
            )
          );
          const ulUyari = elOlustur('ul', 'madde-liste');
          sonuc.genelUyarilar.forEach((u) => ulUyari.appendChild(elOlustur('li', '', u)));
          kutu.appendChild(ulUyari);

          const liste = elOlustur('div', 'doz-kart-listesi');
          sonuc.oneriler.forEach((o) => {
            const kart = elOlustur('div', 'doz-kart');
            const baslik = elOlustur('div', 'doz-kart-baslik');
            baslik.appendChild(elOlustur('span', '', `${o.ajan} (${o.yol})`));
            baslik.appendChild(
              elOlustur('span', '', o.dozMetni + (o.tavanUygulandi ? ' · [Tavan Uygulandı]' : ''))
            );
            kart.appendChild(baslik);
            kart.appendChild(elOlustur('p', 'kucuk ust-bosluk', o.uyari));
            if (o.kaynakNotu) kart.appendChild(elOlustur('p', 'kucuk ust-bosluk', o.kaynakNotu));
            liste.appendChild(kart);
          });
          kutu.appendChild(liste);
        }
      }

      const pre = document.getElementById('aj-konsultasyon-notu');
      if (pre) pre.textContent = sonuc.konsultasyonNotu || sonuc.hata || '';
    }

    ['aj-yas', 'aj-kilo'].forEach((id) => {
      document.getElementById(id)?.addEventListener('input', guncelleAjitasyonModulu);
    });
    for (const id of ['aj-etiyoloji', 'aj-gecmis']) {
      document.getElementById(id)?.addEventListener('change', guncelleAjitasyonModulu);
    }
    document.getElementById('aj-temizle')?.addEventListener('click', () => {
      for (const id of ['aj-yas', 'aj-kilo', 'aj-etiyoloji', 'aj-gecmis']) {
        document.getElementById(id).value = '';
      }
      guncelleAjitasyonModulu();
    });
    document.querySelectorAll('[data-aj-ornek]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const [y, k, e] = (btn.getAttribute('data-aj-ornek') || '').split(',');
        const yasEl = document.getElementById('aj-yas');
        const kiloEl = document.getElementById('aj-kilo');
        const etEl = document.getElementById('aj-etiyoloji');
        if (yasEl) yasEl.value = y;
        if (kiloEl) kiloEl.value = k;
        if (etEl) etEl.value = e;
        document.getElementById('aj-gecmis').value = '';
        guncelleAjitasyonModulu();
      });
    });
    document.getElementById('aj-not-kopyala')?.addEventListener('click', () =>
      panoyaKopyala('aj-konsultasyon-notu', 'aj-kopya-durum')
    );

    // MODÜL 3: KATATONİ (BFCRS) & TOKSİDROM
    const bfcrsGrid = document.getElementById('kt-bfcrs-grid');
    if (bfcrsGrid) {
      temizleEleman(bfcrsGrid);
      BFCRS_TARAMA_14.forEach((m) => {
        const cbId = 'bfcrs-' + m.id;
        const lbl = elOlustur('label', 'onay-satir');
        lbl.setAttribute('for', cbId);
        const cb = document.createElement('input');
        cb.type = 'checkbox';
        cb.id = cbId;
        cb.setAttribute('data-bfcrs', m.id);
        const sp = document.createElement('span');
        const st = elOlustur('strong', '', m.ad + ': ');
        sp.appendChild(st);
        sp.appendChild(document.createTextNode(m.ipucu));
        lbl.appendChild(cb);
        lbl.appendChild(sp);
        bfcrsGrid.appendChild(lbl);
      });
    }

    function guncelleKatatoniModulu() {
      const bfcrsSecili = [...document.querySelectorAll('[data-bfcrs]')]
        .filter((c) => c.checked)
        .map((c) => c.getAttribute('data-bfcrs'));
      const belirtiler = [...document.querySelectorAll('[data-toksidrom-belirti]')]
        .filter((c) => c.checked)
        .map((c) => c.getAttribute('data-toksidrom-belirti'));
      const serotonerjikAjan = Boolean(document.getElementById('kt-serotonerjik')?.checked);
      const dopaminAntagonisti = Boolean(document.getElementById('kt-dopamin')?.checked);

      const sonuc = degerlendirKatatoniVeToksidrom({
        bfcrsSecili,
        belirtiler,
        serotonerjikAjan,
        dopaminAntagonisti,
        yas: document.getElementById('kt-yas')?.value,
        kilo: document.getElementById('kt-kilo')?.value,
      });

      const skorRozet = document.getElementById('kt-bfcrs-skor');
      if (skorRozet) {
        skorRozet.textContent = `${sonuc.bfcrsSayisi} / 14 bulgu`;
      }

      const lorKutu = document.getElementById('kt-lorazepam-kutu');
      if (lorKutu) {
        temizleEleman(lorKutu);
        lorKutu.className = 'sonuc-kutu ust-bosluk ' + (sonuc.katatoniSuphesi ? 'seviye-kirmizi' : 'seviye-sari');
        lorKutu.appendChild(
          elOlustur(
            'h4',
            '',
            sonuc.katatoniSuphesi
              ? `Katatoni Taraması POZİTİF (${sonuc.bfcrsSayisi}/14) — Antipsikotiklerden Kaçının & Lorazepam Testi Planlayın`
              : `Katatoni Taraması Eşik Altı (${sonuc.bfcrsSayisi}/14 < 2 bulgu)`
          )
        );
        const ul = elOlustur('ul', 'madde-liste');
        sonuc.lorazepamProtokolu.forEach((p) => ul.appendChild(elOlustur('li', '', p)));
        lorKutu.appendChild(ul);
      }

      const ayKutu = document.getElementById('kt-ayirici-sonuc');
      if (ayKutu) {
        temizleEleman(ayKutu);
        ayKutu.className = 'sonuc-kutu ' + (sonuc.hunterOlasi ? 'seviye-kirmizi' : 'seviye-sari');
        ayKutu.appendChild(
          elOlustur(
            'h4',
            '',
            sonuc.hunterOlasi
              ? 'Hunter Serotonin Toksisitesi Karar Kuralı: POZİTİF'
              : 'İşaretlenen Bulgulara Göre Ayırıcı Tanı Öncelik Sırası'
          )
        );
        const liste = elOlustur('div', 'doz-kart-listesi');
        sonuc.ayiriciSirali.forEach((s) => {
          const kart = elOlustur('div', 'doz-kart');
          const bas = elOlustur('div', 'doz-kart-baslik');
          bas.appendChild(elOlustur('span', '', s.tablo));
          bas.appendChild(elOlustur('span', '', `Uyum puanı: ${s.eslesen}`));
          kart.appendChild(bas);
          kart.appendChild(elOlustur('p', 'kucuk ust-bosluk', s.kritikNot));
          liste.appendChild(kart);
        });
        ayKutu.appendChild(liste);
      }

      const pre = document.getElementById('kt-konsultasyon-notu');
      if (pre) pre.textContent = sonuc.konsultasyonNotu;
    }

    document
      .querySelectorAll('[data-bfcrs], [data-toksidrom-belirti], #kt-serotonerjik, #kt-dopamin')
      .forEach((cb) => cb.addEventListener('change', guncelleKatatoniModulu));
    ['kt-yas', 'kt-kilo'].forEach((id) => {
      document.getElementById(id)?.addEventListener('input', guncelleKatatoniModulu);
    });
    document.getElementById('kt-not-kopyala')?.addEventListener('click', () =>
      panoyaKopyala('kt-konsultasyon-notu', 'kt-kopya-durum')
    );
    document.getElementById('kt-temizle')?.addEventListener('click', () => {
      document
        .querySelectorAll('[data-bfcrs], [data-toksidrom-belirti], #kt-serotonerjik, #kt-dopamin')
        .forEach((cb) => {
          cb.checked = false;
        });
      ['kt-yas', 'kt-kilo'].forEach((id) => {
        const el = document.getElementById(id);
        if (el) el.value = '';
      });
      guncelleKatatoniModulu();
    });

    // MODÜL 4: YEME BOZUKLUĞU & REFEEDING
    function guncelleYemeModulu() {
      const sonuc = hesaplaYemeTriyaj({
        referans: document.getElementById('yb-referans')?.value || 'neyzi2015',
        cinsiyet: document.getElementById('yb-cinsiyet')?.value || 'kiz',
        yas: document.getElementById('yb-yas')?.value,
        boyCm: document.getElementById('yb-boy')?.value,
        kiloKg: document.getElementById('yb-kilo')?.value,
        dogrudanMBmi: document.getElementById('yb-dogrudan-mbmi')?.value,
        kalpHizi: document.getElementById('yb-kh')?.value,
        geceNabiz: document.getElementById('yb-gece-nabiz')?.value,
        sistolikKb: document.getElementById('yb-sistolik')?.value,
        diyastolikKb: document.getElementById('yb-diyastolik')?.value,
        ortostatikNabiz: document.getElementById('yb-ort-nabiz')?.value,
        ortostatikSistolik: document.getElementById('yb-ort-sistolik')?.value,
        ortostatikDiyastolik: document.getElementById('yb-ort-diyastolik')?.value,
        sicaklik: document.getElementById('yb-sicaklik')?.value,
        qtc: document.getElementById('yb-qtc')?.value,
        akutAclikGun: document.getElementById('yb-aclik-gun')?.value,
        hizliKayipYuzde: document.getElementById('yb-kayip-yuzde')?.value,
        hipofosfatemi: document.getElementById('yb-hipofosfatemi')?.checked,
        elektrolitBozuklugu: document.getElementById('yb-elektrolit')?.checked,
        senkopAritmi: document.getElementById('yb-senkop')?.checked,
        akutBeslenmeReddi: document.getElementById('yb-beslenme-reddi')?.checked,
      });

      const kutu = document.getElementById('yb-triyaj-sonuc');
      if (kutu) {
        temizleEleman(kutu);
        if (!sonuc.gecerli) {
          kutu.className = sonuc.yatisGerekli ? 'sonuc-kutu seviye-kirmizi' : 'sonuc-kutu seviye-sari';
          kutu.appendChild(elOlustur('h4', '', sonuc.yatisGerekli
            ? 'Tıbbi Risk Uyarısı — Hatalı ölçümleri de düzeltin'
            : 'Geçerli Klinik Ölçüm Aralığı Girin'));
          const ulHata = elOlustur('ul', 'madde-liste ust-bosluk');
          [...sonuc.kirmiziBayraklar, ...sonuc.hatalar].forEach((h) => ulHata.appendChild(elOlustur('li', '', h)));
          kutu.appendChild(ulHata);
        } else if (sonuc.veriBekleniyor) {
          kutu.className = 'sonuc-kutu seviye-sari';
          kutu.appendChild(
            elOlustur('h4', '', 'Ölçüm Bekleniyor — Boy/Ağırlık, %mBMI veya Vital Bulguları Girin')
          );
          const ulProt = elOlustur('ul', 'madde-liste ust-bosluk');
          sonuc.izlemProtokolu.forEach((p) => ulProt.appendChild(elOlustur('li', '', p)));
          kutu.appendChild(ulProt);
        } else {
          kutu.className =
            'sonuc-kutu ' +
            (sonuc.yatisGerekli || sonuc.refeedingRiski === 'yuksek' ? 'seviye-kirmizi' : 'seviye-sari');

          const baslik = sonuc.yatisGerekli
            ? 'Tıbbi Risk Uyarısı — Yatış Gereksinimini Klinik Olarak Değerlendirin'
            : 'Girilen Ölçümlerde Uyarı Yok — Eksik Ölçümler Değerlendirilmedi';
          kutu.appendChild(elOlustur('h4', '', baslik));

          const metrikSatir = [
            sonuc.bki !== null ? `Hesaplanan BKİ: ${bicimMg(sonuc.bki)} kg/m²` : null,
            sonuc.medyanBki !== null ? `50p Medyan BKİ: ${bicimMg(sonuc.medyanBki)} kg/m²` : null,
            sonuc.mBmiYuzde !== null ? `%mBMI: %${bicimMg(sonuc.mBmiYuzde)}` : '%mBMI hesaplamak için boy/ağırlık veya doğrudan %mBMI girin',
            `Refeeding Riski: ${
              sonuc.refeedingRiski === 'yuksek'
                ? 'YÜKSEK RİSK'
                : sonuc.refeedingRiski === 'orta-standart'
                  ? 'ORTA / STANDART YATIŞ RİSKİ'
                  : 'DÜŞÜK / BELİRSİZ'
            }`,
          ]
            .filter(Boolean)
            .join(' · ');
          kutu.appendChild(elOlustur('p', 'ust-bosluk', metrikSatir));

          if (sonuc.kirmiziBayraklar.length > 0) {
            const ulKb = elOlustur('ul', 'madde-liste ust-bosluk');
            sonuc.kirmiziBayraklar.forEach((b) => ulKb.appendChild(elOlustur('li', '', b)));
            kutu.appendChild(ulKb);
          }

          const ulProt = elOlustur('ul', 'madde-liste ust-bosluk');
          sonuc.izlemProtokolu.forEach((p) => ulProt.appendChild(elOlustur('li', '', p)));
          kutu.appendChild(ulProt);
        }
      }

      const pre = document.getElementById('yb-konsultasyon-notu');
      if (pre) pre.textContent = sonuc.konsultasyonNotu;
    }

    ['yb-referans', 'yb-cinsiyet'].forEach((id) => {
      document.getElementById(id)?.addEventListener('change', guncelleYemeModulu);
    });
    [
      'yb-yas',
      'yb-boy',
      'yb-kilo',
      'yb-dogrudan-mbmi',
      'yb-kh',
      'yb-gece-nabiz',
      'yb-sistolik',
      'yb-diyastolik',
      'yb-ort-nabiz',
      'yb-ort-sistolik',
      'yb-ort-diyastolik',
      'yb-sicaklik',
      'yb-qtc',
      'yb-aclik-gun',
      'yb-kayip-yuzde',
    ].forEach((id) => {
      document.getElementById(id)?.addEventListener('input', guncelleYemeModulu);
    });
    ['yb-hipofosfatemi', 'yb-elektrolit', 'yb-senkop', 'yb-beslenme-reddi'].forEach((id) => {
      document.getElementById(id)?.addEventListener('change', guncelleYemeModulu);
    });
    document.getElementById('yb-not-kopyala')?.addEventListener('click', () =>
      panoyaKopyala('yb-konsultasyon-notu', 'yb-kopya-durum')
    );
    document.getElementById('yb-temizle')?.addEventListener('click', () => {
      [
        'yb-boy',
        'yb-kilo',
        'yb-dogrudan-mbmi',
        'yb-kh',
        'yb-gece-nabiz',
        'yb-sistolik',
        'yb-diyastolik',
        'yb-ort-nabiz',
        'yb-ort-sistolik',
        'yb-ort-diyastolik',
        'yb-sicaklik',
        'yb-qtc',
        'yb-aclik-gun',
        'yb-kayip-yuzde',
      ].forEach((id) => {
        const el = document.getElementById(id);
        if (el) el.value = '';
      });
      ['yb-hipofosfatemi', 'yb-elektrolit', 'yb-senkop', 'yb-beslenme-reddi'].forEach((id) => {
        const cb = document.getElementById(id);
        if (cb) cb.checked = false;
      });
      guncelleYemeModulu();
    });

    // TRİYAJ PUSULASI
    document.querySelectorAll('[data-pusula-hedef]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const hedef = btn.getAttribute('data-pusula-hedef');
        if (hedef) git(hedef);
      });
    });

    // 12 NÖBET VAKASI SİMÜLASYONU (Sıfır localStorage kalıcılığı)
    const vakaYanitlari = new Map();
    const testListe = document.getElementById('test-liste');
    const testSkor = document.getElementById('test-skor');

    function skorGuncelle() {
      let dogruSayisi = 0;
      VAKA_SORULARI_12.forEach((v) => {
        if (vakaYanitlari.get(v.id) === v.dogru) dogruSayisi += 1;
      });
      if (testSkor) testSkor.textContent = `${dogruSayisi} / ${VAKA_SORULARI_12.length} doğru`;
    }

    function vakalariOlustur() {
      if (!testListe) return;
      temizleEleman(testListe);
      VAKA_SORULARI_12.forEach((v, idx) => {
        const kart = elOlustur('article', 'vaka-kart');
        kart.setAttribute('data-vaka-id', v.id);
        kart.appendChild(elOlustur('p', 'ust-baslik', `Nöbet Vakası ${String(idx + 1).padStart(2, '0')} · ${v.modul}`));
        kart.appendChild(elOlustur('h3', '', v.soru));

        const secDiv = elOlustur('div', 'vaka-secenekler');
        const aciklamaDiv = elOlustur('div', 'vaka-aciklama');
        aciklamaDiv.hidden = true;

        v.secenekler.forEach((secMetin, sIdx) => {
          const btn = elOlustur('button', 'vaka-secenek', secMetin);
          btn.type = 'button';
          if (sIdx === v.dogru) btn.setAttribute('data-dogru', '1');
          btn.addEventListener('click', () => {
            vakaYanitlari.set(v.id, sIdx);
            [...secDiv.children].forEach((cBtn, cIdx) => {
              cBtn.classList.remove('dogru-secim', 'yanlis-secim');
              if (cIdx === v.dogru) cBtn.classList.add('dogru-secim');
              else if (cIdx === sIdx) cBtn.classList.add('yanlis-secim');
            });
            temizleEleman(aciklamaDiv);
            aciklamaDiv.appendChild(
              elOlustur(
                'strong',
                '',
                sIdx === v.dogru ? 'Doğru Klinik Yaklaşım: ' : 'Klinik Gerekçe: '
              )
            );
            aciklamaDiv.appendChild(document.createTextNode(v.aciklama + ' '));
            const doiA = elOlustur('a', '', `DOI: ${v.doi}`);
            doiA.href = `https://doi.org/${v.doi}`;
            doiA.target = '_blank';
            doiA.rel = 'noopener noreferrer';
            aciklamaDiv.appendChild(doiA);
            aciklamaDiv.hidden = false;
            skorGuncelle();
          });
          secDiv.appendChild(btn);
        });

        kart.appendChild(secDiv);
        kart.appendChild(aciklamaDiv);
        testListe.appendChild(kart);
      });
      skorGuncelle();
    }

    document.getElementById('test-sifirla')?.addEventListener('click', () => {
      vakaYanitlari.clear();
      vakalariOlustur();
    });

    // KAYNAKÇA MODÜL FİLTRESİ
    document.querySelectorAll('[data-kaynak-filtre]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const filtre = btn.getAttribute('data-kaynak-filtre') || 'tumu';
        document.querySelectorAll('[data-kaynak-filtre]').forEach((b) =>
          b.classList.toggle('aktif', b === btn)
        );
        document.querySelectorAll('#kaynakca-liste li[data-kaynak-modul]').forEach((li) => {
          li.hidden = filtre !== 'tumu' && li.getAttribute('data-kaynak-modul') !== filtre;
        });
      });
    });

    // İlk yükleme hesaplamaları
    guncelleIntiharModulu();
    guncelleAjitasyonModulu();
    guncelleKatatoniModulu();
    guncelleYemeModulu();
    vakalariOlustur();
    rotaGuncelle();

    // Çevrimdışı PWA Service Worker kaydı
    if (
      typeof navigator !== 'undefined' &&
      'serviceWorker' in navigator &&
      typeof location !== 'undefined' &&
      /^https?:$/i.test(location.protocol || '')
    ) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }
  }

  globalThis.CRSAcil = {
    NEYZI_2015,
    CDC_2000,
    BFCRS_TARAMA_14,
    ARAC_KISITLAMA_ETIKET,
    KAYNAKCA,
    VAKA_SORULARI_12,
    parseKlinikSayi,
    degerlendirIntiharTriyaj,
    uretGuvenlikPlaniNotu,
    hesaplaAjitasyonDoz,
    degerlendirKatatoniVeToksidrom,
    medyanBkiBul,
    hesaplaYemeTriyaj,
    initDom,
  };

  if (typeof document !== 'undefined' && document.getElementById('icerik')) {
    initDom();
  }
})();
