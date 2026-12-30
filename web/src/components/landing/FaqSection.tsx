import { DozChevronDown } from "@/components/icons/DozNotIcons";

export interface FaqItem {
  question: string;
  answer: string;
}

export const LANDING_FAQS: FaqItem[] = [
  {
    question: "Sağlık verilerim (kilo, doz, yan etki) sunucularınıza gidiyor mu?",
    answer:
      "Hayır. Web sitemizdeki maliyet hesaplayıcı tamamen tarayıcınızda çalışır; girdiğiniz kilo, ilaç veya fiyat bilgisi sunucularımıza gönderilmez. iOS (iPhone) uygulaması yakında kapalı betada; tüm kayıtlarınız yalnızca telefonunuzda ve kendi iCloud hesabınızda saklanır.",
  },
  {
    question: "Mounjaro için neden '4 flakon' vurgusu yapıyorsunuz?",
    answer:
      "ABD ve bazı ülkelerdeki KwikPen formunun aksine, Türkiye'de Mounjaro kutusu içinde enjektör bulunmayan 4 tek kullanımlık flakon halinde satılır. DozNot kutu sayacını, hatırlatmalarını ve maliyet hesabını doğrudan bu yerel formata göre düzenler.",
  },
  {
    question: "Ozempic, Wegovy veya Mounjaro SGK tarafından karşılanıyor mu?",
    answer:
      "Güncel Türkiye referanslarına göre bu ürünlerde SGK geri ödemesi 0 TL'dir. Tüm hesaplamalar eczaneden yapılan nakit/kart ödemesi üzerinden yapılır ve kendi ödediğiniz tutarı hesaplayıcıda düzenleyebilirsiniz.",
  },
  {
    question: "DozNot bana doz değişikliği veya tedavi önerisi verir mi?",
    answer:
      "Kesinlikle hayır. DozNot bir tıbbi cihaz değildir; tanı, tedavi veya doz önerisi sunmaz. Yalnızca kişisel süreç kaydı tutmanızı ve doktor randevusuna düzenli bir özet raporla hazırlanmanızı sağlar.",
  },
  {
    question: "Şu an erken erişime katıldığımda benden ücret alınacak mı?",
    answer:
      "Hayır. Bekleme listesi tamamen ücretsizdir ve kart bilgisi istenmez. Yalnızca e-posta adresiniz yeterlidir; telefon ve ilaç tercihi tek dokunuşlu opsiyonel alanlardır.",
  },
  {
    question: "Uygulamada hesap açmak veya şifre oluşturmak zorunda mıyım?",
    answer:
      "Hayır. Uygulamayı hesap ve şifre açmadan hemen kullanmaya başlarsınız; abonelik Apple ID veya Google hesabınızla yönetilir, sağlık verileriniz yalnızca telefonunuzda ve kendi iCloud / Google Drive alanınızda tutulur. İsterseniz sadece fiyat güncellemeleri ve yenilik duyuruları için isteğe bağlı e-posta bırakabilirsiniz.",
  },
  {
    question: "Android sürümü olacak mı?",
    answer:
      "İlk sürüm iOS (iPhone + kişisel iCloud) olarak kapalı betaya açılıyor. Erken erişim listesinde Android talebiniz yeterli seviyeye ulaştığında aynı gizlilik modeliyle (kişisel Google Drive yedekleme + Google Play) Android sürümünü sıraya alacağız.",
  },
];

export function FaqSection() {
  return (
    <section
      id="sss"
      className="mx-auto max-w-[920px] px-4 sm:px-6 py-16 sm:py-24 scroll-mt-20"
    >
      <div className="mb-10 space-y-2.5">
        <h2 className="font-display text-[32px] sm:text-[40px] leading-[1.1] tracking-[-0.02em] text-ink">
          Sıkça sorulan sorular
        </h2>
        <p className="text-[15.5px] text-muted">
          Gizlilik, Türkiye kutu yapısı, yasal sınır ve erken erişim hakkında net
          yanıtlar.
        </p>
      </div>

      <div className="divide-y divide-ink/12 hairline-t hairline-b">
        {LANDING_FAQS.map((item) => (
          <details key={item.question} className="group py-5">
            <summary className="flex items-center justify-between gap-4 cursor-pointer text-left text-[16px] sm:text-[17px] font-semibold text-ink hover:text-accent transition-colors">
              <span>{item.question}</span>
              <DozChevronDown
                className="h-5 w-5 shrink-0 text-muted transition-transform duration-200 group-open:rotate-180"
                strokeWidth={1.8}
                aria-hidden="true"
              />
            </summary>
            <p className="pt-3 pr-8 text-[15px] leading-relaxed text-muted">
              {item.answer}
            </p>
          </details>
        ))}
      </div>
    </section>
  );
}
