const S = {
  brand: ['فلل المعذر', 'Al Muather Villas'], sub: ['مي رزدنيس', 'May Residence'],
  pick: ['اختر فيلتك من السماء', 'Choose your villa from the sky'],
  pickHint: ['مرّر على أي فيلا لتشوف رقمها وحالتها، واضغط لتدخلها.', 'Hover any villa for its number and status. Click to step inside.'],
  pickTouch: ['اسحب الصورة والمس أي فيلا.', 'Drag the view and tap any villa.'],
  nav_villas: ['الفلل', 'Villas'], nav_features: ['المميزات', 'Features'], nav_loc: ['الموقع', 'Location'], nav_contact: ['تواصل', 'Contact'],
  fav: ['المفضلة', 'Favourites'], cmp: ['المقارنة', 'Compare'], lang: ['English', 'العربية'],
  night: ['مشهد الليل', 'Night view'], day: ['مشهد الغروب', 'Sunset view'], zin: ['تقريب', 'Zoom in'], zout: ['إبعاد', 'Zoom out'],
  type: ['النوع', 'Type'], status: ['الحالة', 'Status'], all: ['الكل', 'All'],
  One: ['فيلا الزاوية', 'Type One, corner'], Two: ['الفيلا المتكررة', 'Type Two'],
  available: ['متاحة', 'Available'], reserved: ['محجوزة', 'Reserved'], sold: ['مباعة', 'Sold'],
  villa: ['فيلا', 'Villa'], villasN: ['فيلا', 'villas'], price: ['السعر', 'Price'], sar: ['ر.س', 'SAR'],
  noprice: ['السعر عند الطلب', 'Price on request'], demoP: ['سعر تجريبي', 'Demo price'],
  prevBar: ['معاينة: الأسعار والحالات غير حقيقية', 'Preview: prices and statuses are placeholders'],
  demoBar: ['نسخة تجريبية: الأسعار والحالات غير حقيقية، والحجوزات تُحفظ على هذا الجهاز فقط.', 'Preview build: prices and statuses are placeholders, and bookings stay on this device.'],
  open: ['ادخل الفيلا', 'Step inside'], close: ['إغلاق', 'Close'], back: ['رجوع للصورة الجوية', 'Back to the aerial'],
  about: ['بيوتٌ تتنفّس', 'Homes that breathe'],
  aboutT: ['في المعذر، صمّمنا بيوتاً تتنفّس: أفنية خاصة تستقبلك قبل الباب، وممرات يغمرها ضوء السماء، وحدائق منخفضة تمنح القبو حياةً ودفئاً. كل مساحة رُسمت حول خصوصية العائلة، وحول فخامةٍ هادئة لا تحتاج أن تعلن عن نفسها.', 'In Al Muather we designed homes that breathe: private courtyards that welcome you before the door, skylit passages and sunken gardens that bring daylight below ground. Every space is shaped around family privacy, and a quiet luxury that never needs to announce itself.'],
  s_villas: ['فيلا', 'Villas'], s_types: ['نموذجان', 'Villa types'], s_beds: ['غرف نوم', 'Bedrooms'], s_levels: ['مستويات', 'Living levels'],
  features: ['مميزات المشروع', 'What sets it apart'],
  locate: ['الموقع', 'Location'],
  locateT: ['في حي المعذر الشمالي بالرياض، حيٌّ راسخ وهادئ قريب من أهم المحاور والوجهات الطبية والتعليمية والتجارية في العاصمة.', "Set in Al Muather Al Shamali, an established, quiet neighbourhood close to the capital's key roads and its medical, academic and retail landmarks."],
  soon: ['تُضاف أسماء المساجد القريبة بعد اعتمادها.', 'Nearby mosques will be listed once confirmed.'],
  allV: ['كل الفلل', 'All villas'], none: ['ما فيه فلل تطابق اختيارك.', 'No villas match these filters.'], reset: ['امسح الفلترة', 'Clear filters'],
  levels: ['4 مستويات', '4 levels'], beds: ['5 غرف نوم', '5 bedrooms'], parking: ['موقف خاص', 'Private parking'], roof: ['سطح خاص', 'Private roof'],
  d_One: ['واجهتان، وممرٌ بإضاءة سماوية، وخمس غرف نوم بين الدور الأول والملحق، وقبوٌ للضيافة بصالتي طعام وتراسات منخفضة.', 'Two frontages, a skylit corridor, five bedrooms across the first floor and annex, and a hospitality level with two dining halls and sunken terraces.'],
  d_Two: ['فيلا متقنة بمجلسٍ مستقل وتراسات منخفضة في القبو، وأربع غرف نوم في الدور الأول، وملحقٍ بغرفة نوم وسطحٍ يفتح البيت على السماء.', 'A refined villa with a separate majlis and sunken terraces below, four bedrooms on the first floor, and an annex suite with a roof open to the sky.'],
  plans: ['المخططات والمساحات', 'Plans and areas'], space: ['الفراغ', 'Space'], area: ['المساحة', 'Area'], m2: ['م²', 'm²'],
  floorIn: ['صافي الداخلي', 'Net indoor'], floorOut: ['صافي التراسات والسطح', 'Net terraces and roof'],
  netAll: ['مجموع المساحات الصافية', 'Total net area'], land: ['مساحة الأرض', 'Land area'], built: ['مسطح البناء', 'Built-up area'],
  netNote: ['المساحات صافية داخل الجدران وتقريبية.', 'Net internal areas, approximate.'],
  gallery: ['من داخل الفيلا', 'Inside the villa'], illus: ['الصور توضيحية.', 'Images are illustrative.'],
  book: ['احجز الآن', 'Book now'], wa: ['واتساب', 'WhatsApp'], pdf: ['تنزيل المخطط PDF', 'Download plan PDF'], print: ['طباعة', 'Print'],
  preparing: ['نجهّز الملف…', 'Preparing the file…'], addFav: ['أضف للمفضلة', 'Add to favourites'], rmFav: ['احذف من المفضلة', 'Remove from favourites'],
  addCmp: ['أضف للمقارنة', 'Add to compare'], rmCmp: ['احذف من المقارنة', 'Remove from compare'], cmpMax: ['تقدر تقارن 3 فلل كحد أقصى.', 'You can compare up to 3 villas.'],
  cmpEmpty: ['أضف فيلتين أو ثلاث من زر المقارنة، وتشوف الفروق هنا.', 'Add two or three villas with the compare button to see how they differ.'],
  favEmpty: ['ما أضفت فلل للمفضلة بعد. اضغط القلب على أي فيلا.', 'No favourites yet. Tap the heart on any villa.'], cmpFav: ['قارن المفضلة', 'Compare favourites'],
  elev: ['مصعد داخلي', 'Internal lift'], yes: ['نعم', 'Yes'], dash: ['غير مذكور', 'Not stated'], bedrooms: ['غرف النوم', 'Bedrooms'],
  bookT: ['حجز فيلا', 'Reserve villa'], bookP: ['نحجز لك الفيلا 24 ساعة، ويتواصل معك فريق المبيعات للتأكيد. ما فيه دفع الآن.', 'We hold the villa for 24 hours while the sales team calls you to confirm. No payment now.'],
  name: ['الاسم', 'Name'], phone: ['رقم الجوال', 'Mobile number'], note: ['ملاحظة (اختياري)', 'Note (optional)'], send: ['احجز 24 ساعة', 'Hold for 24 hours'],
  eName: ['اكتب اسمك.', 'Enter your name.'], ePhone: ['اكتب رقم جوال سعودي يبدأ بـ 05.', 'Enter a Saudi mobile number starting with 05.'],
  taken: ['سبقك أحد على هذه الفيلا قبل لحظات. اختر فيلا ثانية.', 'Someone reserved this villa moments ago. Please choose another.'],
  limit: ['عندك حجز قائم بهذا الرقم. تواصل معنا لتغييره.', 'This number already holds a villa. Contact us to change it.'],
  err: ['ما تم الحفظ. تأكد من الاتصال وحاول مرة ثانية.', 'Not saved. Check your connection and try again.'],
  okT: ['الفيلا محجوزة لك', 'The villa is held for you'], okP: ['حتى', 'Until'], okW: ['أكمل على واتساب', 'Continue on WhatsApp'],
  heldU: ['محجوزة حتى', 'Held until'], ask: ['اسأل عن فيلا مشابهة', 'Ask about a similar villa'],
  contact: ['زرنا في المعذر', 'Visit us in Al Muather'], contactT: ['لحجز موعد معاينة أو طلب التفاصيل والأسعار، يسعد فريق المبيعات بخدمتك.', 'To arrange a viewing or ask about details and prices, our sales team is glad to help.'],
  addr: ['شارع عامر بن أمية، حي المعذر الشمالي، الرياض', 'Amer Bin Umayyah Street, Al Muather Al Shamali, Riyadh'],
  num: ['الصورة توضيحية، والترقيم وفق المخطط العام المعتمد.', 'Illustrative image. Numbering follows the approved master plan.'],
  staff: ['دخول الموظفين', 'Staff sign in'], pass: ['كلمة المرور', 'Password'], enter: ['دخول', 'Sign in'], bad: ['كلمة المرور غير صحيحة.', 'Wrong password.'],
  staffOn: ['وضع الموظف', 'Staff mode'], manage: ['إدارة الفلل والحجوزات', 'Manage villas and bookings'], out: ['خروج', 'Sign out'],
  tabV: ['الفلل', 'Villas'], tabB: ['الحجوزات', 'Bookings'], saved: ['انحفظ وظهر للعملاء', 'Saved and live for clients'], noB: ['ما فيه حجوزات.', 'No bookings yet.'],
  confirm: ['تأكيد الحجز', 'Confirm'], cancel: ['إلغاء وإتاحة الفيلا', 'Cancel and release'], pending: ['بانتظار التأكيد', 'Pending'], confirmed: ['مؤكد', 'Confirmed'], cancelled: ['ملغي', 'Cancelled'],
  badPrice: ['السعر لازم يكون بين 100,000 و100,000,000.', 'Price must be between 100,000 and 100,000,000.'],
  loadErr: ['تعذّر تحديث الحالات. حدّث الصفحة أو تواصل معنا.', 'Could not load live availability. Refresh, or contact us.'],
};
export let lang = 'ar';
try { lang = localStorage.getItem('muather-lang') || 'ar'; } catch {}
export const L = o => o[lang];
export const t = k => S[k][lang === 'ar' ? 0 : 1];
export function setLang(l) {
  lang = l; try { localStorage.setItem('muather-lang', l); } catch {}
  document.documentElement.lang = l; document.documentElement.dir = l === 'ar' ? 'rtl' : 'ltr';
  document.title = `${t('brand')} | ${t('sub')}`;
}
export const FEATURES = [
  { ar: ['الخصوصية', 'أفنية دخول خاصة، ومجالس ضيافة مستقلة تطل على حدائقها.'], en: ['Privacy', 'Private entry courtyards, and separate majlis rooms facing their own gardens.'], img: 'page22_c17d1a' },
  { ar: ['الضوء', 'ممر بسقف زجاجي، وحدائق منخفضة تُدخل النهار إلى القبو.'], en: ['Light', 'A glass-roofed corridor, and sunken gardens that bring daylight to the lower ground.'], img: 'page03_172ce7' },
  { ar: ['المعيشة', 'مطبخ داخلي وآخر تحضيري، وصالات عائلية موزعة على الأدوار.'], en: ['Living', 'A main kitchen and a prep kitchen, with family lounges across the levels.'], img: 'page15_d01e7a' },
  { ar: ['الراحة', 'غرف نوم رئيسية بحمامات خاصة، في الدور الأول وفي الملحق.'], en: ['Rest', 'Master bedrooms with private baths, on the first floor and in the annex.'], img: 'page13_5dab92' },
  { ar: ['الحركة', 'مصعد داخلي يربط الأدوار في الفيلا المتكررة.'], en: ['Access', 'An internal lift connects the levels in Type Two.'], img: 'page17_050a9e' },
  { ar: ['السماء', 'ملحق علوي يفتح على سطح خاص للأمسيات.'], en: ['Sky', 'An upper annex opening onto a private roof for the evenings.'], img: 'page05_6e59f3' },
];
export const PLACES = [
  { ar: 'طرق', en: 'Roads', items: [['طريق الأمير تركي الأول', 'Prince Turki Al Awal Road'], ['شارع التخصصي', 'Takhassusi Street'], ['طريق الملك فهد', 'King Fahd Road'], ['طريق التحلية', 'Tahlia Street'], ['شارع أم الحمام', 'Umm Al Hamam Street']] },
  { ar: 'تعليم وصحة', en: 'Education and health', items: [['مستشفى الملك فيصل التخصصي', 'King Faisal Specialist Hospital'], ['جامعة الفيصل', 'Alfaisal University']] },
  { ar: 'مساجد', en: 'Mosques', items: [] },
  { ar: 'معالم', en: 'Landmarks', items: [['بانوراما مول', 'Panorama Mall'], ['مكتبة الملك فهد الوطنية', 'King Fahd National Library']] },
];
export const GALLERY = {
  One: ['page09_c6ed97', 'page03_172ce7', 'page15_d01e7a', 'page13_5dab92', 'page22_c17d1a'],
  Two: ['page17_050a9e', 'page19_ce02c2', 'page18_eddfd6', 'page03_857db5', 'page14_b8d49b'],
};
export const FACADE = { One: 'page08_671c47', Two: 'page02_45cdf9' };
