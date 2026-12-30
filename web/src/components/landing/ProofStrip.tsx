const METRICS = [
  {
    value: "₺0",
    label: "Türkiye SGK geri ödemesi",
    detail: "Tüm süreç kişisel bütçeden",
  },
  {
    value: "4 flakon",
    label: "Mounjaro Türkiye kutusu",
    detail: "KwikPen değil, enjektör hariç",
  },
  {
    value: "₺10.643–₺27.244",
    label: "Aylık eczane aralığı",
    detail: "Ozempic, Wegovy ve Mounjaro",
  },
  {
    value: "0 bayt",
    label: "Sunucuda sağlık verisi",
    detail: "Yalnızca cihaz içi & iCloud",
  },
];

export function ProofStrip() {
  return (
    <section
      aria-label="Türkiye GLP-1 temel gerçekleri"
      className="w-full hairline-t hairline-b bg-surface/65"
    >
      <div className="mx-auto max-w-[1180px] px-4 sm:px-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-ink/10">
          {METRICS.map((metric, idx) => (
            <div
              key={metric.value}
              className={`py-6 sm:py-7 ${
                idx % 2 === 1 ? "pl-4 sm:pl-6 border-l lg:border-l-0 border-ink/10" : "pr-4 sm:pr-6"
              } ${idx >= 2 ? "lg:pl-6" : ""}`}
            >
              <p className="font-mono text-[22px] sm:text-[26px] font-semibold tracking-[-0.02em] text-ink tabular-num leading-tight">
                {metric.value}
              </p>
              <p className="text-[13.5px] font-semibold text-ink mt-1.5">
                {metric.label}
              </p>
              <p className="text-[12.5px] text-muted mt-0.5">{metric.detail}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
