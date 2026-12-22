// إعدادات المنصة. Platform settings.
export const CONFIG = {
  // اتركها فاضية = وضع تجريبي على هذا الجهاز فقط. Empty = demo mode, data stays in this browser.
  supabaseUrl: '',
  supabaseKey: '',            // publishable / anon key only, never the service key
  staffEmail: '',             // the staff account created in Supabase Auth

  demoPassword: '',   // demo mode only, ignored once Supabase is connected
  // true = رابط معاينة عام: تنبيه ظاهر، وبدون دخول الموظفين. Public preview build.
  preview: true,
  whatsapp: '966579200069',
  phone: '0579200069',
  holdHours: 24,

  // فيديو Higgsfield للمشهد الجوي. Buildings always come from the still image.
  // تُختار النسخة حسب حجم الشاشة. Picked by real screen pixels.
  aerialVideo: { small: 'assets/video/aerial-720.mp4', medium: 'assets/video/aerial-1080.mp4', large: 'assets/video/aerial-4k.mp4' },
  diveVideo: { One: '', Two: '' },

  // المساحات الرسمية (م²). Shown only once filled in.
  official: { One: { land: null, built: null }, Two: { land: null, built: null } },

  // أسعار تجريبية. Demo prices, used only in demo mode.
  demoPrice: { One: 6900000, Two: 5400000 },
};
