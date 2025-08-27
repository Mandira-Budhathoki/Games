import "../styles/globals.css";
import type { AppProps } from "next/app";
import Header from "../components/Header";

export default function App({ Component, pageProps }: AppProps) {
  return (
    <div className="min-h-screen bg-blue-200">
      {/* Header appears once globally */}
      <Header />

      {/* Page content */}
      <main className="pt-4">
        <Component {...pageProps} />
      </main>
    </div>
  );
}
