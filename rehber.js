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

  const KAYNAKCA_25 = [
    { id: 'k-stanley2012', doi: '10.1016/j.cbpra.2011.01.001', modul: 'intihar-guvenlik', atif: 'Stanley B, Brown GK (2012). Safety Planning Intervention: A Brief Intervention to Mitigate Suicide Risk. Cognitive and Behavioral Practice, 19(2), 256–264.' },
    { id: 'k-posner2011', doi: '10.1176/appi.ajp.2011.10111704', modul: 'intihar-guvenlik', atif: 'Posner K, Brown GK, Stanley B, et al. (2011). The Columbia–Suicide Severity Rating Scale (C-SSRS): Initial Validity and Internal Consistency Findings. Am J Psychiatry, 168(12), 1266–1277.' },
    { id: 'k-stanley2018', doi: '10.1001/jamapsychiatry.2018.1776', modul: 'intihar-guvenlik', atif: 'Stanley B, Brown GK, Brenner LA, et al. (2018). Comparison of the Safety Planning Intervention With Follow-up vs Usual Care of Suicidal Patients Treated in the Emergency Department. JAMA Psychiatry, 75(9), 894–900.' },
    { id: 'k-horowitz2012', doi: '10.1001/archpediatrics.2012.1276', modul: 'intihar-guvenlik', atif: 'Horowitz LM, Bridge JA, Teach SJ, et al. (2012). Ask Suicide-Screening Questions (ASQ): A Brief Instrument for the Pediatric Emergency Department. Arch Pediatr Adolesc Med, 166(12), 1170–1176.' },
    { id: 'k-nuij2021', doi: '10.1192/bjp.2021.50', modul: 'intihar-guvenlik', atif: 'Nuij C, van Ballegooijen W, De Beurs D, et al. (2021). Safety planning-type interventions for suicide prevention: meta-analysis. Br J Psychiatry, 219(2), 419–426.' },
    { id: 'k-barber2014', doi: '10.1016/j.amepre.2014.05.028', modul: 'intihar-guvenlik', atif: 'Barber CW, Miller MJ (2014). Reducing a Suicidal Person’s Access to Lethal Means of Suicide: A Research Agenda. Am J Prev Med, 47(3 Suppl 2), S264–S272.' },
    { id: 'k-gerson2019', doi: '10.5811/westjem.2019.1.41344', modul: 'akut-ajitasyon', atif: 'Gerson R, Malas N, Feuer V, Silver GH, Prasad R, Mroczkowski MM (2019). Best Practices for Evaluation and Treatment of Agitated Children and Adolescents (BETA). West J Emerg Med, 20(2), 409–418.' },
    { id: 'k-chun2016a', doi: '10.1542/peds.2016-1570', modul: 'akut-ajitasyon', atif: 'Chun TH, Mace SE, Katz ER; AAP Committee on Pediatric Emergency Medicine (2016). Evaluation and Management of Children and Adolescents With Acute Mental Health or Behavioral Problems: Part I. Pediatrics, 138(3), e20161570.' },
    { id: 'k-chun2016b', doi: '10.1542/peds.2016-1573', modul: 'akut-ajitasyon', atif: 'Chun TH, Mace SE, Katz ER; AAP Committee on Pediatric Emergency Medicine (2016). Evaluation and Management of Children With Acute Mental Health or Behavioral Problems: Part II. Pediatrics, 138(3), e20161573.' },
    { id: 'k-richmond2012', doi: '10.5811/westjem.2011.9.6864', modul: 'akut-ajitasyon', atif: 'Richmond JS, Berlin JS, Fishkind AB, et al. (2012). Verbal De-escalation of the Agitated Patient: Consensus Statement of Project BETA. West J Emerg Med, 13(1), 17–25.' },
    { id: 'k-mcguire2016', doi: '10.1542/peds.2015-2851L', modul: 'akut-ajitasyon', atif: 'McGuire K, Fung LK, Hagopian L, et al. (2016). Irritability and Problem Behavior in Autism Spectrum Disorder: A Practice Pathway for Pediatric Primary Care. Pediatrics, 137(Suppl 2), S136–S148.' },
    { id: 'k-bush1996', doi: '10.1111/j.1600-0447.1996.tb09814.x', modul: 'katatoni-toksidrom', atif: 'Bush G, Fink M, Petrides G, Dowling F, Francis A (1996). Catatonia. I. Rating scale and standardized examination (BFCRS). Acta Psychiatr Scand, 93(2), 129–136.' },
    { id: 'k-sorg2018', doi: '10.1016/j.psym.2018.05.012', modul: 'katatoni-toksidrom', atif: 'Sorg EM, Chaney-Catchpole M, Hazen EP (2018). Pediatric Catatonia: A Case Series-Based Review of Presentation, Evaluation, and Management. Psychosomatics, 59(6), 531–538.' },
    { id: 'k-rogers2023', doi: '10.1177/02698811231158232', modul: 'katatoni-toksidrom', atif: 'Rogers JP, Oldham MA, Fricchione G, et al. (2023). Evidence-based consensus guidelines for the management of catatonia: British Association for Psychopharmacology recommendations. J Psychopharmacol, 37(4), 327–369.' },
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
        'Yalnızca yazılı güvenlik planı verip ertesi hafta polikliniğe çağırmak',
        'Acil serviste 1:1 güvenli gözlem altında tutmak, tıbbi/toksikolojik güvenliği sağlamak ve yataklı ÇRS koruması için değerlendirmek',
        'Düşük doz benzodiazepin reçete edip eve göndermek',
        'Sayısal bir ölçekten kesme puanı altında kalırsa taburcu etmek',
      ],
      dogru: 1,
      aciklama: 'Yakın dönem durdurulan/vazgeçilen girişim + özgül yöntem/plan + güvenli bakımveren ve araç kısıtlama eksikliği, sayısal ölçek puanından bağımsız olarak 1:1 güvenli gözlem ve yataklı koruma kırmızı bayrağıdır.',
      doi: '10.1176/appi.ajp.2011.10111704',
    },
    {
      id: 'v3',
      modul: 'intihar-guvenlik',
      soru: 'Stanley–Brown Güvenlik Planı Müdahalesinin (SPI) acil serviste ölümcül araç kısıtlaması danışmanlığı ve taburculuk sonrası erken temasla birlikte uygulanmasına ilişkin JAMA Psychiatry çalışmasının temel bulgusu nedir?',
      secenekler: [
        'Yalnızca yataklı servis hastalarında etkili olup acil serviste fark yaratmamıştır',
        'Olağan bakıma kıyasla intihar davranışını yaklaşık yarıya indirmiş ve ayaktan tedaviye katılımı iki kattan fazla artırmıştır',
        'İmzalı "intihar etmeme sözleşmesi" ile aynı klinik mekanizmaya sahiptir',
        'Ailenin sürece katılması etkinliği azaltmaktadır',
      ],
      dogru: 1,
      aciklama: 'Stanley ve ark. (2018) acil serviste SPI + izlem telefonunun intihar davranışını anlamlı azalttığını ve tedaviye bağlanmayı iki kat artırdığını göstermiştir; "intihar etmeme sözleşmesi" ise kanıtsızdır ve güvenlik planının yerini tutmaz.',
      doi: '10.1001/jamapsychiatry.2018.1776',
    },
    {
      id: 'v4',
      modul: 'akut-ajitasyon',
      soru: '9 yaşında, sözel iletişimi sınırlı otizm spektrum bozukluğu (OSB) tanılı çocuk (32 kg) son 6 saattir başını vurma ve ajitasyonla acile getiriliyor. İlk adım olarak hangisi önceliklidir?',
      secenekler: [
        'Hemen İM lorazepam uygulamak',
        'Duyusal yükü azaltıp (sessiz/loş ortam, bakımveren desteği) diş apsesi, otit, konstipasyon, üriner retansiyon, kırık veya kornea abrazyonu gibi gizli ağrı/tıbbi nedenleri dışlamak',
        'Yüksek doz İM haloperidol + difenhidramin kombine etmek',
        'Fiziksel tespit uygulayıp sakinleşmesini beklemek',
      ],
      dogru: 1,
      aciklama: 'Konuşamayan OSB/ZY çocukta akut ajitasyonun en sık gözden kaçan nedeni ifade edilemeyen somatik ağrıdır (konstipasyon, diş ağrısı, otit, glob vezikale). Benzodiazepinler paradoksal disinhibisyon yapabilir.',
      doi: '10.1542/peds.2015-2851L',
    },
    {
      id: 'v5',
      modul: 'akut-ajitasyon',
      soru: 'Akut manik/psikotik ajitasyonla başvuran 16 yaşında ergene acil serviste İM olanzapin uygulanıyor. 20 dakika sonra ajitasyonu sürdüğü için nöbetçi hekim İM lorazepam eklemeyi düşünüyor. Project BETA kılavuzuna göre en doğru uyarı hangisidir?',
      secenekler: [
        'Her iki ajan sinerjik olduğu için aynı enjektörde uygulanabilir',
        'Parenteral olanzapin ile parenteral benzodiazepin eşzamanlı veya 1–2 saat içinde kesinlikle kombine edilmez; ağır kardiyorespiratuvar depresyon ve hipotansiyon riski taşır',
        'Yalnızca 12 yaş altında sakıncalıdır, ergende güvenlidir',
        'Yan etkiyi önlemek için İV biperiden eklenmelidir',
      ],
      dogru: 1,
      aciklama: 'Parenteral olanzapin ile parenteral benzodiazepinlerin yakın zamanlı birlikte uygulanması bradikardi, hipotansiyon ve ölümcül solunum depresyonu riski nedeniyle kontrendikedir.',
      doi: '10.5811/westjem.2019.1.41344',
    },
    {
      id: 'v6',
      modul: 'akut-ajitasyon',
      soru: 'Pediatri yoğun bakımdan servise yeni çıkan 11 yaşında çocukta (52 kg) akşam saatlerinde kötüleşen dikkat dağınıklığı, görsel varsanılar, dalgalı bilinç ve ajitasyon gelişiyor (CAPD pozitif deliryum). Hangi farmakolojik yaklaşımdan özellikle kaçınılmalıdır?',
      secenekler: [
        'Altta yatan enfeksiyon, hipoksi, elektrolit ve iyatrojenik ilaç yükünü gözden geçirmek',
        'Sedasyon amacıyla difenhidramin/hidroksizin (antikolinerjik) veya rutin benzodiazepin başlamak',
        'Gece-gündüz döngüsü, gözlük/işitme desteği ve aile varlığıyla çevresel oryantasyon sağlamak',
        'Ağır fiziksel tehlike varsa QTc kontrolüyle düşük doz risperidon/haloperidol düşünmek',
      ],
      dogru: 1,
      aciklama: 'Pediatrik deliryumda antikolinerjikler (difenhidramin, hidroksizin, biperiden) ve sedatif yoksunluğu dışındaki benzodiazepinler deliryumu belirgin biçimde ağırlaştırır.',
      doi: '10.1097/CCM.0b013e3182a66b76',
    },
    {
      id: 'v7',
      modul: 'katatoni-toksidrom',
      soru: '14 yaşında ergen; 3 gündür konuşmama (mutizm), boşluğa sabit bakma, yeme-içmeyi reddetme ve muayenede kolunun bırakıldığı pozisyonda kalması (katalepsi/postür alma) ile getiriliyor. Bu aşamada en kritik ilaç güvenliği kuralı ve tanısal test hangisidir?',
      secenekler: [
        'Psikoz düşünerek yüksek potensli İM haloperidol başlamak',
        'Malign katatoni/NMS tetikleme riski nedeniyle antipsikotiklerden kaçınmak/kesmek ve BFCRS puanlayarak 1–2 mg lorazepam yanıt testini (0–15–30–60. dk) uygulamak',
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
        'Serotonin Sendromu — serotonerjik ajan varlığında nöromüsküler hiperaktivite (klonus + hiperrefleksi) ve <24 saatte hızlı başlangıç',
        'Antikolinerjik Toksidrom — yoğun terleme ve hiperrefleksi',
        'Malign Hipertermi — uçucu anestezik maruziyeti olmadan gelişmesi',
      ],
      dogru: 1,
      aciklama: 'Hunter ölçütlerinde serotonerjik ajan varlığında spontan klonus veya indüklenebilir/oküler klonus + ajitasyon/diyaforez/hipertoni/ateş serotonin toksisitesini yüksek duyarlılıkla tanımlar; NMS ise bradikinezi, kurşun boru rijiditesi ve günler süren başlangıçla seyreder.',
      doi: '10.1093/qjmed/hcg109',
    },
    {
      id: 'v9',
      modul: 'katatoni-toksidrom',
      soru: 'Öncesinde sağlıklı 13 yaşında kız hastada 10 gün içinde gelişen akut davranış değişikliği, uykusuzluk, katatonik mutizm, orofasiyal diskineziler, kısa fokal nöbet ve otonomik dalgalanma mevcut. Çocuk nörolojisi ile birlikte öncelikle hangi tablo dışlanmalıdır?',
      secenekler: [
        'Basit konversiyon bozukluğu',
        'Anti-NMDAR reseptör otoimmün ensefaliti',
        'Tipik dikkat eksikliği hiperaktivite bozukluğu alevlenmesi',
        'Yalnızca mevsimsel duygudurum bozukluğu',
      ],
      dogru: 1,
      aciklama: 'Graus ve ark. (2016) ölçütlerine göre subakut psikiyatrik/katatonik belirtilere eşlik eden konuşma bozukluğu, diskinezi/hareket bozukluğu, nöbet veya otonomik instabilite pediatrik anti-NMDAR ensefaliti için birincil kırmızı bayraktır.',
      doi: '10.1016/S1474-4422(15)00401-9',
    },
    {
      id: 'v10',
      modul: 'yeme-refeeding',
      soru: '4 ayda 14 kg kaybeden 15 yaşında anoreksiya nervoza tanılı ergenin pediatri acil muayenesinde gündüz istirahat nabzı 44/dk, kan basıncı 84/48 mmHg, vücut sıcaklığı 35.3 °C ve ayağa kalkınca nabız artışı +28/dk ölçülüyor. AAP (2021) ve SAHM (2022) kılavuzlarına göre karar ne olmalıdır?',
      secenekler: [
        'Laboratuvar sonuçları normalse poliklinik diyet listesiyle eve göndermek',
        'Bradikardi (<50/dk), hipotansiyon (<90/45 mmHg), hipotermi (<35.6 °C) ve ortostatik instabilite (>20/dk) nedeniyle acil pediatri servisi tıbbi yatışı ve kardiyak monitörizasyon önermek',
        'Kardiyak yükü artırmak için yoğun aerobik egzersiz önermek',
        'Yalnızca fluoksetin başlayıp 1 ay sonra görmek',
      ],
      dogru: 1,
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
        'Hipofosfatemi (eşlik edebilen hipokalemi ve hipomagnezemiyle birlikte) — beslenme öncesi tiamin (B1 vitamini) desteği',
        'Hiperkalsemi — D vitamini bolus dozu',
        'Polisitemi — folik asit',
      ],
      dogru: 1,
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

    const herhangiVeri =
      kirmizi.length > 0 ||
      Boolean(girdi.pasifOlumDusuncesi) ||
      Boolean(girdi.niyetsizGeciciDusunce) ||
      Boolean(girdi.nssiOykusu);

    if (!herhangiVeri) {
      return {
        duzey: 'veri-bekleniyor',
        tetiklenenKirmiziBayraklar: [],
        onerilenAdimlar: [
          'ASQ / C-SSRS tarama alanlarını işaretleyerek klinik risk çerçevesini görüntüleyin.',
        ],
      };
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

    const notlar = [
      'Stanley–Brown 6 adımlı Kişisel Güvenlik Planını gençle birlikte somut ifadelerle doldurun ve A4 kopyasını aileye teslim edin.',
      'Bakımverenle ev içi ölümcül araç kısıtlamasını (tüm ilaçların kilitlenmesi, kesici/toksik maddelerin ve varsa ateşli silahın uzaklaştırılması) teyit edin.',
      '24–72 saat içinde erken ÇRS poliklinik kontrol randevusunu ve kötüleşme halinde 112 / Çocuk Acil başvuru eşiğini yazılı olarak netleştirin.',
    ];
    if (girdi.nssiOykusu) {
      notlar.push('Öz kıyım niyetsiz kendine zarar verme (NSSI) işlevini (duygu regülasyonu / gerginlik azaltma) ve yakın dönem niyet kaymasını her vizitte yeniden sorgulayın.');
    }

    return {
      duzey: 'yakin-ayaktan-guvenlik-plani',
      tetiklenenKirmiziBayraklar: [],
      onerilenAdimlar: notlar,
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
    } else {
      satirlar.push('Klinik Triyaj Çerçevesi: Akut yatış kırmızı bayrağı saptanmadı; güvenilir bakımveren gözetimi altında Stanley–Brown Kişisel Güvenlik Planı ve 24–72 saat içinde yakın ÇRS kontrolü planlandı.');
    }

    satirlar.push('');
    satirlar.push('Stanley–Brown 6 Adımlı Güvenlik Planı Özeti:');
    satirlar.push('1. Uyarı İşaretleri: ' + (plan.uyariIsaretleri || 'Görüşmede ele alındı.'));
    satirlar.push('2. İçsel Baş Etme Adımları: ' + (plan.icselBasEtme || 'Görüşmede ele alındı.'));
    satirlar.push('3. Güvenli Sosyal Ortamlar / Kişiler: ' + (plan.sosyalDestek || 'Görüşmede ele alındı.'));
    satirlar.push('4. Yardım İstenecek Güvenilir Erişkin Rolleri: ' + (plan.guvenilirEriskinler || 'Aile / bakımveren.'));
    satirlar.push('5. Acil Başvuru Hatları: 112 Acil Çağrı Merkezi, en yakın Çocuk Acil / Psikiyatri Acil Servisi ve takip eden ÇRS Polikliniği.');

    const seciliAraclar = Array.isArray(plan.aracKisitlama) ? plan.aracKisitlama : [];
    const aracMetni = seciliAraclar.length
      ? seciliAraclar.map(k => ARAC_KISITLAMA_ETIKET[k] || k).join(' ')
      : 'Bakımverene evdeki tüm ilaçların kilitlenmesi, kesici/toksik araçların ve varsa ateşli silahın uzaklaştırılması danışmanlığı verildi.';
    satirlar.push('6. Ev İçi Ölümcül Araç Kısıtlaması: ' + aracMetni);
    satirlar.push('');
    satirlar.push('Not: Bu metin hasta kimlik verisi içermez; klinik karar destek özeti olup hekim değerlendirmesiyle birlikte dosyaya işlenir.');
    return satirlar.join('\n');
  }

  function hesaplaMgKgAralik(kilo, minMgKg, maxMgKg, tavanMg, altSinirMg = 0) {
    const hamMin = Math.max(altSinirMg, kilo * minMgKg);
    const hamMax = Math.max(altSinirMg, kilo * maxMgKg);
    const tavanUygulandi = hamMin > tavanMg || hamMax > tavanMg;
    const dMin = Math.min(hamMin, tavanMg);
    const dMax = Math.min(hamMax, tavanMg);
    const aralik = Math.abs(dMax - dMin) < 0.01 ? `${bicimMg(dMax)} mg` : `${bicimMg(dMin)}–${bicimMg(dMax)} mg`;
    return { aralik, tavanUygulandi };
  }

  function hesaplaAjitasyonDoz(girdi = {}) {
    const yas = parseKlinikSayi(girdi.yas);
    const kilo = parseKlinikSayi(girdi.kilo);
    const etiyoloji = girdi.etiyoloji || 'osb';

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

    const cocukMu = yas < 12;
    const yasGrubu = cocukMu ? '6-11' : '12-18';
    const oneriler = [];

    if (etiyoloji === 'osb') {
      genelUyarilar.push('OSB / Zihinsel Yetersizlikte benzodiazepinler ve difenhidramin sık paradoksal disinhibisyon/ajitasyon artışı yapar; kaçının.');
      const rispTavan = cocukMu ? (kilo < 40 ? 0.5 : 1) : 1;
      const risp = hesaplaMgKgAralik(kilo, 0.01, 0.02, rispTavan, 0.25);
      oneriler.push({
        ajan: 'Risperidon',
        yol: 'PO (tablet / oral solüsyon)',
        dozMetni: `${risp.aralik} tek doz (0,01–0,02 mg/kg; tek doz tavanı: ${bicimMg(rispTavan)} mg)`,
        tavanMg: rispTavan,
        tavanUygulandi: risp.tavanUygulandi,
        uyari: 'Somatik ağrı/konstipasyon dışlandıktan sonra oral ilk seçenek; sedasyon ve EPS açısından izleyin.',
      });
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
      const olaAralik = cocukMu ? '1,25–2,5 mg (PO/ODT)' : '2,5–5 mg (PO/ODT veya oral alamayanda İM)';
      oneriler.push({
        ajan: 'Olanzapin',
        yol: cocukMu ? 'PO / ODT (<12 yaş sınırlı veri)' : 'PO / ODT / İM',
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
      });
    } else {
      genelUyarilar.push('Sempatomimetik intoksikasyonu veya şiddetli akut anksiyete krizinde deliryum, solunum depresyonu ve OSB paradoksal reaksiyon olasılığını dışlayın.');
      const lorTavan = cocukMu ? 1 : 2;
      const lor = hesaplaMgKgAralik(kilo, 0.025, 0.05, lorTavan, 0.25);
      oneriler.push({
        ajan: 'Lorazepam',
        yol: 'PO / İM / İV',
        dozMetni: `${lor.aralik} tek doz (0,025–0,05 mg/kg; tek doz tavanı: ${bicimMg(lorTavan)} mg)`,
        tavanMg: lorTavan,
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

    const lorazepamProtokolu = katatoniSuphesi
      ? [
          'KIRMIZI UYARI: Tüm antipsikotikleri (D2 antagonistlerini) durdurun / kaçının; malign katatoni ve NMS tetikleyebilir.',
          'Bazal BFCRS şiddet puanını, vital bulguları (ateş, KB, nabız), CK, demir, tam kan, elektrolit ve pediatrik ensefalit (anti-NMDAR) kırmızı bayraklarını kaydedin.',
          'Lorazepam Yanıt Testi (Challenge): 1–2 mg lorazepam (PO / İM / yavaş İV) uygulayın; 15., 30. ve 60. dakikalarda BFCRS puanını yeniden değerlendirin (%50 ve üzeri düşüş katatoni tanısını güçlü biçimde destekler).',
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

    const skorlar = [
      {
        tablo: 'Serotonin Sendromu (Hunter Ölçütleri)',
        eslesen:
          (serotonerjikAjan ? 2 : 0) +
          (belirtiler.has('spontan-klonus') ? 3 : 0) +
          (belirtiler.has('induklenebilir-klonus') ? 2 : 0) +
          (belirtiler.has('okuler-klonus') ? 2 : 0) +
          (belirtiler.has('hiperrefleksi') ? 2 : 0) +
          (belirtiler.has('tremor') ? 1 : 0) +
          (belirtiler.has('hizli-baslangic') ? 1 : 0) +
          (belirtiler.has('diyaforez') ? 1 : 0),
        kritikNot: 'Serotonerjik ajanları derhal kesin, destekleyici soğutma/hidrasyon ve benzodiazepin uygulayın; ağır olguda siproheptadin / yoğun bakım değerlendirin.',
      },
      {
        tablo: 'Nöroleptik Malign Sendrom (Gurrera Konsensüs)',
        eslesen:
          (dopaminAntagonisti ? 2 : 0) +
          (belirtiler.has('kursun-boru-rijidite') ? 3 : 0) +
          (belirtiler.has('ates-38') ? 2 : 0) +
          (belirtiler.has('yuksek-ck') ? 2 : 0) +
          (belirtiler.has('otonomik-instabilite') ? 2 : 0) +
          (belirtiler.has('yavas-baslangic') ? 1 : 0),
        kritikNot: 'Antipsikotiği derhal kesin, agresif İV hidrasyon, CK/böbrek fonksiyonu/miyoglobinüri takibi, benzodiazepin ve yoğun bakım (bromokriptin/dantrolen/EKT) planlayın.',
      },
      {
        tablo: 'Antikolinerjik Toksidrom',
        eslesen:
          (belirtiler.has('kuru-sicak-deri') ? 3 : 0) +
          (belirtiler.has('midriyazis') ? 2 : 0) +
          (belirtiler.has('uriner-retansiyon') ? 2 : 0) +
          (belirtiler.has('ajitasyon') ? 1 : 0) +
          (belirtiler.has('hizli-baslangic') ? 1 : 0),
        kritikNot: 'Antikolinerjik yükü kesin, EKG (QRS/QTc) ve mesane globunu kontrol edin; antipsikotik eklemeyin.',
      },
      {
        tablo: 'Pediatrik Deliryum (CAPD) / Anti-NMDAR Ensefaliti Şüphesi',
        eslesen:
          (belirtiler.has('dalgali-bilinc') ? 2 : 0) +
          (belirtiler.has('orofasiyal-diskinezi-nobet') ? 3 : 0) +
          (belirtiler.has('otonomik-instabilite') ? 1 : 0) +
          (katatoniSuphesi && belirtiler.has('orofasiyal-diskinezi-nobet') ? 2 : 0),
        kritikNot: 'Subakut davranış/katatoni + nöbet, orofasiyal diskinezi veya otonomik bulguda (Graus 2016) acil çocuk nörolojisi konsültasyonu (EEG, MRG, BOS otoantikor) isteyin.',
      },
    ].sort((a, b) => b.eslesen - a.eslesen);

    const not = [
      'PEDİATRİK KATATONİ & TOKSİDROM AYIRICI DEĞERLENDİRME NOTU',
      `- Bush–Francis (BFCRS) Tarama Bulgusu: ${bfcrsSayisi}/14 madde (${katatoniSuphesi ? 'Katatoni şüphesi POZİTİF — antipsikotiklerden kaçınılması ve lorazepam challenge önerilir' : 'Eşik altı (<2 madde)'}).`,
      `- Hunter Serotonin Toksisitesi Karar Kuralı: ${hunterOlasi ? 'POZİTİF (Serotonin sendromu ile uyumlu nöromüsküler bulgu kümesi)' : 'Karşılanmadı'}.`,
      `- Öncelikli Ayırıcı Sıralama: ${skorlar[0].tablo} — ${skorlar[0].kritikNot}`,
    ].join('\n');

    return {
      bfcrsSayisi,
      katatoniSuphesi,
      lorazepamProtokolu,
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

  function hesaplaYemeTriyaj(girdi = {}) {
    const referans = girdi.referans === 'cdc2000' ? 'cdc2000' : 'neyzi2015';
    const referansEtiket = referans === 'cdc2000' ? 'CDC 2000 (ABD 50. Persentil)' : 'Neyzi ve ark. 2015 (Türk Çocukları 50. Persentil)';

    const yas = parseKlinikSayi(girdi.yas);
    const boyCm = parseKlinikSayi(girdi.boyCm);
    const kiloKg = parseKlinikSayi(girdi.kiloKg);
    const dogrudanMBmi = parseKlinikSayi(girdi.dogrudanMBmi);

    let bki = null;
    let medyanBki = null;
    let mBmiYuzde = null;

    if (boyCm !== null && kiloKg !== null && boyCm >= 100 && boyCm <= 210 && kiloKg >= 15 && kiloKg <= 120) {
      const boyM = boyCm / 100;
      bki = Math.round((kiloKg / (boyM * boyM)) * 100) / 100;
      if (yas !== null && yas >= 8 && yas <= 18) {
        medyanBki = medyanBkiBul(referans, girdi.cinsiyet || 'kiz', yas);
        if (medyanBki) {
          mBmiYuzde = Math.round(((bki / medyanBki) * 100) * 10) / 10;
        }
      }
    }

    if (mBmiYuzde === null && dogrudanMBmi !== null && dogrudanMBmi >= 40 && dogrudanMBmi <= 130) {
      mBmiYuzde = Math.round(dogrudanMBmi * 10) / 10;
    }

    const kalpHizi = parseKlinikSayi(girdi.kalpHizi);
    const geceNabiz = parseKlinikSayi(girdi.geceNabiz);
    const sistolikKb = parseKlinikSayi(girdi.sistolikKb);
    const diyastolikKb = parseKlinikSayi(girdi.diyastolikKb);
    const ortostatikNabiz = parseKlinikSayi(girdi.ortostatikNabiz);
    const ortostatikSistolik = parseKlinikSayi(girdi.ortostatikSistolik);
    const sicaklik = parseKlinikSayi(girdi.sicaklik);
    const qtc = parseKlinikSayi(girdi.qtc);
    const akutAclikGun = parseKlinikSayi(girdi.akutAclikGun);
    const hizliKayipYuzde = parseKlinikSayi(girdi.hizliKayipYuzde);

    const kirmiziBayraklar = [];
    if (kalpHizi !== null && kalpHizi > 0 && kalpHizi < 50) {
      kirmiziBayraklar.push(`Gündüz bradikardi (KH: ${bicimMg(kalpHizi)}/dk < 50/dk)`);
    }
    if (geceNabiz !== null && geceNabiz > 0 && geceNabiz < 45) {
      kirmiziBayraklar.push(`Uykuda ağır bradikardi (${bicimMg(geceNabiz)}/dk < 45/dk)`);
    }
    if (sistolikKb !== null && sistolikKb > 0 && sistolikKb < 90) {
      kirmiziBayraklar.push(`Hipotansiyon (Sistolik KB: ${bicimMg(sistolikKb)} mmHg < 90 mmHg)`);
    }
    if (diyastolikKb !== null && diyastolikKb > 0 && diyastolikKb < 45) {
      kirmiziBayraklar.push(`Diyastolik hipotansiyon (${bicimMg(diyastolikKb)} mmHg < 45 mmHg)`);
    }
    if (ortostatikNabiz !== null && ortostatikNabiz > 20) {
      kirmiziBayraklar.push(`Ortostatik taşikardi (Δ nabız: +${bicimMg(ortostatikNabiz)}/dk > 20/dk)`);
    }
    if (ortostatikSistolik !== null && ortostatikSistolik > 20) {
      kirmiziBayraklar.push(`Ortostatik sistolik KB düşüşü (Δ KB: -${bicimMg(ortostatikSistolik)} mmHg > 20 mmHg)`);
    }
    if (sicaklik !== null && sicaklik > 25 && sicaklik < 35.6) {
      kirmiziBayraklar.push(`Hipotermi (Vücut sıcaklığı: ${bicimMg(sicaklik)} °C < 35,6 °C)`);
    }
    if (mBmiYuzde !== null && mBmiYuzde <= 75) {
      kirmiziBayraklar.push(`Ağır malnütrisyon (%mBMI: %${bicimMg(mBmiYuzde)} ≤ %75 [${referansEtiket}])`);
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
    const izlemProtokolu = [];

    if (refeedingRiski === 'yuksek') {
      izlemProtokolu.push('ASPEN Yüksek Refeeding Riski: İlk karbonhidrat/kalori yüklemesinden ÖNCE tiamin (B1 vitamini) desteği başlayın ve bazal P, K, Mg eksikliğini düzeltin.');
      izlemProtokolu.push('İlk 72 saat–7 gün boyunca günde 1–2 kez serum fosfor, potasyum, magnezyum, glukoz, sıvı dengesi (ödem/kalp yetmezliği) ve sürekli kardiyak monitörizasyon izleyin.');
      izlemProtokolu.push('Çok düşük %mBMI (<%70) veya bazal hipofosfatemide dikkatli kademeli kalori artışı ve proaktif fosfat replasmanı uygulayın.');
    } else if (refeedingRiski === 'orta-standart') {
      izlemProtokolu.push('StRONG RKÇ (Garber 2021) Çerçevesi: Bazal elektrolitleri normal orta-ağır malnütrisyonda (%mBMI %70–75) yakın fosfor/elektrolit izlemi altında aşırı düşük kalorili yavaş besleme ("underfeeding") tuzağından kaçının.');
      izlemProtokolu.push('İlk 72 saat günlük serum fosfor, potasyum, magnezyum, glukoz + sabah yatak içi ortostatik vital ve kardiyak monitörizasyon planlayın.');
    } else {
      izlemProtokolu.push('Tıbbi yatış kırmızı bayrağı saptanmadı; yakın pediatri + ÇRS + beslenme uzmanı ortak ayaktan takibi, ortostatik vital ve bazal elektrolit/EKG kontrolü sürdürülür.');
    }

    const olcumOzet = [
      bki !== null ? `BKİ: ${bicimMg(bki)} kg/m²` : null,
      medyanBki !== null ? `50p Medyan BKİ: ${bicimMg(medyanBki)} kg/m² (${referansEtiket})` : `Referans: ${referansEtiket}`,
      mBmiYuzde !== null ? `%mBMI: %${bicimMg(mBmiYuzde)}` : null,
    ].filter(Boolean).join(' · ');

    const not = [
      'PEDİATRİ SERVİSİ YEME BOZUKLUĞU & REFEEDING KONSÜLTASYON NOTU',
      `- Antropometrik Özet: ${olcumOzet}`,
      `- Tıbbi Yatış Değerlendirmesi (AAP 2021 / SAHM 2022): ${yatisGerekli ? 'PEDİATRİ SERVİSİ TIBBİ STABİLİZASYON YATIŞI ÖNERİLİR.' : 'Akut fizyolojik yatış kırmızı bayrağı saptanmadı.'}`,
      ...(kirmiziBayraklar.length ? ['- Tetiklenen Kırmızı Bayraklar: ' + kirmiziBayraklar.join('; ') + '.'] : []),
      `- Refeeding Sendromu Risk Kademesi: ${refeedingRiski === 'yuksek' ? 'YÜKSEK RİSK' : refeedingRiski === 'orta-standart' ? 'ORTA / STANDART YATIŞ RİSKİ' : 'DÜŞÜK / AYAKTAN İZLEM'}.`,
      ...izlemProtokolu.map(p => `- İzlem Önerisi: ${p}`),
      '- Psikiyatrik Ortak Bakım: Yatak istirahati (bradikardi/ortostatik düzelene dek), öğün sırası ve öğün sonrası 30–60 dk yapılandırılmış gözlem/banyo-tuvalet denetimi ve aile destekli beslenme iş birliği önerilir.',
    ].join('\n');

    return {
      referans,
      bki,
      medyanBki,
      mBmiYuzde,
      yatisGerekli,
      kirmiziBayraklar,
      refeedingRiski,
      izlemProtokolu,
      konsultasyonNotu: not,
    };
  }

  function initDom() {
    // Task 3 icinde tam DOM baglantisi tamamlanir.
  }

  globalThis.CRSAcil = {
    NEYZI_2015,
    CDC_2000,
    BFCRS_TARAMA_14,
    ARAC_KISITLAMA_ETIKET,
    KAYNAKCA_25,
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
