import type { Metadata } from "next";
import { Fraunces, Inter } from "next/font/google";
import { headers } from "next/headers";
import { AccessibilityReader } from "@/components/accessibility-reader";
import { UiPreferencesProvider } from "@/components/ui-preferences";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin", "latin-ext"],
});

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin", "latin-ext"],
});

export async function generateMetadata(): Promise<Metadata> {
  const requestHeaders = await headers();
  const host =
    requestHeaders.get("x-forwarded-host") ?? requestHeaders.get("host");
  const protocol =
    requestHeaders.get("x-forwarded-proto") ??
    (host?.startsWith("localhost") ? "http" : "https");
  const ogImage = host ? `${protocol}://${host}/og.png` : undefined;

  return {
    title: {
      default: "Kampüs Gönüllülük",
      template: "%s · Kampüs Gönüllülük",
    },
    description:
      "Üniversite öğrencilerini sosyal etki yaratan gönüllülük fırsatlarıyla buluşturan kampüs platformu.",
    openGraph: {
      type: "website",
      locale: "tr_TR",
      title: "Kampüs Gönüllülük",
      description:
        "Kampüste bir iz bırak. İlgi alanına uygun gönüllülük fırsatlarını keşfet.",
      images: ogImage ? [{ url: ogImage, width: 1536, height: 1024 }] : [],
    },
    twitter: {
      card: "summary_large_image",
      title: "Kampüs Gönüllülük",
      description:
        "Kampüste bir iz bırak. İlgi alanına uygun gönüllülük fırsatlarını keşfet.",
      images: ogImage ? [ogImage] : [],
    },
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{document.documentElement.dataset.theme='dark';localStorage.setItem('kampus-theme','dark');var l=localStorage.getItem('kampus-locale');document.documentElement.lang=l==='en'?'en':'tr'}catch(e){document.documentElement.dataset.theme='dark'}})();`,
          }}
        />
      </head>
      <body className={`${inter.variable} ${fraunces.variable}`}>
        <a className="skip-link" href="#main-content">
          Ana içeriğe geç
        </a>
        <UiPreferencesProvider>
          {children}
          <AccessibilityReader />
        </UiPreferencesProvider>
      </body>
    </html>
  );
}
