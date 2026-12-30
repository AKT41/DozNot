import Image from "next/image";
import Link from "next/link";
import { DozPrivacyShield } from "@/components/icons/DozNotIcons";
import { SAMD_DISCLAIMER_TEXT } from "./LegalDisclaimerBar";

export function Footer() {
  return (
    <footer className="bg-dark-canvas text-[#F7F5F0] mt-auto">
      <div className="mx-auto max-w-[1180px] px-4 sm:px-6 pt-14 pb-28 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-white/12">
          <div className="md:col-span-5 space-y-4">
            <Link
              href="/"
              aria-label="DozNot ana sayfa"
              className="inline-flex items-center hover:opacity-90 transition-opacity"
            >
              <Image
                src="/brand/logo-white.png"
                alt="DozNot"
                width={908}
                height={200}
                className="h-[34px] w-auto"
              />
            </Link>
            <p className="text-[15px] leading-relaxed text-[#F7F5F0]/75 max-w-[380px]">
              Yemek gürültüsü sussun, sürecin kaydı sende kalsın. Türkiye
              eczanelerindeki kutu ve TL maliyet gerçeğine göre tasarlanmış,
              cihaz içi gizlilik odaklı GLP-1 günlüğü.
            </p>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/12 text-[12px] font-medium text-[#D5E6DF]">
              <DozPrivacyShield className="h-4 w-4 shrink-0" strokeWidth={1.7} />
              <span>Verileriniz telefonunuzda kalır · KVKK öncelikli</span>
            </div>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h2 className="text-[13px] font-semibold text-[#F7F5F0]/90">
              Ürün
            </h2>
            <ul className="space-y-2.5 text-[14px] text-[#F7F5F0]/70">
              <li>
                <Link href="/" className="hover:text-[#F7F5F0] transition-colors">
                  Ana Sayfa
                </Link>
              </li>
              <li>
                <Link
                  href="/hesaplayici"
                  className="hover:text-[#F7F5F0] transition-colors"
                >
                  TL Maliyet Hesaplayıcı
                </Link>
              </li>
              <li>
                <Link
                  href="/#fiyat"
                  className="hover:text-[#F7F5F0] transition-colors"
                >
                  Kurucu Fiyatları
                </Link>
              </li>
              <li>
                <Link
                  href="/#sss"
                  className="hover:text-[#F7F5F0] transition-colors"
                >
                  Sıkça Sorulan Sorular
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4 space-y-3">
            <h2 className="text-[13px] font-semibold text-[#F7F5F0]/90">
              Rehber ve Şeffaflık
            </h2>
            <ul className="space-y-2.5 text-[14px] text-[#F7F5F0]/70">
              <li>
                <Link
                  href="/rehber"
                  className="hover:text-[#F7F5F0] transition-colors"
                >
                  GLP-1 Türkiye Rehberleri
                </Link>
              </li>
              <li>
                <Link
                  href="/rehber/mounjaro-turkiye-2026-fiyatlari-ve-4-flakon-kullanimi"
                  className="hover:text-[#F7F5F0] transition-colors"
                >
                  Mounjaro 4 Flakon Rehberi
                </Link>
              </li>
              <li>
                <Link
                  href="/rehber/ozempic-wegovy-mounjaro-karsilastirma-sgk-maliyet"
                  className="hover:text-[#F7F5F0] transition-colors"
                >
                  Ozempic, Wegovy ve Mounjaro Karşılaştırması
                </Link>
              </li>
              <li>
                <Link
                  href="/gizlilik"
                  className="hover:text-[#F7F5F0] transition-colors"
                >
                  Gizlilik ve Sıfır Sunucu Taahhüdü
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 space-y-4">
          <p className="text-[13px] leading-relaxed text-[#F7F5F0]/80 bg-white/[0.04] border border-white/10 rounded-xl px-4 py-3">
            <strong className="font-semibold text-[#F2C97D]">
              Tıbbi cihaz sınırı (SaMD):{" "}
            </strong>
            {SAMD_DISCLAIMER_TEXT}
          </p>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[12px] text-[#F7F5F0]/55">
            <span>© {new Date().getFullYear()} DozNot. Tüm hakları saklıdır.</span>
            <span>
              Sağlık veriniz sunucularımızda tutulmaz.
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
