import {
  DozLiraReceipt,
  DozPrivacyShield,
  DozSiteTarget,
} from "@/components/icons/DozNotIcons";

const PILLARS = [
  {
    title: "Türkiye flakon ve eczane uyumu",
    summary:
      "Yabancı uygulamalardaki Zepbound, KwikPen veya pound (lbs) karmaşasıyla uğraşmayın. Türkiye'de Mounjaro kutusu 4 tek kullanımlık flakon olarak satılır ve içinden enjektör çıkmaz.",
    points: [
      "4 flakonluk kutu sayacı ve steril hazırlık hatırlatması",
      "Karın, uyluk ve üst kol sol/sağ enjeksiyon bölgesi rotasyonu",
      "Kilogram, mililitre ve Türkçe yan etki/su/protein özeti",
    ],
    icon: DozSiteTarget,
  },
  {
    title: "TL maliyet ve kaybedilen %1 kilo analizi",
    summary:
      "Aylık ₺10.643 ile ₺27.244 arasında nakit ödeme yaptığınız bir süreçte sadece kutu fiyatını görmek yetmez. Gerçek birim maliyetinizi tek ekranda takip edin.",
    points: [
      "Doz başı TL ve aylık/yıllık eczane bütçesi görünümü",
      "1 kg başı ve kaybedilen her %1 vücut ağırlığı başı maliyet",
      "Özel ödediğiniz eczane fiyatını anlık düzenleme imkanı",
    ],
    icon: DozLiraReceipt,
  },
  {
    title: "Cihaz içi / iCloud KVKK gizliliği",
    summary:
      "Kilo, doz geçmişi ve yan etkiler özel nitelikli kişisel veridir. DozNot'ta bu kayıtlar geliştirici sunucularına veya üçüncü parti analitik araçlarına hiçbir zaman gönderilmez.",
    points: [
      "iOS (iPhone) uygulaması yakında kapalı betada — veriler kendi iCloud alanınızda",
      "Kayıt dışı reklam profillemesi ve kalori sayacı şişkinliği yok",
      "Tek tıkla cihazda üretilen 1 sayfalık doktor randevusu PDF raporu",
    ],
    icon: DozPrivacyShield,
  },
];

export function ValuePillars() {
  return (
    <section className="mx-auto max-w-[1180px] px-4 sm:px-6 py-16 sm:py-24">
      <div className="max-w-[660px] mb-12 space-y-3">
        <h2 className="font-display text-[32px] sm:text-[42px] leading-[1.08] tracking-[-0.02em] text-ink">
          Diyet listesi ve kalori sayacı yok. Yalnızca ihtiyacınız olan üç kayıt.
        </h2>
        <p className="text-[16px] leading-relaxed text-muted">
          Hekim randevusuna giderken dağılmış telefon notlarını toplamak yerine,
          Türkiye şartlarına göre sadeleştirilmiş bir takip defteri.
        </p>
      </div>

      <div className="divide-y divide-ink/12 hairline-t hairline-b">
        {PILLARS.map((pillar, index) => {
          const Icon = pillar.icon;
          return (
            <div
              key={pillar.title}
              className="py-9 sm:py-11 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-start"
            >
              <div className="lg:col-span-5 flex items-start gap-4">
                <div className="h-11 w-11 rounded-xl bg-accent-soft text-accent inline-flex items-center justify-center shrink-0">
                  <Icon className="h-6 w-6" strokeWidth={1.65} aria-hidden="true" />
                </div>
                <div className="space-y-1">
                  <span className="font-mono text-[12px] font-medium text-muted tabular-num">
                    Başlık 0{index + 1}
                  </span>
                  <h3 className="font-display text-[25px] sm:text-[28px] leading-[1.15] tracking-[-0.015em] text-ink">
                    {pillar.title}
                  </h3>
                </div>
              </div>

              <div className="lg:col-span-7 space-y-4">
                <p className="text-[15.5px] leading-relaxed text-muted max-w-[640px]">
                  {pillar.summary}
                </p>
                <ul className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                  {pillar.points.map((point) => (
                    <li
                      key={point}
                      className="rounded-xl bg-surface p-3.5 hairline-border text-[13px] leading-snug text-ink font-medium"
                    >
                      {point}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
