export interface MockCollection {
  key: string;
  name: string;
  shortIntro: string;
  totalHadith: number;
  totalAvailableHadith: number;
  hasBooks: boolean;
  hasChapters: boolean;
}

export interface MockBook {
  bookNumber: string;
  name: string;
  numberOfHadith: number;
  hadithStartNumber: number;
  hadithEndNumber: number;
}

export interface MockChapter {
  chapterId: string;
  bookNumber: string;
  chapterNumber: string;
  chapterTitle: string;
  intro: string | null;
  ending: string | null;
}

export interface MockHadith {
  id: string;
  collection: string;
  collectionName: string;
  bookNumber: string;
  bookName: string;
  chapterId: string;
  chapterTitle: string;
  number: string;
  urn: number;
  title: string;
  narrator: string;
  category: string;
  arabic: string;
  translation: string;
  grades: { gradedBy: string; grade: string }[];
  sourceUrl: string;
  notes: string;
}

export const mockCollections: MockCollection[] = [
  { key: 'bukhari', name: 'صحيح البخاري', shortIntro: 'أشهر كتب الحديث وأكثرها اعتمادًا، جمعه الإمام محمد بن إسماعيل البخاري.', totalHadith: 7563, totalAvailableHadith: 7563, hasBooks: true, hasChapters: true },
  { key: 'muslim', name: 'صحيح مسلم', shortIntro: 'من أصح كتب السنة النبوية، جمعه الإمام مسلم بن الحجاج.', totalHadith: 7500, totalAvailableHadith: 7500, hasBooks: true, hasChapters: true },
  { key: 'abudawud', name: 'سنن أبي داود', shortIntro: 'من كتب السنن الأربعة، جمعه الإمام أبو داود السجستاني.', totalHadith: 5274, totalAvailableHadith: 5274, hasBooks: true, hasChapters: true },
  { key: 'tirmidhi', name: 'جامع الترمذي', shortIntro: 'من الكتب الستة، جمعه الإمام محمد بن عيسى الترمذي.', totalHadith: 3956, totalAvailableHadith: 3956, hasBooks: true, hasChapters: true },
  { key: 'nasai', name: 'سنن النسائي', shortIntro: 'من السنن الأربعة، جمعه الإمام أحمد بن شعيب النسائي.', totalHadith: 5758, totalAvailableHadith: 5758, hasBooks: true, hasChapters: true },
  { key: 'ibnmajah', name: 'سنن ابن ماجه', shortIntro: 'من الكتب الستة، جمعه الإمام محمد بن يزيد ابن ماجه.', totalHadith: 4341, totalAvailableHadith: 4341, hasBooks: true, hasChapters: true },
  { key: 'nawawi40', name: 'الأربعون النووية', shortIntro: 'أربعون حديثًا جامعة لمقاصد الإسلام.', totalHadith: 42, totalAvailableHadith: 42, hasBooks: false, hasChapters: false },
];

export const mockBooksByCollection: Record<string, MockBook[]> = {
  bukhari: [
    { bookNumber: '1', name: 'بدء الوحي', numberOfHadith: 7, hadithStartNumber: 1, hadithEndNumber: 7 },
    { bookNumber: '2', name: 'الإيمان', numberOfHadith: 51, hadithStartNumber: 8, hadithEndNumber: 58 },
    { bookNumber: '3', name: 'العلم', numberOfHadith: 95, hadithStartNumber: 59, hadithEndNumber: 134 },
    { bookNumber: '4', name: 'الوضوء', numberOfHadith: 101, hadithStartNumber: 135, hadithEndNumber: 247 },
    { bookNumber: '8', name: 'الصلاة', numberOfHadith: 129, hadithStartNumber: 369, hadithEndNumber: 520 },
    { bookNumber: '24', name: 'الزكاة', numberOfHadith: 105, hadithStartNumber: 1395, hadithEndNumber: 1500 },
    { bookNumber: '30', name: 'الصوم', numberOfHadith: 101, hadithStartNumber: 1891, hadithEndNumber: 1999 },
    { bookNumber: '58', name: 'الجهاد', numberOfHadith: 299, hadithStartNumber: 2782, hadithEndNumber: 3083 },
  ],
  muslim: [
    { bookNumber: '1', name: 'الإيمان', numberOfHadith: 400, hadithStartNumber: 1, hadithEndNumber: 400 },
    { bookNumber: '4', name: 'الصلاة', numberOfHadith: 250, hadithStartNumber: 386, hadithEndNumber: 637 },
    { bookNumber: '12', name: 'الزكاة', numberOfHadith: 180, hadithStartNumber: 979, hadithEndNumber: 1163 },
    { bookNumber: '45', name: 'البر والصلة', numberOfHadith: 80, hadithStartNumber: 2558, hadithEndNumber: 2637 },
    { bookNumber: '54', name: 'الذكر والدعاء', numberOfHadith: 90, hadithStartNumber: 2675, hadithEndNumber: 2764 },
  ],
  nawawi40: [
    { bookNumber: '1', name: 'الأربعون النووية', numberOfHadith: 42, hadithStartNumber: 1, hadithEndNumber: 42 },
  ],
  abudawud: [
    { bookNumber: '1', name: 'الطهارة', numberOfHadith: 390, hadithStartNumber: 1, hadithEndNumber: 390 },
    { bookNumber: '2', name: 'الصلاة', numberOfHadith: 640, hadithStartNumber: 391, hadithEndNumber: 1030 },
  ],
  tirmidhi: [
    { bookNumber: '1', name: 'الطهارة', numberOfHadith: 148, hadithStartNumber: 1, hadithEndNumber: 148 },
    { bookNumber: '6', name: 'الصلاة', numberOfHadith: 420, hadithStartNumber: 149, hadithEndNumber: 600 },
  ],
  nasai: [
    { bookNumber: '1', name: 'الطهارة', numberOfHadith: 314, hadithStartNumber: 1, hadithEndNumber: 314 },
    { bookNumber: '3', name: 'الصلاة', numberOfHadith: 250, hadithStartNumber: 460, hadithEndNumber: 710 },
  ],
  ibnmajah: [
    { bookNumber: '1', name: 'المقدمة', numberOfHadith: 264, hadithStartNumber: 1, hadithEndNumber: 264 },
    { bookNumber: '2', name: 'الطهارة', numberOfHadith: 175, hadithStartNumber: 265, hadithEndNumber: 439 },
  ],
};

export const mockChaptersByBook: Record<string, MockChapter[]> = {
  'bukhari:3': [
    { chapterId: '10', bookNumber: '3', chapterNumber: '10', chapterTitle: 'باب فضل العلم', intro: null, ending: null },
    { chapterId: '23', bookNumber: '3', chapterNumber: '23', chapterTitle: 'باب ما كان النبي يتخولهم بالموعظة', intro: null, ending: null },
    { chapterId: '30', bookNumber: '3', chapterNumber: '30', chapterTitle: 'باب الإنصات للعلماء', intro: null, ending: null },
  ],
  'bukhari:1': [
    { chapterId: '1', bookNumber: '1', chapterNumber: '1', chapterTitle: 'كيف كان بدء الوحي', intro: null, ending: null },
  ],
  'muslim:45': [
    { chapterId: '8', bookNumber: '45', chapterNumber: '8', chapterTitle: 'تحريم الظلم', intro: null, ending: null },
    { chapterId: '10', bookNumber: '45', chapterNumber: '10', chapterTitle: 'صلة الرحم وتحريم قطيعتها', intro: null, ending: null },
  ],
  'muslim:1': [
    { chapterId: '1', bookNumber: '1', chapterNumber: '1', chapterTitle: 'بيان أركان الإسلام', intro: null, ending: null },
    { chapterId: '2', bookNumber: '1', chapterNumber: '2', chapterTitle: 'الأمر بقتال الناس حتى يقولوا لا إله إلا الله', intro: null, ending: null },
  ],
  'nawawi40:1': [
    { chapterId: '1', bookNumber: '1', chapterNumber: '1', chapterTitle: 'الأعمال بالنيات', intro: null, ending: null },
    { chapterId: '2', bookNumber: '1', chapterNumber: '2', chapterTitle: 'الإسلام والإيمان والإحسان', intro: null, ending: null },
    { chapterId: '6', bookNumber: '1', chapterNumber: '6', chapterTitle: 'الحلال بين والحرام بين', intro: null, ending: null },
    { chapterId: '9', bookNumber: '1', chapterNumber: '9', chapterTitle: 'ما استطعت', intro: null, ending: null },
    { chapterId: '13', bookNumber: '1', chapterNumber: '13', chapterTitle: 'لا يؤمن أحدكم', intro: null, ending: null },
  ],
};

export const mockHadithsByBook: Record<string, MockHadith[]> = {
  'bukhari:3': [
    { id: 'bukhari-69', collection: 'bukhari', collectionName: 'صحيح البخاري', bookNumber: '3', bookName: 'العلم', chapterId: '23', chapterTitle: 'باب ما كان النبي يتخولهم بالموعظة', number: '69', urn: 10069, title: 'يسروا ولا تعسروا', narrator: 'أنس بن مالك رضي الله عنه', category: 'العلم', arabic: 'يَسِّرُوا وَلَا تُعَسِّرُوا، وَبَشِّرُوا وَلَا تُنَفِّرُوا.', translation: 'Make things easy and do not make them difficult; cheer the people up by conveying glad tidings and do not repulse them.', grades: [{ gradedBy: 'Al-Bukhari', grade: 'Sahih' }], sourceUrl: 'https://sunnah.com/bukhari:69', notes: '' },
    { id: 'bukhari-76', collection: 'bukhari', collectionName: 'صحيح البخاري', bookNumber: '3', bookName: 'العلم', chapterId: '30', chapterTitle: 'باب الإنصات للعلماء', number: '76', urn: 10076, title: 'الإنصات للعلم', narrator: 'أبو بكرة رضي الله عنه', category: 'العلم', arabic: 'فَلْيُبَلِّغِ الشَّاهِدُ الْغَائِبَ.', translation: 'Let those who are present convey the message to those who are absent.', grades: [{ gradedBy: 'Al-Bukhari', grade: 'Sahih' }], sourceUrl: 'https://sunnah.com/bukhari:76', notes: '' },
  ],
  'bukhari:1': [
    { id: 'bukhari-1', collection: 'bukhari', collectionName: 'صحيح البخاري', bookNumber: '1', bookName: 'بدء الوحي', chapterId: '1', chapterTitle: 'كيف كان بدء الوحي', number: '1', urn: 10001, title: 'الأعمال بالنيات', narrator: 'عمر بن الخطاب رضي الله عنه', category: 'النية', arabic: 'إِنَّمَا الأَعْمَالُ بِالنِّيَّاتِ، وَإِنَّمَا لِكُلِّ امْرِئٍ مَا نَوَى، فَمَنْ كَانَتْ هِجْرَتُهُ إِلَى اللَّهِ وَرَسُولِهِ، فَهِجْرَتُهُ إِلَى اللَّهِ وَرَسُولِهِ، وَمَنْ كَانَتْ هِجْرَتُهُ لِدُنْيَا يُصِيبُهَا، أَوِ امْرَأَةٍ يَنْكِحُهَا، فَهِجْرَتُهُ إِلَى مَا هَاجَرَ إِلَيْهِ.', translation: 'Actions are but by intentions and each person shall have that which he intended.', grades: [{ gradedBy: 'Al-Bukhari', grade: 'Sahih' }], sourceUrl: 'https://sunnah.com/bukhari:1', notes: '' },
  ],
  'muslim:45': [
    { id: 'muslim-2567', collection: 'muslim', collectionName: 'صحيح مسلم', bookNumber: '45', bookName: 'البر والصلة', chapterId: '8', chapterTitle: 'تحريم الظلم', number: '2567', urn: 22567, title: 'كونوا عباد الله إخوانا', narrator: 'أبو هريرة رضي الله عنه', category: 'الترابط', arabic: 'لَا تَحَاسَدُوا، وَلَا تَنَاجَشُوا، وَلَا تَبَاغَضُوا، وَلَا تَدَابَرُوا، وَلَا يَبِعْ بَعْضُكُمْ عَلَى بَيْعِ بَعْضٍ، وَكُونُوا عِبَادَ اللهِ إِخْوَانًا.', translation: 'Do not envy one another; do not outbid one another; do not hate one another; do not turn away from one another; do not undercut one another. Be servants of Allah and brothers.', grades: [{ gradedBy: 'Muslim', grade: 'Sahih' }], sourceUrl: 'https://sunnah.com/muslim:2567', notes: '' },
  ],
  'muslim:1': [
    { id: 'muslim-8', collection: 'muslim', collectionName: 'صحيح مسلم', bookNumber: '1', bookName: 'الإيمان', chapterId: '1', chapterTitle: 'بيان أركان الإسلام', number: '8', urn: 20008, title: 'حديث جبريل', narrator: 'عمر بن الخطاب رضي الله عنه', category: 'الإيمان', arabic: 'الإِسْلَامُ أَنْ تَشْهَدَ أَنْ لَا إِلَهَ إِلَّا اللهُ وَأَنَّ مُحَمَّدًا رَسُولُ اللهِ، وَتُقِيمَ الصَّلَاةَ، وَتُؤْتِيَ الزَّكَاةَ، وَتَصُومَ رَمَضَانَ، وَتَحُجَّ الْبَيْتَ إِنِ اسْتَطَعْتَ إِلَيْهِ سَبِيلًا.', translation: "Islam is to testify that there is no god but Allah and Muhammad is His messenger, to perform the prayers, to pay the zakat, to fast in Ramadan, and to make the pilgrimage to the House if you are able to do so.", grades: [{ gradedBy: 'Muslim', grade: 'Sahih' }], sourceUrl: 'https://sunnah.com/muslim:8', notes: '' },
  ],
  'nawawi40:1': [
    { id: 'nawawi40-1', collection: 'nawawi40', collectionName: 'الأربعون النووية', bookNumber: '1', bookName: 'الأربعون النووية', chapterId: '1', chapterTitle: 'الأعمال بالنيات', number: '1', urn: 40001, title: 'الأعمال بالنيات', narrator: 'عمر بن الخطاب رضي الله عنه', category: 'النية', arabic: 'إِنَّمَا الأَعْمَالُ بِالنِّيَّاتِ، وَإِنَّمَا لِكُلِّ امْرِئٍ مَا نَوَى، فَمَنْ كَانَتْ هِجْرَتُهُ إِلَى اللهِ وَرَسُولِهِ فَهِجْرَتُهُ إِلَى اللهِ وَرَسُولِهِ، وَمَنْ كَانَتْ هِجْرَتُهُ لِدُنْيَا يُصِيبُهَا أَوِ امْرَأَةٍ يَتَزَوَّجُهَا فَهِجْرَتُهُ إِلَى مَا هَاجَرَ إِلَيْهِ.', translation: 'Actions are judged by intentions; every person will have only what they intended.', grades: [{ gradedBy: 'Al-Nawawi', grade: 'Sahih' }], sourceUrl: 'https://sunnah.com/nawawi40:1', notes: '' },
    { id: 'nawawi40-2', collection: 'nawawi40', collectionName: 'الأربعون النووية', bookNumber: '1', bookName: 'الأربعون النووية', chapterId: '2', chapterTitle: 'الإسلام والإيمان والإحسان', number: '2', urn: 40002, title: 'حديث جبريل', narrator: 'عمر بن الخطاب رضي الله عنه', category: 'الإيمان', arabic: 'الإِيمَانُ أَنْ تُؤْمِنَ بِاللهِ وَمَلَائِكَتِهِ وَكُتُبِهِ وَرُسُلِهِ وَالْيَوْمِ الآخِرِ وَتُؤْمِنَ بِالْقَدَرِ خَيْرِهِ وَشَرِّهِ.', translation: 'Faith is to believe in Allah, His angels, His revealed books, His messengers, the Last Day, and to believe in divine destiny, both its good and evil.', grades: [{ gradedBy: 'Muslim', grade: 'Sahih' }], sourceUrl: 'https://sunnah.com/nawawi40:2', notes: '' },
    { id: 'nawawi40-6', collection: 'nawawi40', collectionName: 'الأربعون النووية', bookNumber: '1', bookName: 'الأربعون النووية', chapterId: '6', chapterTitle: 'الحلال بين والحرام بين', number: '6', urn: 40006, title: 'الحلال بين والحرام بين', narrator: 'النعمان بن بشير رضي الله عنه', category: 'الفقه', arabic: 'إِنَّ الْحَلَالَ بَيِّنٌ، وَإِنَّ الْحَرَامَ بَيِّنٌ، وَبَيْنَهُمَا أُمُورٌ مُشْتَبِهَاتٌ لَا يَعْلَمُهُنَّ كَثِيرٌ مِنَ النَّاسِ، فَمَنِ اتَّقَى الشُّبُهَاتِ فَقَدِ اسْتَبْرَأَ لِدِينِهِ وَعِرْضِهِ، وَمَنْ وَقَعَ فِي الشُّبُهَاتِ وَقَعَ فِي الْحَرَامِ.', translation: 'The halal is clear and the haram is clear, and between them are doubtful matters that many people do not know. Whoever guards against doubtful things keeps his religion and his honor blameless.', grades: [{ gradedBy: 'Al-Bukhari', grade: 'Sahih' }], sourceUrl: 'https://sunnah.com/nawawi40:6', notes: '' },
    { id: 'nawawi40-9', collection: 'nawawi40', collectionName: 'الأربعون النووية', bookNumber: '1', bookName: 'الأربعون النووية', chapterId: '9', chapterTitle: 'ما استطعت', number: '9', urn: 40009, title: 'اجتنبوا ما نهيتكم عنه', narrator: 'أبو هريرة رضي الله عنه', category: 'الفقه', arabic: 'مَا نَهَيْتُكُمْ عَنْهُ فَاجْتَنِبُوهُ، وَمَا أَمَرْتُكُمْ بِهِ فَافْعَلُوا مِنْهُ مَا اسْتَطَعْتُمْ.', translation: 'Whatever I have forbidden you, avoid it; and whatever I have commanded you, do it as much as you can.', grades: [{ gradedBy: 'Al-Bukhari', grade: 'Sahih' }], sourceUrl: 'https://sunnah.com/nawawi40:9', notes: '' },
    { id: 'nawawi40-13', collection: 'nawawi40', collectionName: 'الأربعون النووية', bookNumber: '1', bookName: 'الأربعون النووية', chapterId: '13', chapterTitle: 'لا يؤمن أحدكم', number: '13', urn: 40013, title: 'حب الخير للمسلمين', narrator: 'أنس بن مالك رضي الله عنه', category: 'الأخوة', arabic: 'لَا يُؤْمِنُ أَحَدُكُمْ حَتَّى يُحِبَّ لِأَخِيهِ مَا يُحِبُّ لِنَفْسِهِ.', translation: 'None of you truly believes until he loves for his brother what he loves for himself.', grades: [{ gradedBy: 'Al-Bukhari', grade: 'Sahih' }], sourceUrl: 'https://sunnah.com/nawawi40:13', notes: '' },
  ],
};

export const allMockHadiths: MockHadith[] = Object.values(mockHadithsByBook).flat();

export const mockHadithByNumber: Record<string, MockHadith> = allMockHadiths.reduce((acc, item) => {
  acc[`${item.collection}:${item.number}`] = item;
  if (item.urn) acc[`urn:${item.urn}`] = item;
  return acc;
}, {} as Record<string, MockHadith>);
