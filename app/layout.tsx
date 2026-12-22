import "./game.css";

export const metadata = {
  title: "Tabstorm · Finish the task. Survive the tabs.",
  description:
    "A tiny desktop game about student deadlines. Play the same day twice and compare your decisions.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
