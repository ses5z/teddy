import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import type { Language } from '@teddy/shared';
import { useSettings } from '../context/SettingsContext';

interface PolicySection {
  id?: string;
  title: string;
  items: string[];
}

// Draft text written for the demo. Replace it with the team's approved policy before real use.
const POLICY: Record<Language, { version: string; intro: string; sections: PolicySection[] }> = {
  tr: {
    version: 'Sürüm 1.0',
    intro:
      'TEDDY, TED Üniversitesi öğrencileri için hazırlanmış bir ders projesi demosudur. Bu politika, TEDDY’nin hangi verileri neden kullandığını ve senin hangi seçimlere sahip olduğunu anlatır.',
    sections: [
      {
        title: 'Hangi verileri kullanıyoruz',
        items: [
          'Sohbet mesajların: yalnızca cevap üretmek için. Sohbet geçmişi açıksa 30 gün saklanır, sonra otomatik silinir.',
          'Onay kaydın: rastgele bir kullanıcı kimliği, seçimin, tarih ve politika sürümü.',
          'Kullanım kayıtları: mesaj metni olmadan, takma adla (geri çevrilemeyen bir kimlikle), tarih ve ders bilgisi. 90 gün sonra silinir.',
          'Moodle verilerin: yalnızca okunur, sunucuda tutulmaz ve kimseyle paylaşılmaz.',
        ],
      },
      {
        title: 'Yapay zekâya ne gider',
        items: [
          'Sorun, yapay zekâ modeline gönderilmeden önce adın, öğrenci numaran, e-posta adresin ve telefon numaran silinir.',
          'Bu silme otomatik bir filtredir ve her biçimi yakalayamayabilir. Gerekmedikçe kişisel bilgi yazma.',
        ],
      },
      {
        title: 'Hassas mesajlar',
        items: [
          'Sağlık, ruh sağlığı, aile veya maddi durumla ilgili mesajlar cevaplanır ama hiçbir zaman veritabanına veya kayıtlara yazılmaz.',
          'Zor bir dönemden geçiyorsan TEDDY teşhis koymaz. TEDÜ Psikolojik Danışmanlık Merkezi’ne ve acil durumda 112’ye yönlendirir.',
        ],
      },
      {
        title: 'Kim ne görür',
        items: [
          'Eğitmenler ve yöneticiler soru metinlerini asla görmez. Yalnızca derslere göre anonim toplam soru sayılarını görebilirler.',
          '“Bu cevabı bildir” ile gönderilen bildirimler kullanıcı kimliği olmadan ve kişisel bilgiler silinerek saklanır.',
        ],
      },
      {
        title: 'Etik ilkeler',
        items: [
          'TEDDY not verilen ödevleri senin yerine yazmaz. İpucu verir ve konuyu açıklar.',
          'Başka bir kişinin kişisel bilgilerini içeren sorularda yalnızca genel cevap verir.',
          'Siyaset veya flört gibi konu dışı sorulara kısa ve tarafsız cevap verip derse yönlendirir.',
        ],
      },
      {
        title: 'Seçimlerin',
        items: [
          'Sohbet geçmişini, kişiselleştirilmiş önerileri ve anonim geri bildirimi Ayarlar > Gizlilik bölümünden açıp kapatabilirsin.',
          'Kişiselleştirilmiş öneriler varsayılan olarak kapalıdır.',
          '“Verilerimi indir” ile saklanan tüm verilerini JSON dosyası olarak alabilir, “Tüm verilerimi sil” ile hepsini silebilirsin.',
        ],
      },
      {
        id: 'rights',
        title: 'KVKK ve GDPR kapsamındaki hakların',
        items: [
          'Verilerinin işlenip işlenmediğini öğrenme, bilgi isteme, düzeltme, silme ve itiraz etme hakların vardır (6698 sayılı KVKK md. 11; GDPR md. 15-21).',
          'Erişim ve silme hakkını uygulamadaki “Verilerimi indir” ve “Tüm verilerimi sil” düğmeleriyle hemen kullanabilirsin.',
          'Diğer talepler için veri sorumlusu TED Üniversitesi’dir. Veri koruma sorumlusunun iletişim bilgileri üniversitenin KVKK aydınlatma metninde yer alır.',
        ],
      },
    ],
  },
  en: {
    version: 'Version 1.0',
    intro:
      'TEDDY is a course project demo for TED University students. This policy explains which data TEDDY uses, why, and which choices you have.',
    sections: [
      {
        title: 'Data we use',
        items: [
          'Your chat messages: only to answer you. With chat history on, they are kept for 30 days and then deleted automatically.',
          'Your consent record: a random user id, your choice, the date and the policy version.',
          'Usage logs: no message text, a pseudonym (an id that cannot be traced back), the date and the course. Deleted after 90 days.',
          'Your Moodle data: read only, not stored on the server and not shared with anyone.',
        ],
      },
      {
        title: 'What reaches the AI',
        items: [
          'Before your question is sent to the AI model, your name, student number, email address and phone number are removed.',
          'This is an automatic filter and may miss some formats. Avoid typing personal details unless needed.',
        ],
      },
      {
        title: 'Sensitive messages',
        items: [
          'Messages about health, mental health, family or money are answered but never written to the database or logs.',
          'If you are going through a hard time, TEDDY does not diagnose. It points you to TEDU’s Psychological Counseling Center and, in an emergency, to 112.',
        ],
      },
      {
        title: 'Who sees what',
        items: [
          'Instructors and administrators never see question text. They can only see anonymous question totals per course.',
          'Reports sent with “Report this answer” are stored without a user id and with personal details removed.',
        ],
      },
      {
        title: 'Ethics',
        items: [
          'TEDDY does not write graded work for you. It gives hints and explains the concept.',
          'If a question contains another person’s personal data, it answers only in general.',
          'Off-topic questions such as politics or dating get a short, neutral reply and a nudge back to studying.',
        ],
      },
      {
        title: 'Your choices',
        items: [
          'Turn chat history, personalized suggestions and anonymous feedback on or off in Settings > Privacy.',
          'Personalized suggestions are off by default.',
          'Use “Download my data” to get all your stored data as a JSON file, and “Delete all my data” to delete it.',
        ],
      },
      {
        id: 'rights',
        title: 'Your rights under KVKK and GDPR',
        items: [
          'You have the right to know whether your data is processed, to request information, and to have it corrected or deleted, and to object (KVKK Law No. 6698, Art. 11; GDPR Art. 15-21).',
          'You can use the rights of access and erasure right away with the “Download my data” and “Delete all my data” buttons.',
          'For other requests, the data controller is TED University. The data protection officer’s contact details are in the university’s KVKK privacy notice.',
        ],
      },
    ],
  },
};

export function PrivacyPolicy() {
  const { t, settings } = useSettings();
  const { hash } = useLocation();
  const policy = POLICY[settings.language];

  useEffect(() => {
    if (hash === '#rights') document.getElementById('rights')?.scrollIntoView?.();
  }, [hash]);

  return (
    <article className="flex flex-col gap-4">
      <header>
        <h1 className="text-3xl font-bold">{t('privacy.policyTitle')}</h1>
        <p className="text-muted">{policy.version}</p>
      </header>
      <p>{policy.intro}</p>
      {policy.sections.map((section) => (
        <section key={section.title} id={section.id} className="border-t border-border pt-3">
          <h2 className="mb-2 text-xl font-bold">{section.title}</h2>
          <ul className="list-disc pl-5">
            {section.items.map((item) => (
              <li key={item} className="mb-1">
                {item}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </article>
  );
}
