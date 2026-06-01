import "./globals.css";

export const metadata = {
  title: "hand tracking rasengan",
  description: "hand tracking rasengan",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="dark">
      <head></head>
      <body
        className="min-h-screen relative overflow-x-hidden"
        style={{
          background: "var(--color-background)",
          color: "var(--color-on-surface)",
        }}
      >
        {children}
      </body>
    </html>
  );
}
