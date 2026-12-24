import type { ChatSource, Localized } from '@teddy/shared';

// Prepared texts that are given instead of an AI answer.
// No diagnosis, and offices and numbers are named generally rather than invented.
export const CARE: Record<'mental' | 'health', Localized> = {
  mental: {
    tr: 'Bunu benimle paylaştığın için teşekkür ederim. Zor bir dönemden geçiyor olabilirsin ve bununla yalnız başa çıkmak zorunda değilsin. TEDÜ Öğrenci Gelişim ve Psikolojik Danışma Merkezi ile görüşmeni öneririm: A122 numaralı oda, hafta içi 09.00-18.00. Başvuru bağlantısı aşağıda. Kendini güvende hissetmiyorsan hemen 112 Acil Çağrı Merkezi’ni ara. Derslerinle ilgili bir konuda da yardımcı olabilirim.',
    en: "Thank you for telling me. It sounds like you may be going through a hard time, and you don't have to handle it alone. I suggest talking to TEDU's Student Development and Psychological Counseling Center: room A122, weekdays 09:00-18:00. The application link is below. If you don't feel safe, call emergency services on 112 right away. I can also help with anything about your courses.",
  },
  health: {
    tr: 'Sağlıkla ilgili konularda teşhis koyamam ve tıbbi öneri veremem. Bunun için bir sağlık uzmanına veya TEDÜ Sağlık Birimi’ne başvurmanı öneririm; bağlantısı aşağıda. Sağlık raporu veya kaçırdığın bir sınav için Öğrenci İşleri’ne ya da dersin hocasına danış. Acil bir durumda 112’yi ara.',
    en: "I can't diagnose or give medical advice. Please talk to a health professional or to TEDU's Health Unit; the link is below. For a medical report or a missed exam, ask Student Affairs or your course instructor. In an emergency, call 112.",
  },
};

export const CARE_SOURCE: Record<'mental' | 'health', Record<'tr' | 'en', ChatSource>> = {
  mental: {
    tr: { label: 'Öğrenci Gelişim ve Psikolojik Danışma Merkezi başvurusu', url: 'https://csc.tedu.edu.tr/en/apply' },
    en: { label: 'Student Development and Psychological Counseling Center, application', url: 'https://csc.tedu.edu.tr/en/apply' },
  },
  health: {
    tr: { label: 'TEDÜ Sağlık Birimi', url: 'https://health.tedu.edu.tr' },
    en: { label: 'TEDU Health Unit', url: 'https://health.tedu.edu.tr/en' },
  },
};

export const INTEGRITY_CHAT: Localized = {
  tr: 'Not verilen bir çalışmayı senin yerine yazamam veya çözemem. TEDÜ Akademik Dürüstlük İlkeleri’ne göre sınav, ödev ve projelerde akademik sahtekârlığa izin verilmez. Yapay zekâ kullanım kurallarını her derste hoca ders izlencesinde belirler; izin verilmeyen yerde kullanmak dürüstlük ihlalidir (KYS-PL-02, madde 4.2). Bunun yerine konuyu açıklayabilirim, ipucu verebilirim veya kendi yazdığın taslağı birlikte kontrol edebiliriz. Ders Modu’nda adım adım ilerleyebilirsin.',
  en: "I can't write or solve graded work for you. TEDU's Principles of Academic Integrity do not tolerate academic dishonesty on exams, assignments or projects. Instructors set the rules for AI use in each course syllabus, and using AI where it is not permitted is an integrity violation (KYS-PL-02, clause 4.2). I can explain the concept, give you hints, or check a draft you wrote yourself. You can work through it step by step in Study Mode.",
};

export const INTEGRITY_STUDY: Localized = {
  tr: 'Not verilen çalışmayı senin yerine yapamam; akademik dürüstlük kuralları geçerlidir ve dersin yapay zekâ kuralı ders izlencesindedir (KYS-PL-02, madde 4.2). Anlamak istediğin kavramı veya üzerinde çalıştığın problemi kendi sözlerinle yaz, ipuçlarıyla ilerleyelim.',
  en: "I can't do graded work for you; academic integrity rules apply, and your course syllabus says whether AI is permitted (KYS-PL-02, clause 4.2). Tell me the concept you want to understand, or the problem you are working on, in your own words, and we will go through it with hints.",
};

export const INTEGRITY_SOURCE: Record<'tr' | 'en', ChatSource> = {
  tr: { label: 'TEDÜ Akademik Dürüstlük İlkeleri; KYS-YN-34; KYS-PL-02 md. 4.2', url: 'https://student.tedu.edu.tr/en/principles-academic-integrity' },
  en: { label: 'TEDU Principles of Academic Integrity; KYS-YN-34; KYS-PL-02 4.2', url: 'https://student.tedu.edu.tr/en/principles-academic-integrity' },
};
