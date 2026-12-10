// لغات واجهة التطبيق. نص القرآن نفسه لا يُترجم ولا يتغيّر.
// {0} و {1} … أماكن القيم داخل الجملة.
(function () {
  const LANGS = [
    { code: 'ar', name: 'العربية', dir: 'rtl' },
    { code: 'en', name: 'English', dir: 'ltr' },
    { code: 'fr', name: 'Français', dir: 'ltr' },
    { code: 'it', name: 'Italiano', dir: 'ltr' },
    { code: 'sw', name: 'Kiswahili', dir: 'ltr' },
    { code: 'ha', name: 'Hausa', dir: 'ltr' },
    { code: 'so', name: 'Soomaali', dir: 'ltr' },
  ];

  const K = [
    // key, ar, en, fr, it, sw, ha, so
    ['appName', 'مصحف الجابر', 'Al-Jaber Mushaf', 'Mushaf Al-Jaber', 'Mushaf Al-Jaber', 'Msahafu wa Al-Jaber', 'Mushafin Al-Jaber', 'Mushafka Al-Jaber'],
    ['appSub', 'للقراءات العشر الميسَّر', 'The Ten Qira’at made easy', 'Les dix lectures, en toute simplicité', 'Le dieci letture, in modo semplice', 'Visomo kumi kwa urahisi', 'Karatu goma cikin sauƙi', 'Tobanka Qiraa’adood oo la fududeeyay'],
    ['chooseLang', 'اختر لغة التطبيق', 'Choose the app language', 'Choisissez la langue', 'Scegli la lingua', 'Chagua lugha', 'Zaɓi harshe', 'Dooro luqadda'],
    ['langNote', 'نص القرآن الكريم يظهر بالعربية دائمًا', 'The Qur’an text always stays in Arabic', 'Le texte du Coran reste toujours en arabe', 'Il testo del Corano resta sempre in arabo', 'Maandishi ya Qur’ani hubaki kwa Kiarabu', 'Rubutun Alƙur’ani yana nan da Larabci koyaushe', 'Qoraalka Qur’aanku had iyo jeer waa Carabi'],
    ['language', 'اللغة', 'Language', 'Langue', 'Lingua', 'Lugha', 'Harshe', 'Luqadda'],
    ['menu', 'السور والروايات', 'Surahs and riwayat', 'Sourates et riwayat', 'Sure e riwayat', 'Sura na riwaya', 'Surori da riwayoyi', 'Suuradaha iyo riwaayadaha'],
    ['more', 'المزيد', 'More', 'Plus', 'Altro', 'Zaidi', 'Ƙari', 'Wax kale'],
    ['close', 'إغلاق', 'Close', 'Fermer', 'Chiudi', 'Funga', 'Rufe', 'Xir'],
    ['prev', 'السابق', 'Previous', 'Précédent', 'Precedente', 'Iliyotangulia', 'Na baya', 'Kii hore'],
    ['next', 'التالي', 'Next', 'Suivant', 'Successivo', 'Inayofuata', 'Na gaba', 'Kan xiga'],
    ['chooseRiwaya', 'اختر الرواية', 'Choose the riwayah', 'Choisissez la riwaya', 'Scegli la riwaya', 'Chagua riwaya', 'Zaɓi riwaya', 'Dooro riwaayadda'],
    ['sheikh', 'الشيخ', 'Reciter', 'Récitateur', 'Recitatore', 'Msomaji', 'Mai karatu', 'Akhriyaha'],
    ['surahL', 'السورة', 'Surah', 'Sourate', 'Sura', 'Sura', 'Sura', 'Suurad'],
    ['surahSearchPh', 'ابحث باسم السورة أو رقمها', 'Search by surah name or number', 'Nom ou numéro de la sourate', 'Nome o numero della sura', 'Tafuta kwa jina au namba ya sura', 'Nemo da sunan sura ko lambarta', 'Ku raadi magaca ama lambarka suuradda'],
    ['viewPages', 'عرض الصفحات', 'Page view', 'Affichage par pages', 'Vista a pagine', 'Mwonekano wa kurasa', 'Duba shafuka', 'Muuqaalka bogagga'],
    ['viewSurah', 'عرض السورة متصلة', 'Continuous surah view', 'Sourate en continu', 'Sura continua', 'Sura nzima mfululizo', 'Duba sura gaba ɗaya', 'Suuradda oo isku xigta'],
    ['goPage', 'اذهب إلى صفحة', 'Go to page', 'Aller à la page', 'Vai alla pagina', 'Nenda ukurasa', 'Je zuwa shafi', 'U gudub bog'],
    ['fontSize', 'حجم الخط', 'Font size', 'Taille du texte', 'Dimensione testo', 'Ukubwa wa herufi', 'Girman rubutu', 'Cabbirka farta'],
    ['night', 'الوضع الليلي', 'Night mode', 'Mode nuit', 'Modalità notte', 'Hali ya usiku', 'Yanayin dare', 'Habka habeenkii'],
    ['fullscreen', 'ملء الشاشة', 'Full screen', 'Plein écran', 'Schermo intero', 'Skrini nzima', 'Cikakken allo', 'Shaashad buuxda'],
    ['search', 'بحث', 'Search', 'Rechercher', 'Cerca', 'Tafuta', 'Nemo', 'Raadi'],
    ['searchPh', 'اكتب كلمة أو جزءًا من آية', 'Type a word or part of an ayah (in Arabic)', 'Un mot ou une partie d’un verset (en arabe)', 'Una parola o parte di un versetto (in arabo)', 'Andika neno au sehemu ya aya (kwa Kiarabu)', 'Rubuta kalma ko sashen aya (da Larabci)', 'Qor eray ama qayb aayad ah (Carabi)'],
    ['searchHint', 'اكتب حرفين على الأقل بالعربية، بدون تشكيل', 'Type at least two Arabic letters, without vowel marks', 'Tapez au moins deux lettres arabes, sans voyelles', 'Scrivi almeno due lettere arabe, senza vocali', 'Andika angalau herufi mbili za Kiarabu, bila irabu', 'Rubuta aƙalla haruffa biyu na Larabci, ba tare da wasula ba', 'Qor ugu yaraan laba xaraf oo Carabi ah, shakal la’aan'],
    ['searchCount', '{0} نتيجة', '{0} results', '{0} résultats', '{0} risultati', 'Matokeo {0}', 'Sakamako {0}', '{0} natiijo'],
    ['searchFirst', 'تظهر أول ٢٠٠', 'showing the first 200', '200 premiers affichés', 'mostrati i primi 200', 'yanaonyeshwa 200 ya kwanza', 'ana nuna 200 na farko', '200-ka ugu horreeya ayaa muuqda'],
    ['searchNone', 'لا توجد نتائج', 'No results', 'Aucun résultat', 'Nessun risultato', 'Hakuna matokeo', 'Babu sakamako', 'Natiijo ma jirto'],
    ['ayah', 'آية', 'Ayah', 'Verset', 'Versetto', 'Aya', 'Aya', 'Aayad'],
    ['surahW', 'سورة', 'Surah', 'Sourate', 'Sura', 'Sura', 'Surar', 'Suuradda'],
    ['page', 'صفحة', 'Page', 'Page', 'Pagina', 'Ukurasa', 'Shafi', 'Bogga'],
    ['juz', 'الجزء', 'Juz', 'Juz', 'Juz', 'Juzuu', 'Izu', 'Juzka'],
    ['ayahsN', '{0} آية', '{0} ayat', '{0} versets', '{0} versetti', 'Aya {0}', 'Ayoyi {0}', '{0} aayadood'],
    ['riwayaOf', 'رواية {0} عن {1}', '{0} · {1}', '{0} · {1}', '{0} · {1}', '{0} · {1}', '{0} · {1}', '{0} · {1}'],
    ['sheikhPre', 'الشيخ {0}', '{0}', '{0}', '{0}', '{0}', '{0}', '{0}'],
    ['noRec', 'لا توجد تلاوة', 'No recitation', 'Aucune récitation', 'Nessuna recitazione', 'Hakuna kisomo', 'Babu karatu', 'Akhris ma jiro'],
    ['modeOne', 'آية بآية', 'Ayah by ayah', 'Verset par verset', 'Versetto per versetto', 'Aya kwa aya', 'Aya bayan aya', 'Aayad aayad'],
    ['modeAll', 'كل الروايات', 'All riwayat', 'Toutes les riwayat', 'Tutte le riwayat', 'Riwaya zote', 'Duk riwayoyi', 'Dhammaan riwaayadaha'],
    ['modeJam', 'جمع العشر', 'The Ten combined', 'Les dix réunies', 'Le dieci insieme', 'Kumi kwa pamoja', 'Goma a haɗe', 'Tobanka oo isku jira'],
    ['tapAyah', 'اضغط على أي آية لسماعها', 'Tap any ayah to hear it', 'Touchez un verset pour l’écouter', 'Tocca un versetto per ascoltarlo', 'Gusa aya yoyote kuisikiliza', 'Taɓa kowace aya don sauraro', 'Taabo aayad kasta si aad u dhagaysato'],
    ['autoNext', 'متابعة الآيات', 'Continue to next ayah', 'Enchaîner les versets', 'Continua i versetti', 'Endelea aya inayofuata', 'Ci gaba da aya ta gaba', 'Sii wad aayadaha'],
    ['repeat', 'تكرار الآية', 'Repeat ayah', 'Répéter le verset', 'Ripeti versetto', 'Rudia aya', 'Maimaita aya', 'Ku celi aayadda'],
    ['speed', 'السرعة', 'Speed', 'Vitesse', 'Velocità', 'Kasi', 'Gudu', 'Xawaaraha'],
    ['stop', 'إيقاف التلاوة', 'Stop recitation', 'Arrêter la récitation', 'Ferma la recitazione', 'Simamisha kisomo', 'Dakatar da karatu', 'Jooji akhriska'],
    ['jamDir', 'ملفات جمع العشر بدون إنترنت', 'Offline files for the Ten combined', 'Fichiers hors ligne des dix réunies', 'File offline delle dieci insieme', 'Faili za kumi bila intaneti', 'Fayilolin goma ba tare da intanet ba', 'Faylasha tobanka oo aan internet lahayn'],
    ['settings', 'إعدادات التشغيل', 'Playback settings', 'Réglages de lecture', 'Impostazioni di riproduzione', 'Mipangilio ya kusikiliza', 'Saitunan sauraro', 'Dejinta dhagaysiga'],
    ['play', 'تشغيل / إيقاف مؤقت', 'Play / pause', 'Lecture / pause', 'Riproduci / pausa', 'Cheza / simamisha', 'Kunna / dakata', 'Daar / hakad'],
    ['prevAyah', 'الآية السابقة', 'Previous ayah', 'Verset précédent', 'Versetto precedente', 'Aya iliyotangulia', 'Aya ta baya', 'Aayaddii hore'],
    ['nextAyah', 'الآية التالية', 'Next ayah', 'Verset suivant', 'Versetto successivo', 'Aya inayofuata', 'Aya ta gaba', 'Aayadda xigta'],
    ['pen', 'القلم وملء الشاشة', 'Pen and full screen', 'Stylo et plein écran', 'Penna e schermo intero', 'Kalamu na skrini nzima', 'Alƙalami da cikakken allo', 'Qalin iyo shaashad buuxda'],
    ['showBars', 'إظهار الأزرار', 'Show controls', 'Afficher les commandes', 'Mostra i comandi', 'Onyesha vitufe', 'Nuna maɓallai', 'Muuji badhamada'],
    ['lockOn', 'موقوفة', 'Off', 'Désactivé', 'Disattivo', 'Imezimwa', 'A kashe', 'Damsan'],
    ['lockOff', 'تعمل', 'On', 'Activé', 'Attivo', 'Imewashwa', 'A kunne', 'Shidan'],
    ['lockTitleOn', 'الضغط على الآيات لا يشغّل القارئ — اضغط لإعادة التشغيل باللمس', 'Tapping ayat does not play — tap to turn touch playback back on', 'Toucher un verset ne lance rien — touchez pour réactiver', 'Toccare un versetto non avvia nulla — tocca per riattivare', 'Kugusa aya hakuchezi — gusa kuwasha tena', 'Taɓa aya ba ya kunnawa — taɓa don sake kunnawa', 'Taabashada aayadda ma daarto — taabo si aad dib ugu shidid'],
    ['lockTitleOff', 'الضغط على أي آية يشغّلها — اضغط لإيقاف ذلك أثناء الشرح', 'Tapping an ayah plays it — tap to turn this off while teaching', 'Toucher un verset le lit — touchez pour désactiver pendant l’explication', 'Toccare un versetto lo riproduce — tocca per disattivare durante la spiegazione', 'Kugusa aya kunaisoma — gusa kuzima wakati wa kufundisha', 'Taɓa aya na kunna ta — taɓa don kashewa yayin koyarwa', 'Taabashada aayaddu way daartaa — taabo si aad u damiso marka aad wax barayso'],
    ['backAgain', 'اضغط رجوع مرة أخرى للخروج', 'Press back again to exit', 'Appuyez encore sur retour pour quitter', 'Premi di nuovo indietro per uscire', 'Bonyeza nyuma tena kutoka', 'Danna baya kuma don fita', 'Mar kale riix dib si aad uga baxdo'],
    ['immHint', 'لإظهار الأزرار: اضغط «إظهار الأزرار» تحت أو زر الرجوع', 'To show the controls: tap “Show controls” below, or press back', 'Pour afficher les commandes : touchez « Afficher les commandes » ou retour', 'Per mostrare i comandi: tocca «Mostra i comandi» o indietro', 'Kuonyesha vitufe: gusa “Onyesha vitufe” chini au nyuma', 'Don nuna maɓallai: taɓa “Nuna maɓallai” a ƙasa ko baya', 'Si aad u muujiso badhamada: taabo “Muuji badhamada” ama dib'],
    ['markHere', 'ضع علامة هنا', 'Bookmark here', 'Marquer ici', 'Segna qui', 'Weka alama hapa', 'Sanya alama a nan', 'Calaamadee halkan'],
    ['goMark', 'اذهب إلى العلامة', 'Go to bookmark', 'Aller au marque-page', 'Vai al segnalibro', 'Nenda kwenye alama', 'Je zuwa alama', 'U gudub calaamadda'],
    ['markSet', 'وُضعت العلامة: {0} — آية {1}', 'Bookmarked: {0}, ayah {1}', 'Marqué : {0}, verset {1}', 'Segnato: {0}, versetto {1}', 'Alama imewekwa: {0}, aya {1}', 'An sanya alama: {0}, aya {1}', 'Waa la calaamadeeyay: {0}, aayadda {1}'],
    ['noMark', 'لم تضع علامة بعد', 'No bookmark yet', 'Pas encore de marque-page', 'Nessun segnalibro', 'Hakuna alama bado', 'Babu alama tukuna', 'Weli calaamad ma jirto'],
    ['inkCleared', 'مُسح كل الرسم في الصفحة', 'Page drawing cleared', 'Dessins effacés', 'Disegni cancellati', 'Michoro imefutwa', 'An goge zane', 'Sawirkii waa la tirtiray'],
    ['eraseHint', 'المس أي خط لمسحه كله، أو اضغط الممحاة مرة ثانية لمسح الصفحة', 'Touch a line to erase it all, or tap the eraser again to clear the page', 'Touchez un trait pour l’effacer, ou réappuyez sur la gomme pour tout effacer', 'Tocca un tratto per cancellarlo, o di nuovo la gomma per pulire la pagina', 'Gusa mstari kuufuta, au bonyeza kifutio tena kufuta ukurasa', 'Taɓa layi don goge shi, ko sake danna gogewa don share shafi', 'Taabo xariiq si aad u tirtirto, ama mar kale riix tirtiraha'],
    ['selPick', 'الروايات المختارة', 'Chosen riwayat', 'Riwayat choisies', 'Riwayat scelte', 'Riwaya zilizochaguliwa', 'Riwayoyin da aka zaɓa', 'Riwaayadaha la doortay'],
    ['selTitle', 'الروايات التي تُقرأ في «كل الروايات»', 'Riwayat played in “All riwayat”', 'Riwayat lues dans « Toutes »', 'Riwayat lette in «Tutte»', 'Riwaya zinazosomwa katika «Zote»', 'Riwayoyin da ake karantawa a «Duka»', 'Riwaayadaha lagu akhriyo «Dhammaan»'],
    ['selAll', 'الكل', 'All', 'Toutes', 'Tutte', 'Zote', 'Duka', 'Dhammaan'],
    ['selClear', 'إلغاء الكل', 'Clear', 'Aucune', 'Nessuna', 'Ondoa zote', 'Cire duka', 'Ka saar dhammaan'],
    ['selCount', '{0} روايات', '{0} riwayat', '{0} riwayat', '{0} riwayat', 'riwaya {0}', 'riwayoyi {0}', '{0} riwaayadood'],
    ['selInfo', 'سيُقرأ {0} من الروايات فقط، والمتطابق منها مرة واحدة', 'Only {0} riwayat will play; identical ones once', 'Seules {0} riwayat seront lues ; identiques une fois', 'Solo {0} riwayat; quelle identiche una volta', 'Riwaya {0} tu; zinazofanana mara moja', 'Riwayoyi {0} kawai; masu kama sau ɗaya', '{0} riwaayadood oo keliya; kuwa isku mid ah hal mar'],
    ['selAllInfo', 'كل الروايات العشرين مختارة', 'All twenty riwayat selected', 'Les vingt riwayat sont choisies', 'Tutte le venti riwayat', 'Riwaya zote ishirini', 'Duk riwayoyi ashirin', 'Dhammaan labaatanka riwaayadood'],
    ['selNone', 'لم تختر أي رواية', 'No riwayah chosen', 'Aucune riwaya choisie', 'Nessuna riwaya scelta', 'Hakuna riwaya iliyochaguliwa', 'Ba a zaɓi riwaya ba', 'Riwaayad lama dooran'],
    ['done', 'تم', 'Done', 'OK', 'Fatto', 'Sawa', 'An gama', 'Waa la dhammeeyay'],
    ['flowMode', 'تتابع الآيات', 'Flowing ayat', 'Versets en défilement', 'Versetti a scorrimento', 'Aya zinazofuatana', 'Ayoyi masu biyo juna', 'Aayado isku xiga'],
    ['flowExit', 'الخروج من تتابع الآيات', 'Leave flowing ayat', 'Quitter le défilement', 'Esci dallo scorrimento', 'Toka aya zinazofuatana', 'Fita daga ayoyi masu biyo juna', 'Ka bax aayadaha isku xiga'],
    ['flowAuto', 'تمرير تلقائي', 'Auto-scroll', 'Défilement auto', 'Scorrimento automatico', 'Sogeza yenyewe', 'Gungura kai tsaye', 'Is-dhaqaaq'],
    ['flowPause', 'إيقاف التمرير', 'Pause scrolling', 'Pause', 'Pausa', 'Simamisha', 'Dakata', 'Jooji'],
    ['flowSpeed', 'السرعة', 'Speed', 'Vitesse', 'Velocità', 'Kasi', 'Gudu', 'Xawaaraha'],
    ['fitScreen', 'الصفحة كاملة على الشاشة', 'Whole page fits the screen', 'Page entière à l’écran', 'Pagina intera sullo schermo', 'Ukurasa mzima kwenye skrini', 'Shafi gaba ɗaya a allo', 'Bogga oo dhan shaashadda'],
    ['fontToast', 'حجم الخط: {0}', 'Font size: {0}', 'Taille : {0}', 'Dimensione: {0}', 'Ukubwa: {0}', 'Girma: {0}', 'Cabbirka: {0}'],
    ['loadingRec', 'جارِ تحميل قائمة الشيوخ…', 'Loading reciters…', 'Chargement des récitateurs…', 'Caricamento recitatori…', 'Inapakia wasomaji…', 'Ana loda masu karatu…', 'Akhriyayaasha ayaa soo dhacaya…'],
    ['netFail', 'تعذّر الاتصال', 'No connection', 'Pas de connexion', 'Nessuna connessione', 'Hakuna mtandao', 'Babu haɗi', 'Xiriir ma jiro'],
    ['netFailMsg', 'تأكد من الإنترنت ثم', 'Check the internet, then', 'Vérifiez Internet, puis', 'Controlla internet, poi', 'Angalia intaneti, kisha', 'Duba intanet, sannan', 'Hubi internetka, kadib'],
    ['retry', 'أعد المحاولة', 'try again', 'réessayez', 'riprova', 'jaribu tena', 'sake gwadawa', 'isku day mar kale'],
    ['unavailable', 'غير متاح', 'Unavailable', 'Indisponible', 'Non disponibile', 'Haipatikani', 'Babu', 'Lama heli karo'],
    ['noRecSurah', 'لا توجد تلاوة لهذه الرواية في هذه السورة.', 'No recitation of this riwayah for this surah.', 'Pas de récitation de cette riwaya pour cette sourate.', 'Nessuna recitazione di questa riwaya per questa sura.', 'Hakuna kisomo cha riwaya hii kwa sura hii.', 'Babu karatun wannan riwaya a wannan sura.', 'Akhris riwaayaddan ah oo suuraddan ah ma jiro.'],
    ['recVerse', 'تلاوة مقسّمة بالآيات', 'Recorded ayah by ayah', 'Enregistrée verset par verset', 'Registrata versetto per versetto', 'Imerekodiwa aya kwa aya', 'An naɗa aya bayan aya', 'Aayad aayad loo duubay'],
    ['recTimed', 'سورة كاملة مع توقيت الآيات', 'Whole surah with ayah timings', 'Sourate entière avec minutage', 'Sura intera con tempi dei versetti', 'Sura nzima na muda wa aya', 'Sura gaba ɗaya da lokutan aya', 'Suurad dhan oo leh waqtiyada aayadaha'],
    ['recSurah', 'سورة كاملة بدون توقيت', 'Whole surah, no timings', 'Sourate entière sans minutage', 'Sura intera senza tempi', 'Sura nzima bila muda', 'Sura gaba ɗaya ba lokuta', 'Suurad dhan oo aan waqti lahayn'],
    ['hintTap', 'اضغط أي آية لسماعها.', 'Tap any ayah to hear it.', 'Touchez un verset pour l’écouter.', 'Tocca un versetto per ascoltarlo.', 'Gusa aya kuisikiliza.', 'Taɓa aya don sauraro.', 'Taabo aayad si aad u dhagaysato.'],
    ['hintStart', 'ستبدأ التلاوة من أول السورة.', 'Playback starts at the beginning of the surah.', 'La lecture commence au début de la sourate.', 'La riproduzione parte dall’inizio della sura.', 'Kisomo kitaanza mwanzo wa sura.', 'Karatu zai fara daga farkon sura.', 'Akhrisku wuxuu ka bilaabanayaa bilowga suuradda.'],
    ['kindVerse', 'بالآية', 'by ayah', 'par verset', 'per versetto', 'kwa aya', 'ta aya', 'aayad aayad'],
    ['kindTimed', 'بالسورة', 'by surah', 'par sourate', 'per sura', 'kwa sura', 'ta sura', 'suurad suurad'],
    ['kindSurah', 'سورة كاملة', 'whole surah', 'sourate entière', 'sura intera', 'sura nzima', 'sura gaba ɗaya', 'suurad dhan'],
    ['recitation', 'تلاوة {0}', 'Recitation {0}', 'Récitation {0}', 'Recitazione {0}', 'Kisomo {0}', 'Karatu {0}', 'Akhris {0}'],
    ['loadingAyah', 'جارِ التحميل… {0} — آية {1}', 'Loading… {0} — ayah {1}', 'Chargement… {0} — verset {1}', 'Caricamento… {0} — versetto {1}', 'Inapakia… {0} — aya {1}', 'Ana lodawa… {0} — aya {1}', 'Soo dejin… {0} — aayad {1}'],
    ['nowAyah', '{0} — آية {1} — الشيخ {2}', '{0} — ayah {1} — {2}', '{0} — verset {1} — {2}', '{0} — versetto {1} — {2}', '{0} — aya {1} — {2}', '{0} — aya {1} — {2}', '{0} — aayad {1} — {2}'],
    ['playFail', 'تعذّر تشغيل التلاوة — تأكد من الاتصال بالإنترنت أو اختر شيخًا آخر', 'Could not play — check the internet or choose another reciter', 'Lecture impossible — vérifiez Internet ou changez de récitateur', 'Impossibile riprodurre — controlla internet o scegli un altro recitatore', 'Imeshindwa kucheza — angalia intaneti au chagua msomaji mwingine', 'An kasa kunnawa — duba intanet ko zaɓi wani mai karatu', 'Lama daari karo — hubi internetka ama dooro akhriye kale'],
    ['noTiming', 'لا يوجد توقيت لهذه الآية عند هذا الشيخ — اختر شيخًا آخر', 'This reciter has no timing for this ayah — choose another', 'Pas de minutage pour ce verset — choisissez un autre récitateur', 'Nessun tempo per questo versetto — scegli un altro recitatore', 'Hakuna muda wa aya hii — chagua msomaji mwingine', 'Babu lokacin wannan aya — zaɓi wani', 'Aayaddan waqti uma laha — dooro mid kale'],
    ['surahEnd', 'انتهت السورة', 'End of the surah', 'Fin de la sourate', 'Fine della sura', 'Mwisho wa sura', 'Ƙarshen sura', 'Dhammaadka suuradda'],
    ['allTitle', 'كل الروايات · الآية {0}', 'All riwayat · ayah {0}', 'Toutes les riwayat · verset {0}', 'Tutte le riwayat · versetto {0}', 'Riwaya zote · aya {0}', 'Duk riwayoyi · aya {0}', 'Dhammaan riwaayadaha · aayad {0}'],
    ['allSub', '{0} أوجه مختلفة · كل وجه يُقرأ مرة واحدة', '{0} different readings · each played once', '{0} lectures différentes · chacune une fois', '{0} letture diverse · ognuna una volta', 'Visomo {0} tofauti · kila kimoja mara moja', 'Karatu {0} daban-daban · kowanne sau ɗaya', '{0} akhris oo kala duwan · mid kasta hal mar'],
    ['allOne', 'يقرؤها الرواة العشرون بوجه واحد', 'All twenty narrators read it the same way', 'Les vingt narrateurs la lisent de la même façon', 'I venti narratori la leggono allo stesso modo', 'Wapokezi wote ishirini wanaisoma sawa', 'Masu riwaya ashirin duk suna karanta ta iri ɗaya', 'Labaatanka weriye dhammaan si isku mid ah ayay u akhriyaan'],
    ['allPrep', 'جارِ تجهيز الروايات…', 'Preparing the riwayat…', 'Préparation des riwayat…', 'Preparazione delle riwayat…', 'Inaandaa riwaya…', 'Ana shirya riwayoyi…', 'Riwaayadaha ayaa la diyaarinayaa…'],
    ['allNow', 'يُقرأ الآن بصوت الشيخ {0}', 'Playing now — {0}', 'En cours — {0}', 'In riproduzione — {0}', 'Inasomwa sasa — {0}', 'Ana karantawa yanzu — {0}', 'Hadda waa la akhrinayaa — {0}'],
    ['allNoRec', 'لا توجد تلاوة متاحة', 'No recitation available', 'Aucune récitation disponible', 'Nessuna recitazione disponibile', 'Hakuna kisomo kinachopatikana', 'Babu karatun da ake da shi', 'Akhris la heli karo ma jiro'],
    ['allFail', 'تعذّر التشغيل', 'Could not play', 'Lecture impossible', 'Riproduzione non riuscita', 'Imeshindwa kucheza', 'An kasa kunnawa', 'Lama daari karo'],
    ['allDone', 'انتهى: {0} أوجه مختلفة في هذه الآية', 'Done: {0} different readings in this ayah', 'Terminé : {0} lectures différentes', 'Fatto: {0} letture diverse', 'Imekamilika: visomo {0} tofauti', 'An gama: karatu {0} daban-daban', 'Waa dhammaaday: {0} akhris oo kala duwan'],
    ['allStatus', '({0}/{1}) رواية {2} — الشيخ {3}', '({0}/{1}) {2} — {3}', '({0}/{1}) {2} — {3}', '({0}/{1}) {2} — {3}', '({0}/{1}) {2} — {3}', '({0}/{1}) {2} — {3}', '({0}/{1}) {2} — {3}'],
    ['allModeHint', 'كل الروايات: اضغط على أي آية لسماع أوجهها المختلفة', 'All riwayat: tap an ayah to hear its different readings', 'Toutes les riwayat : touchez un verset pour entendre ses lectures', 'Tutte le riwayat: tocca un versetto per ascoltarne le letture', 'Riwaya zote: gusa aya usikie visomo vyake', 'Duk riwayoyi: taɓa aya don jin karatunta', 'Dhammaan riwaayadaha: taabo aayad si aad u maqasho akhrisyadeeda'],
    ['groupFrom', '{0} عن {1}', '{0} from {1}', '{0} d’après {1}', '{0} da {1}', '{0} kutoka kwa {1}', '{0} daga {1}', '{0} ee {1}'],
    ['and', ' و', ' & ', ' et ', ' e ', ' na ', ' da ', ' iyo '],
    ['jamHint', 'جمع العشر: اضغط على أي آية لسماعها بجمع القراءات العشر', 'The Ten combined: tap any ayah to hear all ten readings together', 'Les dix réunies : touchez un verset pour entendre les dix lectures', 'Le dieci insieme: tocca un versetto per ascoltare le dieci letture', 'Kumi kwa pamoja: gusa aya usikie visomo vyote kumi', 'Goma a haɗe: taɓa aya don jin karatu goma', 'Tobanka oo isku jira: taabo aayad si aad u maqasho tobanka akhris'],
    ['jamLoading', 'جارِ التحميل… جمع القراءات العشر — صفحة {0}', 'Loading… the Ten combined — page {0}', 'Chargement… les dix réunies — page {0}', 'Caricamento… le dieci insieme — pagina {0}', 'Inapakia… kumi kwa pamoja — ukurasa {0}', 'Ana lodawa… goma a haɗe — shafi {0}', 'Soo dejin… tobanka — bogga {0}'],
    ['jamPage', 'جمع القراءات العشر — صفحة {0} من مصحف المدينة — الشيخ {1} (الختمة الزاهرة)', 'The Ten combined — Madinah mushaf page {0} — {1}', 'Les dix réunies — page {0} du mushaf de Médine — {1}', 'Le dieci insieme — pagina {0} del mushaf di Medina — {1}', 'Kumi kwa pamoja — ukurasa {0} — {1}', 'Goma a haɗe — shafi {0} — {1}', 'Tobanka — bogga {0} — {1}'],
    ['jamAyah', 'جمع القراءات العشر — {0} — آية {1} — الشيخ {2}', 'The Ten combined — {0} — ayah {1} — {2}', 'Les dix réunies — {0} — verset {1} — {2}', 'Le dieci insieme — {0} — versetto {1} — {2}', 'Kumi kwa pamoja — {0} — aya {1} — {2}', 'Goma a haɗe — {0} — aya {1} — {2}', 'Tobanka — {0} — aayad {1} — {2}'],
    ['jamFail', 'تعذّر تشغيل الآية بجمع العشر — تأكد من الاتصال بالإنترنت', 'Could not play the Ten combined — check the internet', 'Lecture impossible — vérifiez Internet', 'Riproduzione non riuscita — controlla internet', 'Imeshindwa — angalia intaneti', 'An kasa — duba intanet', 'Lama daari karo — hubi internetka'],
    ['jamPageEnd', 'انتهت صفحة {0} من جمع القراءات العشر', 'End of page {0} of the Ten combined', 'Fin de la page {0}', 'Fine della pagina {0}', 'Mwisho wa ukurasa {0}', 'Ƙarshen shafi {0}', 'Dhammaadka bogga {0}'],
    ['jamNoFile', 'ملف هذه الآية غير متاح — هشغّل الصفحة كاملة', 'This ayah’s file is unavailable — playing the whole page', 'Fichier indisponible — lecture de la page entière', 'File non disponibile — riproduco la pagina intera', 'Faili halipatikani — inacheza ukurasa mzima', 'Babu fayil — ana kunna shafi gaba ɗaya', 'Fayl ma jiro — bogga oo dhan ayaa la daarayaa'],
    ['sheikhName', 'طه الفهد', 'Taha Al-Fahd', 'Taha Al-Fahd', 'Taha Al-Fahd', 'Taha Al-Fahd', 'Taha Al-Fahd', 'Taha Al-Fahd'],
    ['noticeSrc', 'نص {0}. ', 'Text of the printed mushaf of {0} ({1}), IslamWeb. ', 'Texte du mushaf imprimé de {0} ({1}), IslamWeb. ', 'Testo del mushaf stampato di {0} ({1}), IslamWeb. ', 'Maandishi ya msahafu uliochapishwa wa {0} ({1}), IslamWeb. ', 'Rubutun mushafin {0} ({1}) da aka buga, IslamWeb. ', 'Qoraalka mushafka la daabacay ee {0} ({1}), IslamWeb. '],
    ['noticeTail', 'الكلمات التي لم يُتحقق منها نصًّا تظهر بخط المصحف الأصلي كما هي.', 'Words that could not be verified as text are shown as images from the original mushaf.', 'Les mots non vérifiés en texte s’affichent en image du mushaf original.', 'Le parole non verificate come testo appaiono come immagini del mushaf originale.', 'Maneno yasiyothibitishwa yanaonyeshwa kama picha kutoka msahafu asili.', 'Kalmomin da ba a tabbatar ba ana nuna su a matsayin hoto daga ainihin mushafi.', 'Erayada aan la xaqiijin waxaa loo muujiyaa sawir ahaan mushafka asalka ah.'],
    ['lgFarsh', 'الحرف المخالف لحفص', 'differs from Hafs', 'diffère de Hafs', 'diverso da Hafs', 'tofauti na Hafs', 'ya bambanta da Hafs', 'kaga duwan Xafs'],
    ['lgIdgham', 'الإدغام', 'assimilation (idgham)', 'assimilation (idgham)', 'assimilazione (idgham)', 'idgham', 'idgham', 'idqaam'],
    ['lgImala', 'الإمالة', 'inclination (imala)', 'inclinaison (imala)', 'inclinazione (imala)', 'imala', 'imala', 'imaala'],
    ['lgSakt', 'السكت', 'brief pause (sakt)', 'pause brève (sakt)', 'breve pausa (sakt)', 'sakt', 'sakt', 'sakt'],
    ['lgIshmam', 'إشمام الصاد صوت الزاي', 'ṣād blended with zāy (ishmam)', 'ṣād teinté de zāy (ishmam)', 'ṣād con suono di zāy (ishmam)', 'ishmam ya ṣād', 'ishmam na ṣād', 'ishmaam ṣaad'],
    ['lgSilah', 'صلة ميم الجمع', 'linking the plural mīm (ṣila)', 'liaison du mīm pluriel (ṣila)', 'legamento del mīm plurale (ṣila)', 'ṣila ya mīm', 'ṣila na mīm', 'ṣila mīm'],
    ['lgGhunna', 'الغنة مع الخاء والغين', 'nasalisation before khā’ and ghayn', 'nasalisation avant khā’ et ghayn', 'nasalizzazione prima di khā’ e ghayn', 'ghunna kabla ya khā’ na ghayn', 'ghunna kafin khā’ da ghayn', 'ghunna ka hor khā’ iyo ghayn'],
    ['surahCount', 'عدد آياتها {0} في رواية {1}', '{0} ayat in the riwayah of {1}', '{0} versets selon {1}', '{0} versetti secondo {1}', 'Aya {0} kwa riwaya ya {1}', 'Ayoyi {0} a riwayar {1}', '{0} aayadood riwaayadda {1}'],
    ['loadingText', 'جارِ تحميل النص…', 'Loading the text…', 'Chargement du texte…', 'Caricamento del testo…', 'Inapakia maandishi…', 'Ana loda rubutu…', 'Qoraalka ayaa soo dhacaya…'],
    ['tools', 'أدوات القلم', 'Pen tools', 'Outils du stylo', 'Strumenti penna', 'Zana za kalamu', 'Kayan alƙalami', 'Qalabka qalinka'],
    ['exitFs', 'خروج من ملء الشاشة', 'Exit full screen', 'Quitter le plein écran', 'Esci da schermo intero', 'Toka skrini nzima', 'Fita daga cikakken allo', 'Ka bax shaashadda buuxda'],
    ['browse', 'تصفّح وتقليب', 'Browse', 'Parcourir', 'Sfoglia', 'Vinjari', 'Bincika', 'Daalaco'],
    ['penTool', 'قلم للكتابة', 'Pen', 'Stylo', 'Penna', 'Kalamu', 'Alƙalami', 'Qalin'],
    ['hlTool', 'قلم تظليل', 'Highlighter', 'Surligneur', 'Evidenziatore', 'Kiangazio', 'Mai haskakawa', 'Iftiimiye'],
    ['eraser', 'ممحاة', 'Eraser', 'Gomme', 'Gomma', 'Kifutio', 'Mai gogewa', 'Tirtire'],
    ['color', 'اللون', 'Colour', 'Couleur', 'Colore', 'Rangi', 'Launi', 'Midab'],
    ['undo', 'تراجع عن آخر خط', 'Undo last stroke', 'Annuler le dernier trait', 'Annulla l’ultimo tratto', 'Tendua mstari wa mwisho', 'Soke layin ƙarshe', 'Ka noqo xariiqdii u dambaysay'],
    ['clearInk', 'مسح كل الرسم في هذه الصفحة', 'Clear all drawing on this page', 'Effacer tout sur cette page', 'Cancella tutto su questa pagina', 'Futa michoro yote ukurasa huu', 'Goge duk zane a shafin nan', 'Tirtir sawirka boggan oo dhan'],
    ['readFrom', 'يقرأ بهذا الوجه: {0}', 'Read this way by: {0}', 'Lu ainsi par : {0}', 'Letto così da: {0}', 'Husomwa hivi na: {0}', 'Ana karanta haka: {0}', 'Sidan waxaa u akhriya: {0}'],
  ];
  const IDX = { ar: 1, en: 2, fr: 3, it: 4, sw: 5, ha: 6, so: 7 };
  const STR = {};
  K.forEach((row) => { STR[row[0]] = row; });
  const LEG = { 'الحرف المخالف لحفص': 'lgFarsh', 'الإدغام': 'lgIdgham', 'الإمالة': 'lgImala', 'السكت': 'lgSakt', 'إشمام الصاد صوت الزاي': 'lgIshmam', 'صلة ميم الجمع': 'lgSilah', 'الغنة مع الخاء والغين': 'lgGhunna' };

  // أسماء القراء والرواة بالحروف اللاتينية (لكل اللغات غير العربية)
  const QARI = ['Nafi‘ al-Madani', 'Ibn Kathir al-Makki', 'Abu ‘Amr al-Basri', 'Ibn ‘Amir al-Shami', '‘Asim al-Kufi', 'Hamzah al-Kufi', 'Al-Kisa’i al-Kufi', 'Abu Ja‘far al-Madani', 'Ya‘qub al-Hadrami', 'Khalaf al-‘Ashir'];
  const QARI_SHORT = ['Nafi‘', 'Ibn Kathir', 'Abu ‘Amr', 'Ibn ‘Amir', '‘Asim', 'Hamzah', 'Al-Kisa’i', 'Abu Ja‘far', 'Ya‘qub', 'Khalaf al-‘Ashir'];
  const RAWI = { 1: 'Qalun', 2: 'Warsh', 3: 'Al-Bazzi', 4: 'Qunbul', 5: 'Al-Duri', 6: 'Al-Susi', 7: 'Hisham', 8: 'Ibn Dhakwan', 9: 'Shu‘bah', 10: 'Hafs', 11: 'Khalaf', 12: 'Khallad', 13: 'Abu al-Harith', 14: 'Al-Duri', 15: 'Ibn Wardan', 16: 'Ibn Jammaz', 17: 'Ruways', 18: 'Rawh', 19: 'Ishaq', 20: 'Idris' };
  const SURAH = ['Al-Fatihah', 'Al-Baqarah', 'Al ‘Imran', 'An-Nisa’', 'Al-Ma’idah', 'Al-An‘am', 'Al-A‘raf', 'Al-Anfal', 'At-Tawbah', 'Yunus', 'Hud', 'Yusuf', 'Ar-Ra‘d', 'Ibrahim', 'Al-Hijr', 'An-Nahl', 'Al-Isra’', 'Al-Kahf', 'Maryam', 'Ta-Ha', 'Al-Anbiya’', 'Al-Hajj', 'Al-Mu’minun', 'An-Nur', 'Al-Furqan', 'Ash-Shu‘ara’', 'An-Naml', 'Al-Qasas', 'Al-‘Ankabut', 'Ar-Rum', 'Luqman', 'As-Sajdah', 'Al-Ahzab', 'Saba’', 'Fatir', 'Ya-Sin', 'As-Saffat', 'Sad', 'Az-Zumar', 'Ghafir', 'Fussilat', 'Ash-Shura', 'Az-Zukhruf', 'Ad-Dukhan', 'Al-Jathiyah', 'Al-Ahqaf', 'Muhammad', 'Al-Fath', 'Al-Hujurat', 'Qaf', 'Adh-Dhariyat', 'At-Tur', 'An-Najm', 'Al-Qamar', 'Ar-Rahman', 'Al-Waqi‘ah', 'Al-Hadid', 'Al-Mujadilah', 'Al-Hashr', 'Al-Mumtahanah', 'As-Saff', 'Al-Jumu‘ah', 'Al-Munafiqun', 'At-Taghabun', 'At-Talaq', 'At-Tahrim', 'Al-Mulk', 'Al-Qalam', 'Al-Haqqah', 'Al-Ma‘arij', 'Nuh', 'Al-Jinn', 'Al-Muzzammil', 'Al-Muddaththir', 'Al-Qiyamah', 'Al-Insan', 'Al-Mursalat', 'An-Naba’', 'An-Nazi‘at', '‘Abasa', 'At-Takwir', 'Al-Infitar', 'Al-Mutaffifin', 'Al-Inshiqaq', 'Al-Buruj', 'At-Tariq', 'Al-A‘la', 'Al-Ghashiyah', 'Al-Fajr', 'Al-Balad', 'Ash-Shams', 'Al-Layl', 'Ad-Duha', 'Ash-Sharh', 'At-Tin', 'Al-‘Alaq', 'Al-Qadr', 'Al-Bayyinah', 'Az-Zalzalah', 'Al-‘Adiyat', 'Al-Qari‘ah', 'At-Takathur', 'Al-‘Asr', 'Al-Humazah', 'Al-Fil', 'Quraysh', 'Al-Ma‘un', 'Al-Kawthar', 'Al-Kafirun', 'An-Nasr', 'Al-Masad', 'Al-Ikhlas', 'Al-Falaq', 'An-Nas'];
  // أسماء شيوخ لا تظهر في رابط ملفاتهم بالحروف اللاتينية
  const SHEIKH = {
    'محمود خليل الحصري': 'Mahmoud Khalil Al-Husary', 'عبد الباسط عبد الصمد': 'Abdul Basit Abdus Samad', 'عبدالباسط عبدالصمد': 'Abdul Basit Abdus Samad',
    'وليد النائحي': 'Walid Al-Naihi', 'وليد علي النائحي': 'Walid Al-Naihi', 'الأمين محمد قنيوه': 'Al-Amin Qeniwa', 'محمد أبوسنينة': 'Muhammad Abu Sunaynah',
    'ياسين الجزائري': 'Yassin Al-Jazairi', 'عبد الكريم الدغوش': 'Abdul Karim Al-Daghush', 'رشيد بلعالية': 'Rachid Belalia', 'محمد عبدالكريم': 'Muhammad Abdul Karim',
    'العيون الكوشي': 'Al-Ayoun Al-Kouchi', 'محمد عبد الحكيم': 'Muhammad Abdul Hakim', 'محمد عبد الحكيم سعيد': 'Muhammad Abdul Hakim Saeed', 'عبد الرشيد صوفي': 'Abdul Rashid Sufi',
    'مفتاح محمد السلطني': 'Muftah Al-Sultani', 'مفتاح السلطني': 'Muftah Al-Sultani', 'عبد الحكيم عبد اللطيف': 'Abdul Hakim Abdul Latif', 'ياسر المزروعي': 'Yasser Al-Mazroui',
    'مشاري راشد العفاسي': 'Mishary Rashid Alafasy', 'عبد الله بصفر': 'Abdullah Basfar', 'إبراهيم الأخضر': 'Ibrahim Al-Akhdar', 'طه الفهد': 'Taha Al-Fahd',
  };

  let lang = 'ar';
  try { lang = JSON.parse(localStorage.getItem('qa.lang')) || 'ar'; } catch {}
  if (!IDX[lang]) lang = 'ar';

  function t(key, ...a) {
    const row = STR[key];
    let s = row ? (row[IDX[lang]] || row[1]) : key;
    a.forEach((v, i) => { s = s.split('{' + i + '}').join(v); });
    return s;
  }
  const slugName = (server) => {
    const m = /mp3quran\.net\/(?:audio|arabic)\/([a-z_\-]+)/i.exec(server || '');
    if (!m) return null;
    return m[1].split(/[-_]/).filter(Boolean).map((w) => w.replace(/^al(?=[a-z]{3})/i, 'Al-').replace(/^./, (c) => c.toUpperCase())).join(' ').replace(/Al-(.)/g, (x, c) => 'Al-' + c.toUpperCase());
  };

  window.I18N = {
    LANGS, t,
    get lang() { return lang; },
    set(code) { if (IDX[code]) { lang = code; try { localStorage.setItem('qa.lang', JSON.stringify(code)); } catch {} } },
    chosen() { try { return !!localStorage.getItem('qa.lang'); } catch { return true; } },
    isAr() { return lang === 'ar'; },
    dir() { return lang === 'ar' ? 'rtl' : 'ltr'; },
    qari(qi, arName) { return lang === 'ar' ? arName : QARI[qi] || arName; },
    qariShort(qi, arShort) { return lang === 'ar' ? arShort : QARI_SHORT[qi] || arShort; },
    rawi(id, arName) { return lang === 'ar' ? arName : RAWI[id] || arName; },
    surah(n, arName) { return lang === 'ar' ? arName : SURAH[n - 1] || arName; },
    legend(arLabel) { return lang === 'ar' ? arLabel : LEG[arLabel] ? t(LEG[arLabel]) : arLabel; },
    sheikh(arShort, server) {
      if (lang === 'ar') return arShort;
      const k = (arShort || '').trim();
      return SHEIKH[k] || slugName(server) || arShort;
    },
    // نصوص الصفحة الثابتة
    apply(root) {
      document.documentElement.lang = lang;
      document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
      (root || document).querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
      (root || document).querySelectorAll('[data-i18n-title]').forEach((el) => { el.title = t(el.dataset.i18nTitle); el.setAttribute('aria-label', t(el.dataset.i18nTitle)); });
      (root || document).querySelectorAll('[data-i18n-ph]').forEach((el) => { el.placeholder = t(el.dataset.i18nPh); });
      document.title = t('appName') + ' — ' + t('appSub');
    },
  };
})();
