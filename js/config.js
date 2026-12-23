// إعدادات المنصة. Platform settings.
export const CONFIG = {
  // الحالات محفوظة في status.json داخل مستودع الموقع، والموظف يعدّلها بمفتاح تعديل.
  // Statuses live in status.json in the site's own repository. Nothing private goes in that file.
  github: { owner: 'mayresidence108', repo: 'muather-villas', path: 'status.json', branch: 'main' },
  // بصمة SHA-256 لكلمة مرور الموظفين (نفس كلمة مرور منصة مي رزدنيس للشقق). Same password as the apartments platform.
  staffHash: '0cfd2b045431a0ddf39aca248b9556f39c42bc49d8c1f15bace7ba0285d7b23a',

  whatsapp: '966579200069',
  phone: '0579200069',

  // فيديو Higgsfield للمشهد الجوي. Buildings always come from the still image.
  // تُختار النسخة حسب حجم الشاشة. Picked by real screen pixels.
  aerialVideo: { small: 'assets/video/aerial-720.mp4', medium: 'assets/video/aerial-1080.mp4', large: 'assets/video/aerial-4k.mp4' },
  diveVideo: { One: '', Two: '' },

  // المساحات الرسمية (م²). Shown only once filled in.
  official: { One: { land: null, built: null }, Two: { land: null, built: null } },
};
