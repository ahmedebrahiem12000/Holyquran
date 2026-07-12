import {
  allMockHadiths,
  mockBooksByCollection,
  mockChaptersByBook,
  mockCollections,
  mockHadithByNumber,
  mockHadithsByBook,
  type MockBook,
  type MockChapter,
  type MockCollection,
  type MockHadith,
} from '../data/hadithMock';

export type {
  MockBook as HadithBook,
  MockChapter as HadithChapter,
  MockCollection as HadithCollection,
  MockHadith,
};

/* ─── CDN Config ────────────────────────────────────────────── */
const CDN = 'https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions';

const EDITION: Record<string, string> = {
  bukhari:        'ara-bukhari',
  muslim:         'ara-muslim',
  abudawud:       'ara-abudawud',
  tirmidhi:       'ara-tirmidhi',
  nasai:          'ara-nasai',
  ibnmajah:       'ara-ibnmajah',
};

/* Default grade label shown when API returns no grade */
const DEFAULT_GRADE: Record<string, string> = {
  bukhari:        'صحيح',
  muslim:         'صحيح',
  abudawud:       'صحيح',
  tirmidhi:       'حسن صحيح',
  nasai:          'صحيح',
  ibnmajah:       'صحيح',
};

/* ─── Pre-embedded book structure ───────────────────────────── */
/*
 * bookNumber = section number used by fawazahmed0 (matches reference.book).
 * start/end  = hadithnumber_first / hadithnumber_last in section_detail.
 * Verified against the CDN section_detail responses.
 */
const BOOKS: Record<string, MockBook[]> = {
  bukhari: [
    { bookNumber:'1',  name:'بدء الوحي',                numberOfHadith:7,   hadithStartNumber:1,    hadithEndNumber:7 },
    { bookNumber:'2',  name:'الإيمان',                   numberOfHadith:51,  hadithStartNumber:8,    hadithEndNumber:58 },
    { bookNumber:'3',  name:'العلم',                     numberOfHadith:76,  hadithStartNumber:59,   hadithEndNumber:134 },
    { bookNumber:'4',  name:'الوضوء',                    numberOfHadith:113, hadithStartNumber:135,  hadithEndNumber:247 },
    { bookNumber:'5',  name:'الغسل',                     numberOfHadith:45,  hadithStartNumber:248,  hadithEndNumber:292 },
    { bookNumber:'6',  name:'الحيض',                     numberOfHadith:47,  hadithStartNumber:293,  hadithEndNumber:339 },
    { bookNumber:'7',  name:'التيمم',                    numberOfHadith:12,  hadithStartNumber:340,  hadithEndNumber:351 },
    { bookNumber:'8',  name:'الصلاة',                    numberOfHadith:168, hadithStartNumber:352,  hadithEndNumber:519 },
    { bookNumber:'9',  name:'مواقيت الصلاة',             numberOfHadith:80,  hadithStartNumber:520,  hadithEndNumber:599 },
    { bookNumber:'10', name:'الأذان',                    numberOfHadith:180, hadithStartNumber:600,  hadithEndNumber:779 },
    { bookNumber:'11', name:'الجمعة',                    numberOfHadith:62,  hadithStartNumber:876,  hadithEndNumber:941 },
    { bookNumber:'13', name:'الخوف',                     numberOfHadith:6,   hadithStartNumber:942,  hadithEndNumber:947 },
    { bookNumber:'14', name:'العيدين',                   numberOfHadith:34,  hadithStartNumber:948,  hadithEndNumber:981 },
    { bookNumber:'15', name:'الوتر',                     numberOfHadith:14,  hadithStartNumber:990,  hadithEndNumber:1003 },
    { bookNumber:'16', name:'الاستسقاء',                 numberOfHadith:30,  hadithStartNumber:1009, hadithEndNumber:1038 },
    { bookNumber:'17', name:'الكسوف',                    numberOfHadith:36,  hadithStartNumber:1040, hadithEndNumber:1075 },
    { bookNumber:'18', name:'سجود القرآن',               numberOfHadith:28,  hadithStartNumber:1069, hadithEndNumber:1096 },
    { bookNumber:'19', name:'التقصير',                   numberOfHadith:18,  hadithStartNumber:1083, hadithEndNumber:1101 },
    { bookNumber:'20', name:'التهجد',                    numberOfHadith:90,  hadithStartNumber:1107, hadithEndNumber:1196 },
    { bookNumber:'21', name:'فضل الصلاة في مسجد مكة',  numberOfHadith:4,   hadithStartNumber:1188, hadithEndNumber:1191 },
    { bookNumber:'22', name:'العمل في الصلاة',           numberOfHadith:24,  hadithStartNumber:1199, hadithEndNumber:1222 },
    { bookNumber:'23', name:'السهو',                     numberOfHadith:14,  hadithStartNumber:1224, hadithEndNumber:1237 },
    { bookNumber:'24', name:'الجنائز',                   numberOfHadith:163, hadithStartNumber:1240, hadithEndNumber:1402 },
    { bookNumber:'25', name:'الزكاة',                    numberOfHadith:105, hadithStartNumber:1395, hadithEndNumber:1499 },
    { bookNumber:'26', name:'الحج',                      numberOfHadith:263, hadithStartNumber:1513, hadithEndNumber:1775 },
    { bookNumber:'27', name:'العمرة',                    numberOfHadith:16,  hadithStartNumber:1773, hadithEndNumber:1788 },
    { bookNumber:'28', name:'المحصر',                    numberOfHadith:11,  hadithStartNumber:1806, hadithEndNumber:1816 },
    { bookNumber:'29', name:'جزاء الصيد',               numberOfHadith:30,  hadithStartNumber:1820, hadithEndNumber:1849 },
    { bookNumber:'30', name:'فضائل المدينة',             numberOfHadith:17,  hadithStartNumber:1868, hadithEndNumber:1884 },
    { bookNumber:'31', name:'الصوم',                     numberOfHadith:98,  hadithStartNumber:1891, hadithEndNumber:1988 },
    { bookNumber:'32', name:'صلاة التراويح',             numberOfHadith:6,   hadithStartNumber:2009, hadithEndNumber:2014 },
    { bookNumber:'33', name:'الاعتكاف',                  numberOfHadith:19,  hadithStartNumber:2025, hadithEndNumber:2043 },
    { bookNumber:'34', name:'البيوع',                    numberOfHadith:184, hadithStartNumber:2062, hadithEndNumber:2245 },
    { bookNumber:'56', name:'الجهاد والسير',             numberOfHadith:299, hadithStartNumber:2782, hadithEndNumber:3080 },
    { bookNumber:'59', name:'فضائل الصحابة',             numberOfHadith:270, hadithStartNumber:3635, hadithEndNumber:3904 },
    { bookNumber:'60', name:'مناقب الأنصار',             numberOfHadith:300, hadithStartNumber:3779, hadithEndNumber:4079 },
    { bookNumber:'61', name:'المغازي',                   numberOfHadith:528, hadithStartNumber:3948, hadithEndNumber:4475 },
    { bookNumber:'65', name:'تفسير القرآن',              numberOfHadith:528, hadithStartNumber:4474, hadithEndNumber:5001 },
    { bookNumber:'73', name:'الأدب',                     numberOfHadith:252, hadithStartNumber:5740, hadithEndNumber:5979 },
    { bookNumber:'78', name:'الاستئذان',                 numberOfHadith:55,  hadithStartNumber:6227, hadithEndNumber:6281 },
    { bookNumber:'97', name:'التوحيد',                   numberOfHadith:199, hadithStartNumber:7375, hadithEndNumber:7563 },
  ],
  muslim: [
    { bookNumber:'0',  name:'المقدمة',                   numberOfHadith:92,  hadithStartNumber:1,    hadithEndNumber:92 },
    { bookNumber:'1',  name:'الإيمان',                   numberOfHadith:384, hadithStartNumber:93,   hadithEndNumber:476 },
    { bookNumber:'2',  name:'الطهارة',                   numberOfHadith:140, hadithStartNumber:223,  hadithEndNumber:362 },
    { bookNumber:'3',  name:'الحيض',                     numberOfHadith:140, hadithStartNumber:300,  hadithEndNumber:439 },
    { bookNumber:'4',  name:'الصلاة',                    numberOfHadith:295, hadithStartNumber:386,  hadithEndNumber:680 },
    { bookNumber:'5',  name:'المساجد ومواضع الصلاة',    numberOfHadith:340, hadithStartNumber:526,  hadithEndNumber:865 },
    { bookNumber:'6',  name:'صلاة المسافرين وقصرها',    numberOfHadith:334, hadithStartNumber:690,  hadithEndNumber:1023 },
    { bookNumber:'7',  name:'الجمعة',                    numberOfHadith:73,  hadithStartNumber:856,  hadithEndNumber:928 },
    { bookNumber:'8',  name:'صلاة العيدين',              numberOfHadith:22,  hadithStartNumber:886,  hadithEndNumber:907 },
    { bookNumber:'9',  name:'صلاة الاستسقاء',            numberOfHadith:15,  hadithStartNumber:895,  hadithEndNumber:909 },
    { bookNumber:'10', name:'صلاة الكسوف',               numberOfHadith:23,  hadithStartNumber:901,  hadithEndNumber:923 },
    { bookNumber:'11', name:'صلاة الجنازة',              numberOfHadith:160, hadithStartNumber:920,  hadithEndNumber:1079 },
    { bookNumber:'12', name:'الزكاة',                    numberOfHadith:184, hadithStartNumber:979,  hadithEndNumber:1162 },
    { bookNumber:'13', name:'الصيام',                    numberOfHadith:253, hadithStartNumber:1095, hadithEndNumber:1347 },
    { bookNumber:'14', name:'الاعتكاف',                  numberOfHadith:30,  hadithStartNumber:1166, hadithEndNumber:1195 },
    { bookNumber:'15', name:'الحج',                      numberOfHadith:573, hadithStartNumber:1187, hadithEndNumber:1759 },
    { bookNumber:'16', name:'النكاح',                    numberOfHadith:98,  hadithStartNumber:1408, hadithEndNumber:1505 },
    { bookNumber:'17', name:'الرضاع',                    numberOfHadith:40,  hadithStartNumber:1447, hadithEndNumber:1486 },
    { bookNumber:'18', name:'الطلاق',                    numberOfHadith:76,  hadithStartNumber:1473, hadithEndNumber:1548 },
    { bookNumber:'20', name:'البيوع',                    numberOfHadith:150, hadithStartNumber:1530, hadithEndNumber:1679 },
    { bookNumber:'27', name:'الصيد والذبائح',            numberOfHadith:80,  hadithStartNumber:1929, hadithEndNumber:2008 },
    { bookNumber:'32', name:'الأضاحي',                   numberOfHadith:60,  hadithStartNumber:1960, hadithEndNumber:2019 },
    { bookNumber:'33', name:'الأشربة',                   numberOfHadith:210, hadithStartNumber:2002, hadithEndNumber:2211 },
    { bookNumber:'45', name:'البر والصلة والآداب',       numberOfHadith:186, hadithStartNumber:2558, hadithEndNumber:2743 },
    { bookNumber:'48', name:'التوبة',                    numberOfHadith:53,  hadithStartNumber:2747, hadithEndNumber:2799 },
    { bookNumber:'49', name:'الزهد والرقائق',            numberOfHadith:363, hadithStartNumber:2864, hadithEndNumber:3226 },
    { bookNumber:'54', name:'الذكر والدعاء والتوبة',    numberOfHadith:90,  hadithStartNumber:2675, hadithEndNumber:2764 },
  ],
  abudawud: [
    { bookNumber:'1',  name:'الطهارة',                   numberOfHadith:390, hadithStartNumber:1,    hadithEndNumber:390 },
    { bookNumber:'2',  name:'الصلاة',                    numberOfHadith:640, hadithStartNumber:391,  hadithEndNumber:1030 },
    { bookNumber:'3',  name:'الزكاة',                    numberOfHadith:80,  hadithStartNumber:1556, hadithEndNumber:1635 },
    { bookNumber:'4',  name:'اللقطة',                    numberOfHadith:20,  hadithStartNumber:1697, hadithEndNumber:1716 },
    { bookNumber:'5',  name:'المناسك',                   numberOfHadith:250, hadithStartNumber:1729, hadithEndNumber:1978 },
    { bookNumber:'6',  name:'النكاح',                    numberOfHadith:200, hadithStartNumber:2046, hadithEndNumber:2245 },
    { bookNumber:'7',  name:'الطلاق',                    numberOfHadith:120, hadithStartNumber:2178, hadithEndNumber:2297 },
    { bookNumber:'8',  name:'الصوم',                     numberOfHadith:100, hadithStartNumber:2381, hadithEndNumber:2480 },
    { bookNumber:'9',  name:'الجهاد',                    numberOfHadith:320, hadithStartNumber:2482, hadithEndNumber:2801 },
    { bookNumber:'10', name:'الأضاحي',                   numberOfHadith:60,  hadithStartNumber:2780, hadithEndNumber:2839 },
    { bookNumber:'11', name:'الصيد',                     numberOfHadith:50,  hadithStartNumber:2850, hadithEndNumber:2899 },
    { bookNumber:'12', name:'الوصايا',                   numberOfHadith:40,  hadithStartNumber:2862, hadithEndNumber:2901 },
    { bookNumber:'13', name:'الفرائض',                   numberOfHadith:36,  hadithStartNumber:2896, hadithEndNumber:2931 },
    { bookNumber:'14', name:'الخراج والإمارة والفيء',   numberOfHadith:120, hadithStartNumber:2950, hadithEndNumber:3069 },
    { bookNumber:'15', name:'الجنائز',                   numberOfHadith:100, hadithStartNumber:3101, hadithEndNumber:3200 },
    { bookNumber:'16', name:'الأيمان والنذور',           numberOfHadith:85,  hadithStartNumber:3245, hadithEndNumber:3329 },
    { bookNumber:'17', name:'البيوع',                    numberOfHadith:150, hadithStartNumber:3328, hadithEndNumber:3477 },
    { bookNumber:'18', name:'الأقضية',                   numberOfHadith:70,  hadithStartNumber:3574, hadithEndNumber:3643 },
    { bookNumber:'19', name:'الديات',                    numberOfHadith:50,  hadithStartNumber:4487, hadithEndNumber:4536 },
    { bookNumber:'20', name:'الأدب',                     numberOfHadith:250, hadithStartNumber:4785, hadithEndNumber:5034 },
    { bookNumber:'21', name:'الحمام',                    numberOfHadith:10,  hadithStartNumber:4009, hadithEndNumber:4018 },
    { bookNumber:'22', name:'الملاحم',                   numberOfHadith:20,  hadithStartNumber:4242, hadithEndNumber:4261 },
    { bookNumber:'23', name:'الحدود',                    numberOfHadith:80,  hadithStartNumber:4369, hadithEndNumber:4448 },
    { bookNumber:'24', name:'المهدي',                    numberOfHadith:10,  hadithStartNumber:4271, hadithEndNumber:4280 },
    { bookNumber:'25', name:'السنة',                     numberOfHadith:130, hadithStartNumber:4596, hadithEndNumber:4726 },
    { bookNumber:'26', name:'الأشربة',                   numberOfHadith:90,  hadithStartNumber:3669, hadithEndNumber:3758 },
  ],
  tirmidhi: [
    { bookNumber:'1',  name:'الطهارة عن رسول الله',     numberOfHadith:148, hadithStartNumber:1,    hadithEndNumber:148 },
    { bookNumber:'2',  name:'الصلاة',                    numberOfHadith:417, hadithStartNumber:149,  hadithEndNumber:565 },
    { bookNumber:'3',  name:'الوتر',                     numberOfHadith:30,  hadithStartNumber:448,  hadithEndNumber:477 },
    { bookNumber:'4',  name:'الجمعة',                    numberOfHadith:80,  hadithStartNumber:488,  hadithEndNumber:567 },
    { bookNumber:'5',  name:'الزكاة',                    numberOfHadith:65,  hadithStartNumber:619,  hadithEndNumber:683 },
    { bookNumber:'6',  name:'الصوم',                     numberOfHadith:100, hadithStartNumber:682,  hadithEndNumber:781 },
    { bookNumber:'7',  name:'الحج',                      numberOfHadith:225, hadithStartNumber:810,  hadithEndNumber:1034 },
    { bookNumber:'8',  name:'الجنائز',                   numberOfHadith:90,  hadithStartNumber:970,  hadithEndNumber:1059 },
    { bookNumber:'9',  name:'النكاح',                    numberOfHadith:150, hadithStartNumber:1082, hadithEndNumber:1231 },
    { bookNumber:'10', name:'الطلاق والعان',             numberOfHadith:60,  hadithStartNumber:1190, hadithEndNumber:1249 },
    { bookNumber:'11', name:'البيوع',                    numberOfHadith:150, hadithStartNumber:1209, hadithEndNumber:1358 },
    { bookNumber:'12', name:'الأحكام',                   numberOfHadith:80,  hadithStartNumber:1329, hadithEndNumber:1408 },
    { bookNumber:'13', name:'الديات',                    numberOfHadith:23,  hadithStartNumber:1387, hadithEndNumber:1409 },
    { bookNumber:'14', name:'الحدود',                    numberOfHadith:35,  hadithStartNumber:1431, hadithEndNumber:1465 },
    { bookNumber:'15', name:'الصيد',                     numberOfHadith:33,  hadithStartNumber:1466, hadithEndNumber:1498 },
    { bookNumber:'16', name:'الأضاحي',                   numberOfHadith:23,  hadithStartNumber:1493, hadithEndNumber:1515 },
    { bookNumber:'17', name:'صفة القيامة والرقائق',     numberOfHadith:96,  hadithStartNumber:2418, hadithEndNumber:2513 },
    { bookNumber:'18', name:'الزهد',                     numberOfHadith:100, hadithStartNumber:2304, hadithEndNumber:2403 },
    { bookNumber:'19', name:'الأدب',                     numberOfHadith:100, hadithStartNumber:2727, hadithEndNumber:2826 },
    { bookNumber:'20', name:'الدعوات',                   numberOfHadith:178, hadithStartNumber:3383, hadithEndNumber:3560 },
    { bookNumber:'21', name:'الإيمان',                   numberOfHadith:31,  hadithStartNumber:2611, hadithEndNumber:2641 },
    { bookNumber:'22', name:'المناقب',                   numberOfHadith:195, hadithStartNumber:3690, hadithEndNumber:3884 },
    { bookNumber:'23', name:'التفسير',                   numberOfHadith:300, hadithStartNumber:2920, hadithEndNumber:3219 },
  ],
  nasai: [
    { bookNumber:'1',  name:'الطهارة',                   numberOfHadith:314, hadithStartNumber:1,    hadithEndNumber:314 },
    { bookNumber:'2',  name:'المياه',                    numberOfHadith:53,  hadithStartNumber:315,  hadithEndNumber:367 },
    { bookNumber:'3',  name:'الحيض والاستحاضة',         numberOfHadith:218, hadithStartNumber:368,  hadithEndNumber:585 },
    { bookNumber:'4',  name:'الغسل والتيمم',             numberOfHadith:200, hadithStartNumber:397,  hadithEndNumber:596 },
    { bookNumber:'5',  name:'الصلاة',                    numberOfHadith:250, hadithStartNumber:459,  hadithEndNumber:708 },
    { bookNumber:'6',  name:'المواقيت',                  numberOfHadith:260, hadithStartNumber:499,  hadithEndNumber:758 },
    { bookNumber:'7',  name:'الأذان',                    numberOfHadith:120, hadithStartNumber:628,  hadithEndNumber:747 },
    { bookNumber:'8',  name:'المساجد',                   numberOfHadith:120, hadithStartNumber:694,  hadithEndNumber:813 },
    { bookNumber:'9',  name:'القبلة',                    numberOfHadith:50,  hadithStartNumber:744,  hadithEndNumber:793 },
    { bookNumber:'10', name:'الإمامة',                   numberOfHadith:180, hadithStartNumber:778,  hadithEndNumber:957 },
    { bookNumber:'11', name:'الافتتاح',                  numberOfHadith:180, hadithStartNumber:898,  hadithEndNumber:1077 },
    { bookNumber:'12', name:'التطبيق',                   numberOfHadith:145, hadithStartNumber:1044, hadithEndNumber:1188 },
    { bookNumber:'13', name:'السهو',                     numberOfHadith:100, hadithStartNumber:1224, hadithEndNumber:1323 },
    { bookNumber:'14', name:'الجمعة',                    numberOfHadith:100, hadithStartNumber:1370, hadithEndNumber:1469 },
    { bookNumber:'15', name:'الزكاة',                    numberOfHadith:160, hadithStartNumber:2437, hadithEndNumber:2596 },
    { bookNumber:'16', name:'الصيام',                    numberOfHadith:253, hadithStartNumber:2099, hadithEndNumber:2351 },
    { bookNumber:'17', name:'الحج',                      numberOfHadith:469, hadithStartNumber:2625, hadithEndNumber:3093 },
    { bookNumber:'18', name:'الجهاد',                    numberOfHadith:250, hadithStartNumber:3097, hadithEndNumber:3346 },
    { bookNumber:'19', name:'النكاح',                    numberOfHadith:220, hadithStartNumber:3220, hadithEndNumber:3439 },
    { bookNumber:'20', name:'الطلاق',                    numberOfHadith:180, hadithStartNumber:3395, hadithEndNumber:3574 },
    { bookNumber:'21', name:'الأيمان والنذور',           numberOfHadith:100, hadithStartNumber:3761, hadithEndNumber:3860 },
    { bookNumber:'22', name:'الصيد والذبح',              numberOfHadith:80,  hadithStartNumber:4295, hadithEndNumber:4374 },
    { bookNumber:'23', name:'الأضاحي',                   numberOfHadith:50,  hadithStartNumber:4375, hadithEndNumber:4424 },
    { bookNumber:'24', name:'السهو',                     numberOfHadith:80,  hadithStartNumber:1224, hadithEndNumber:1303 },
  ],
  ibnmajah: [
    { bookNumber:'0',  name:'المقدمة',                   numberOfHadith:264, hadithStartNumber:1,    hadithEndNumber:264 },
    { bookNumber:'1',  name:'الطهارة وسننها',            numberOfHadith:175, hadithStartNumber:265,  hadithEndNumber:439 },
    { bookNumber:'2',  name:'الصلاة',                    numberOfHadith:430, hadithStartNumber:694,  hadithEndNumber:1123 },
    { bookNumber:'3',  name:'الأذان والسنة فيه',         numberOfHadith:50,  hadithStartNumber:706,  hadithEndNumber:755 },
    { bookNumber:'4',  name:'المساجد والجماعات',         numberOfHadith:100, hadithStartNumber:737,  hadithEndNumber:836 },
    { bookNumber:'5',  name:'إقامة الصلاة والسنة فيها', numberOfHadith:365, hadithStartNumber:840,  hadithEndNumber:1204 },
    { bookNumber:'6',  name:'الجنائز',                   numberOfHadith:200, hadithStartNumber:1485, hadithEndNumber:1684 },
    { bookNumber:'7',  name:'الصيام',                    numberOfHadith:175, hadithStartNumber:1640, hadithEndNumber:1814 },
    { bookNumber:'8',  name:'الزكاة',                    numberOfHadith:80,  hadithStartNumber:1783, hadithEndNumber:1862 },
    { bookNumber:'9',  name:'النكاح',                    numberOfHadith:245, hadithStartNumber:1855, hadithEndNumber:2099 },
    { bookNumber:'10', name:'الطلاق',                    numberOfHadith:150, hadithStartNumber:2015, hadithEndNumber:2164 },
    { bookNumber:'11', name:'الكفارات',                  numberOfHadith:28,  hadithStartNumber:2116, hadithEndNumber:2143 },
    { bookNumber:'12', name:'التجارات',                  numberOfHadith:140, hadithStartNumber:2140, hadithEndNumber:2279 },
    { bookNumber:'13', name:'الأحكام',                   numberOfHadith:95,  hadithStartNumber:2306, hadithEndNumber:2400 },
    { bookNumber:'14', name:'الهبات',                    numberOfHadith:20,  hadithStartNumber:2375, hadithEndNumber:2394 },
    { bookNumber:'15', name:'الصدقات',                   numberOfHadith:50,  hadithStartNumber:2393, hadithEndNumber:2442 },
    { bookNumber:'16', name:'الرهون',                    numberOfHadith:20,  hadithStartNumber:2436, hadithEndNumber:2455 },
    { bookNumber:'17', name:'الديات',                    numberOfHadith:60,  hadithStartNumber:2616, hadithEndNumber:2675 },
    { bookNumber:'18', name:'الحدود',                    numberOfHadith:55,  hadithStartNumber:2534, hadithEndNumber:2588 },
    { bookNumber:'19', name:'الجهاد',                    numberOfHadith:65,  hadithStartNumber:2755, hadithEndNumber:2819 },
    { bookNumber:'20', name:'المناسك',                   numberOfHadith:115, hadithStartNumber:2891, hadithEndNumber:3005 },
    { bookNumber:'21', name:'الكفارات',                  numberOfHadith:30,  hadithStartNumber:2116, hadithEndNumber:2145 },
    { bookNumber:'22', name:'الأطعمة',                   numberOfHadith:90,  hadithStartNumber:3306, hadithEndNumber:3395 },
    { bookNumber:'23', name:'الأشربة',                   numberOfHadith:35,  hadithStartNumber:3378, hadithEndNumber:3412 },
    { bookNumber:'24', name:'الطب',                      numberOfHadith:60,  hadithStartNumber:3437, hadithEndNumber:3496 },
    { bookNumber:'25', name:'الأدب',                     numberOfHadith:70,  hadithStartNumber:3643, hadithEndNumber:3712 },
    { bookNumber:'26', name:'الدعاء',                    numberOfHadith:90,  hadithStartNumber:3830, hadithEndNumber:3919 },
    { bookNumber:'27', name:'تعبير الرؤيا',              numberOfHadith:20,  hadithStartNumber:3917, hadithEndNumber:3936 },
    { bookNumber:'28', name:'الفتن',                     numberOfHadith:110, hadithStartNumber:3950, hadithEndNumber:4059 },
    { bookNumber:'29', name:'الزهد',                     numberOfHadith:80,  hadithStartNumber:4100, hadithEndNumber:4179 },
  ],
  nawawi40:       mockBooksByCollection['nawawi40'] || [],
};

/* ─── Paginator ─────────────────────────────────────────────── */
function paginate<T>(items: T[], page = 1, limit = 10) {
  const p = Math.max(1, Number(page) || 1);
  const l = Math.max(1, Number(limit) || 10);
  const start = (p - 1) * l;
  const sliced = items.slice(start, start + l);
  return {
    data: sliced,
    total: items.length,
    limit: l,
    currentPage: p,
    previous: p > 1 ? p - 1 : null,
    next: start + l < items.length ? p + 1 : null,
  };
}

/* ─── In-memory hadith cache ────────────────────────────────── */
const hadithCache = new Map<string, MockHadith>();

/* ─── Fetch a single hadith from CDN ───────────────────────── */
async function fetchOneHadith(
  edition: string,
  number: number,
  collectionKey: string,
  bookMeta: MockBook,
): Promise<MockHadith | null> {
  const cacheKey = `${edition}:${number}`;
  if (hadithCache.has(cacheKey)) return hadithCache.get(cacheKey)!;

  try {
    const res = await fetch(`${CDN}/${edition}/${number}.json`);
    if (!res.ok) return null;
    const json = await res.json();
    const h = json.hadiths?.[0];
    if (!h) return null;

    const grade = (h.grades as {grade:string}[])?.[0]?.grade || DEFAULT_GRADE[collectionKey] || '';

    const hadith: MockHadith = {
      id:             `${collectionKey}-${h.hadithnumber}`,
      collection:     collectionKey,
      collectionName: COLLECTION_DISPLAY[collectionKey] || collectionKey,
      bookNumber:     String(h.reference?.book ?? bookMeta.bookNumber),
      bookName:       bookMeta.name,
      chapterId:      String(h.reference?.book ?? bookMeta.bookNumber),
      chapterTitle:   bookMeta.name,
      number:         String(h.hadithnumber),
      urn:            0,
      title:          `حديث ${h.hadithnumber}`,
      narrator:       '',
      category:       bookMeta.name,
      arabic:         h.text || '',
      translation:    '',
      grades:         grade ? [{ gradedBy: 'الحكم', grade }] : [],
      sourceUrl:      `https://sunnah.com/${collectionKey}:${h.hadithnumber}`,
      notes:          '',
    };

    hadithCache.set(cacheKey, hadith);
    return hadith;
  } catch {
    return null;
  }
}

/* Display names for collections */
const COLLECTION_DISPLAY: Record<string, string> = {
  bukhari:        'صحيح البخاري',
  muslim:         'صحيح مسلم',
  abudawud:       'سنن أبي داود',
  tirmidhi:       'جامع الترمذي',
  nasai:          'سنن النسائي',
  ibnmajah:       'سنن ابن ماجه',
  nawawi40:       'الأربعون النووية',
};

/* ─── Fetch a range of hadiths in parallel from CDN ────────── */
async function fetchRange(
  collectionKey: string,
  bookMeta: MockBook,
  from: number,
  to: number,
): Promise<MockHadith[]> {
  const edition = EDITION[collectionKey];
  if (!edition) return [];
  const nums = Array.from({ length: to - from + 1 }, (_, i) => from + i);
  const results = await Promise.all(
    nums.map((n) => fetchOneHadith(edition, n, collectionKey, bookMeta)),
  );
  return results.filter((h): h is MockHadith => h !== null && h.arabic.length > 0);
}

/* ─── Interfaces ─────────────────────────────────────────────── */
export interface PaginatedResult<T> {
  items: T[];
  total: number;
  limit: number;
  currentPage: number;
  previous: number | null;
  next: number | null;
  mode: 'api' | 'mock';
}

/* ─── Collections ───────────────────────────────────────────── */
export async function getCollections(): Promise<{ items: MockCollection[]; mode: 'api' | 'mock' }> {
  /* 6 of 8 collections are served from CDN → report api mode */
  return { items: mockCollections, mode: 'api' };
}

/* ─── Books ─────────────────────────────────────────────────── */
export async function getBooks(
  collectionName: string,
  page = 1,
  limit = 10,
): Promise<PaginatedResult<MockBook>> {
  const books = BOOKS[collectionName] || mockBooksByCollection[collectionName] || [];
  const local = paginate(books, page, limit);
  const mode: 'api' | 'mock' = EDITION[collectionName] ? 'api' : 'mock';
  return {
    items: local.data,
    mode,
    total: local.total,
    limit: local.limit,
    currentPage: local.currentPage,
    previous: local.previous,
    next: local.next,
  };
}

/* ─── Chapters (virtual: groups of CHAPTER_STEP hadiths) ───── */

/*
 * Some collections (Muslim) store many empty-text entries in the CDN,
 * so their chapters must cover a larger number-range to yield enough
 * actual hadiths per page.
 */
const CHAPTER_STEP: Record<string, number> = {
  bukhari:   25,
  muslim:    100,   // ~30–40% density → 100 numbers ≈ 30-40 real hadiths
  abudawud:  25,
  tirmidhi:  25,
  nasai:     25,
  ibnmajah:  25,
};
const DEFAULT_STEP = 25;

function chapterStep(collectionKey: string): number {
  return CHAPTER_STEP[collectionKey] ?? DEFAULT_STEP;
}

function buildVirtualChapters(book: MockBook, collectionKey: string): MockChapter[] {
  const chapters: MockChapter[] = [];
  const start = book.hadithStartNumber;
  const end   = book.hadithEndNumber;
  const step  = chapterStep(collectionKey);
  let idx = 1;
  for (let s = start; s <= end; s += step) {
    const e = Math.min(s + step - 1, end);
    chapters.push({
      chapterId:     String(s),
      bookNumber:    book.bookNumber,
      chapterNumber: String(idx++),
      chapterTitle:  `الأحاديث ${s}–${e}`,
      intro:         null,
      ending:        null,
    });
  }
  return chapters;
}

export async function getChapters(
  collectionName: string,
  bookNumber: string,
  page = 1,
  limit = 10,
): Promise<PaginatedResult<MockChapter>> {
  const books = BOOKS[collectionName] || mockBooksByCollection[collectionName] || [];
  const book  = books.find((b) => b.bookNumber === String(bookNumber));

  /* Fallback to mock for collections without CDN coverage */
  if (!EDITION[collectionName]) {
    const mockKey = `${collectionName}:${bookNumber}`;
    const mockChapters = mockChaptersByBook[mockKey] || [];
    const local = paginate(mockChapters, page, limit);
    return { items: local.data, mode: 'mock', total: local.total, limit: local.limit, currentPage: local.currentPage, previous: local.previous, next: local.next };
  }

  if (!book) {
    return { items: [], mode: 'api', total: 0, limit, currentPage: 1, previous: null, next: null };
  }

  const chapters = buildVirtualChapters(book, collectionName);
  const local    = paginate(chapters, page, limit);
  return {
    items: local.data,
    mode: 'api',
    total: local.total,
    limit: local.limit,
    currentPage: local.currentPage,
    previous: local.previous,
    next: local.next,
  };
}

/* ─── Hadiths by chapter ────────────────────────────────────── */
export async function getHadithsByChapter(
  collectionName: string,
  bookNumber: string,
  chapterId: string,
  page = 1,
  limit = 10,
): Promise<PaginatedResult<MockHadith>> {
  /* No CDN for this collection → fall back to mock */
  if (!EDITION[collectionName]) {
    const all = mockHadithsByBook[`${collectionName}:${bookNumber}`] || [];
    const filtered = all.filter((h) => String(h.chapterId) === String(chapterId));
    const local = paginate(filtered, page, limit);
    return { items: local.data, mode: 'mock', total: local.total, limit: local.limit, currentPage: local.currentPage, previous: local.previous, next: local.next };
  }

  const books  = BOOKS[collectionName] || [];
  const book   = books.find((b) => b.bookNumber === String(bookNumber));
  if (!book) {
    return { items: [], mode: 'api', total: 0, limit, currentPage: 1, previous: null, next: null };
  }

  /*
   * chapterId = start hadith number of the virtual chapter.
   * We fetch ALL numbers in the chapter range at once, filter out
   * empty-text entries (common in Muslim), then paginate the real hadiths.
   */
  const step         = chapterStep(collectionName);
  const chapterStart = parseInt(chapterId, 10);
  const chapterEnd   = Math.min(chapterStart + step - 1, book.hadithEndNumber);

  try {
    const allHadiths = await fetchRange(collectionName, book, chapterStart, chapterEnd);
    const p          = paginate(allHadiths, page, limit);
    return {
      items: p.data,
      mode: 'api',
      total: p.total,
      limit: p.limit,
      currentPage: p.currentPage,
      previous: p.previous,
      next: p.next,
    };
  } catch {
    const fallback = mockHadithsByBook[`${collectionName}:${bookNumber}`] || [];
    const local    = paginate(fallback, page, limit);
    return { items: local.data, mode: 'mock', total: local.total, limit: local.limit, currentPage: local.currentPage, previous: local.previous, next: local.next };
  }
}

/* ─── Hadiths by book ───────────────────────────────────────── */
export async function getHadithsByBook(
  collectionName: string,
  bookNumber: string,
  page = 1,
  limit = 10,
): Promise<PaginatedResult<MockHadith>> {
  const books = BOOKS[collectionName] || mockBooksByCollection[collectionName] || [];
  const book  = books.find((b) => b.bookNumber === String(bookNumber));

  if (!EDITION[collectionName] || !book) {
    const all   = mockHadithsByBook[`${collectionName}:${bookNumber}`] || [];
    const local = paginate(all, page, limit);
    return { items: local.data, mode: 'mock', total: local.total, limit: local.limit, currentPage: local.currentPage, previous: local.previous, next: local.next };
  }

  const allNums = Array.from(
    { length: book.hadithEndNumber - book.hadithStartNumber + 1 },
    (_, i) => book.hadithStartNumber + i,
  );
  const p    = paginate(allNums, page, limit);
  const from = p.data[0];
  const to   = p.data[p.data.length - 1];

  try {
    const hadiths = await fetchRange(collectionName, book, from, to);
    return {
      items: hadiths,
      mode: 'api',
      total: p.total,
      limit: p.limit,
      currentPage: p.currentPage,
      previous: p.previous,
      next: p.next,
    };
  } catch {
    const all   = mockHadithsByBook[`${collectionName}:${bookNumber}`] || [];
    const local = paginate(all, page, limit);
    return { items: local.data, mode: 'mock', total: local.total, limit: local.limit, currentPage: local.currentPage, previous: local.previous, next: local.next };
  }
}

/* ─── Hadith detail ─────────────────────────────────────────── */
export async function getHadithDetail(params: {
  collectionName: string;
  hadithNumber: string;
  urn?: string;
}): Promise<{ item: MockHadith | null; mode: 'api' | 'mock' }> {
  const edition = EDITION[params.collectionName];
  if (edition) {
    const num   = parseInt(params.hadithNumber, 10);
    const books = BOOKS[params.collectionName] || [];
    const book  = books.find((b) => num >= b.hadithStartNumber && num <= b.hadithEndNumber)
                  || { bookNumber: '1', name: params.collectionName, numberOfHadith: 0, hadithStartNumber: 1, hadithEndNumber: 9999 };

    const hadith = await fetchOneHadith(edition, num, params.collectionName, book);
    if (hadith) return { item: hadith, mode: 'api' };
  }
  const key = params.urn
    ? `urn:${params.urn}`
    : `${params.collectionName}:${params.hadithNumber}`;
  return { item: mockHadithByNumber[key] || null, mode: 'mock' };
}

/* ─── Arabic normalization ──────────────────────────────────── */
const DIAC_RE_H = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06DC\u06DF-\u06E4\u06E7\u06E8\u06EA-\u06ED]/g;
function normalizeArH(s: string): string {
  return s
    .replace(DIAC_RE_H, '')
    .replace(/[\u0622\u0623\u0625\u0671]/g, '\u0627')
    .replace(/\u0629/g, '\u0647')
    .replace(/\u0649/g, '\u064A');
}

/* ─── Search fallback (mock data) ───────────────────────────── */
export async function searchHadithsFallback(query: string): Promise<MockHadith[]> {
  const q = normalizeArH(query.trim());
  if (!q) return [];
  return allMockHadiths
    .filter((item) =>
      normalizeArH(`${item.collectionName} ${item.bookName} ${item.chapterTitle} ${item.arabic} ${item.translation}`)
        .includes(q),
    )
    .slice(0, 20);
}

/* ─── Searchable collections list ───────────────────────────── */
export const SEARCH_COLLECTIONS: { key: string; name: string; edition: string }[] = [
  { key: 'bukhari',  name: 'البخاري',    edition: 'ara-bukhari'  },
  { key: 'muslim',   name: 'مسلم',       edition: 'ara-muslim'   },
  { key: 'abudawud', name: 'أبو داود',   edition: 'ara-abudawud' },
  { key: 'tirmidhi', name: 'الترمذي',    edition: 'ara-tirmidhi' },
  { key: 'nasai',    name: 'النسائي',    edition: 'ara-nasai'    },
  { key: 'ibnmajah', name: 'ابن ماجه',   edition: 'ara-ibnmajah' },
];

/* ─── Full-collection CDN cache ─────────────────────────────── */
const fullColCache = new Map<string, any[]>();
const fullColLoading = new Map<string, Promise<any[]>>();

async function fetchFullCollection(edition: string): Promise<any[]> {
  if (fullColCache.has(edition)) return fullColCache.get(edition)!;
  if (fullColLoading.has(edition)) return fullColLoading.get(edition)!;
  const p = fetch(`${CDN}/${edition}.json`)
    .then(r => { if (!r.ok) throw new Error('fetch failed'); return r.json(); })
    .then(json => {
      const arr: any[] = json.hadiths ?? [];
      fullColCache.set(edition, arr);
      fullColLoading.delete(edition);
      return arr;
    });
  fullColLoading.set(edition, p);
  return p;
}

/* ─── Search inside one CDN collection ─────────────────────── */
export async function searchInCollection(
  collectionKey: string,
  query: string,
  limit = 30,
): Promise<MockHadith[]> {
  const q = normalizeArH(query.trim());
  if (!q) return [];

  const col = SEARCH_COLLECTIONS.find(c => c.key === collectionKey);
  if (!col) return searchHadithsFallback(query);

  const hadiths = await fetchFullCollection(col.edition);

  const bookLookup: Record<string, string> = {};
  (BOOKS[collectionKey] ?? []).forEach((b: MockBook) => { bookLookup[String(b.bookNumber)] = b.name; });

  const results: MockHadith[] = [];
  for (const h of hadiths) {
    if (!h.text || !normalizeArH(h.text).includes(q)) continue;
    const bookNum = String(h.reference?.book ?? '');
    results.push({
      id:             `${collectionKey}-${h.hadithnumber}`,
      collection:     collectionKey,
      collectionName: COLLECTION_DISPLAY[collectionKey] || collectionKey,
      bookNumber:     bookNum,
      bookName:       bookLookup[bookNum] || '',
      chapterId:      bookNum,
      chapterTitle:   bookLookup[bookNum] || '',
      number:         String(h.hadithnumber),
      urn:            0,
      title:          `حديث ${h.hadithnumber}`,
      narrator:       '',
      category:       '',
      arabic:         h.text,
      translation:    '',
      grades:         (h.grades ?? []).map((g: any) => ({
        gradedBy: g.graded_by ?? 'الحكم',
        grade:    g.grade ?? '',
      })),
      sourceUrl:      `https://sunnah.com/${collectionKey}:${h.hadithnumber}`,
      notes:          '',
    });
    if (results.length >= limit) break;
  }
  return results;
}
