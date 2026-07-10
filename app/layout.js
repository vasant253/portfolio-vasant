import "./globals.css";

export const metadata = {
  title: "Vasant Gawade — AI Video Editor & Visual Storyteller",
  description:
    "Vasant Gawade — Creative video editor and AI visual storyteller building cinematic commercials with Higgsfield, ElevenLabs and the Adobe suite. Based in Pune, India.",
  openGraph: {
    title: "Vasant Gawade — AI Video Editor & Visual Storyteller",
    description:
      "Cinematic AI commercials, motion graphics and short-form storytelling. Pune, India / Remote.",
    type: "website",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Anton&family=Archivo:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
