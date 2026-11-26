import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Campus Clinic · Layanan Janji Temu Klinik Mahasiswa",
  description:
    "Aplikasi pemesanan konsultasi dokter Klinik Kampus untuk mahasiswa.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#3B468E",
};

const paletteInitScript = `
(function() {
  try {
    var p = localStorage.getItem('campus_clinic_palette');
    if (p === 'teal') {
      document.documentElement.setAttribute('data-palette', 'teal');
    }
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={plusJakarta.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: paletteInitScript }} />
      </head>
      <body className="min-h-[100dvh]">
        <div className="w-full min-h-[100dvh] bg-[var(--color-bg-app)] min-[431px]:max-w-[412px] min-[431px]:mx-auto min-[431px]:shadow-[0_12px_48px_rgba(15,23,42,0.12)] min-[431px]:border-x min-[431px]:border-black/[0.06] flex flex-col relative">
          {children}
        </div>
      </body>
    </html>
  );
}
