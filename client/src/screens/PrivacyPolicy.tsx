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
    version: 'Sürüm 1.1',
    intro:
      'TEDDY, TED Üniversitesi öğrencileri için hazırlanmış bir ders projesi demosudur. Bu politika, TEDDY’nin hangi verileri neden kullandığını ve senin hangi seçimlere sahip olduğunu anlatır.',
    sections: [
      {
        title: 'Hangi verileri kullanıyoruz',
        items: [
          'Sohbet mesajların: yalnızca cevap üretmek için. Sohbet geçmişi açıksa 30 gün saklanır, sonra otomatik silinir.',
          'Onay kaydın: rastgele bir kullanıcı kimliği, seçimin, tarih ve politika sürümü.',
          'Kullanım kayıtları: mesaj metni olmadan, takma adla (geri çevrilemeyen bir kimlikle), tarih ve ders bilgisi. 90 gün sonra silinir.',
          'Moodle verilerin: yalnızca okunur. Sunucu bunları kısa süre bellekte tutar; diske yalnızca duyurular için ürettiği önem seviyesini ve tek cümlelik gerekçesini yazar.',
          'Canlı modda ilgili ders içeriği ve duyurular yapay zekâ sağlayıcısına gönderilir. Duyurulardaki imza blokları, e-posta adresleri ve telefon numaraları gönderilmeden önce silinir.',
        ],
      },
      {
        title: 'Yapay zekâya ne gider',
        items: [
          'Sohbette ve Ders Modu’nda sorun, yapay zekâ modeline gönderilmeden önce adın, öğrenci numaran, e-posta adresin ve telefon numaran silinir.',
          'Bu silme otomatik bir filtredir ve her biçimi yakalayamayabilir. Gerekmedikçe kişisel bilgi yazma.',
        ],
      },
      {
        title: 'Hassas mesajlar',
        items: [
          'Sağlık ve ruh sağlığıyla ilgili mesajlar yapay zekâya hiç gönderilmez; hazır bir destek cevabı alır.',
          'Aile veya maddi durumla ilgili mesajlar kişisel bilgiler silinerek yapay zekâ tarafından cevaplanır.',
          'Bu mesajların metni veritabanına veya kayıtlara yazılmaz.',
          'Tespit anahtar kelimelerle yapılır; her mesajı yakalayamayabilir, bazen de bir ders sorusunu hassas sayabilir.',
          'Zor bir dönemden geçiyorsan TEDDY teşhis koymaz. TEDÜ Öğrenci Gelişim ve Psikolojik Danışma Merkezi’ne (A122, hafta içi 09.00-18.00, başvuru: csc.tedu.edu.tr/en/apply) ve acil durumda 112’ye yönlendirir.',
        ],
      },
      {
        title: 'Kullanım kuralları',
        items: [
          'TEDDY’yi konuları anlamak, ipucu almak ve kendi taslaklarını kontrol etmek için kullan.',
          'Önemli bilgileri dersin hocasından veya resmî TEDÜ kaynaklarından doğrula; dersinin yapay zekâ kurallarına uy.',
          'Not verilen çalışmaları TEDDY’ye yazdırma; başkalarının kişisel verilerini yazma.',
          'Tıbbi, psikolojik veya hukuki konularda TEDDY’ye güvenme.',
        ],
      },
      {
        title: 'Yapay zekâ etiketi',
        items: [
          'Yapay zekânın yazdığı her cevapta “Yapay zekâ üretti” yazısı ve cevabı veren modelin adı görünür.',
          'Hazır cevaplar (demo modu, selamlaşma, destek, akademik dürüstlük ve kesinti mesajları) “Hazır cevap, yapay zekâ üretmedi” olarak işaretlenir.',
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
          'Bu prototipte diğer talepleri proje ekibi (Grup 1) yanıtlar.',
          'Herhangi bir gerçek kullanımdan önce TED Üniversitesi’nin veri sorumlusu rolü ve işlemenin hukuki dayanağı teyit edilmelidir.',
        ],
      },
    ],
  },
  en: {
    version: 'Version 1.1',
    intro:
      'TEDDY is a course project demo for TED University students. This policy explains which data TEDDY uses, why, and which choices you have.',
    sections: [
      {
        title: 'Data we use',
        items: [
          'Your chat messages: only to answer you. With chat history on, they are kept for 30 days and then deleted automatically.',
          'Your consent record: a random user id, your choice, the date and the policy version.',
          'Usage logs: no message text, a pseudonym (an id that cannot be traced back), the date and the course. Deleted after 90 days.',
          'Your Moodle data: read only. The server holds it in memory for a short time and writes to disk only the importance level and one-sentence reason it produces for announcements.',
          'In live mode, relevant course content and announcements are sent to the AI provider. Signature blocks, e-mail addresses and phone numbers are removed from announcements first.',
        ],
      },
      {
        title: 'What reaches the AI',
        items: [
          'In chat and Study Mode, your name, student number, email address and phone number are removed before your question is sent to the AI model.',
          'This is an automatic filter and may miss some formats. Avoid typing personal details unless needed.',
        ],
      },
      {
        title: 'Sensitive messages',
        items: [
          'Health and mental-health messages are never sent to the AI. They get a prepared support reply.',
          'Family and money messages are de-identified and answered by the AI.',
          'The text of these messages is never written to the database or logs.',
          'Detection uses keywords: it can miss a message, and it can treat a course question as sensitive.',
          'If you are going through a hard time, TEDDY does not diagnose. It points you to TEDU’s Student Development and Psychological Counseling Center (room A122, weekdays 09:00-18:00, apply at csc.tedu.edu.tr/en/apply) and, in an emergency, to 112.',
        ],
      },
      {
        title: 'Usage guidelines',
        items: [
          'Use TEDDY to understand topics, get hints and check your own drafts.',
          'Check important information with your instructor or official TEDU sources, and follow your course’s AI rules.',
          'Do not ask TEDDY to write graded work, and do not type other people’s personal data.',
          'Do not rely on TEDDY for medical, psychological or legal advice.',
        ],
      },
      {
        title: 'AI label',
        items: [
          'Every answer written by an AI model says “AI-generated” with the name of the model that answered.',
          'Prepared answers (demo mode, small talk, support, academic integrity and outage messages) are marked “Prepared answer, not AI-generated”.',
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
          'For this prototype, the project team (Group 1) answers other requests.',
          'Before any real use, TED University’s role as data controller and the legal basis for processing must be confirmed.',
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
