import { ReactNode } from "react";

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <div>
      <header className="header" role="banner">
        <div className="container header-inner">
          <div className="brand" aria-label="Site title">
            <h1>
              <span className="accent">Proudly Sanatani</span>
            </h1>
            <span className="tagline">Scientifically Supported Facts & Stories</span>
          </div>
          <nav aria-label="Primary">
            <a className="button" href="/">Home</a>
          </nav>
        </div>
      </header>
      <main className="main" role="main">
        <div className="container">
          {children}
        </div>
      </main>
      <footer className="footer" role="contentinfo">
        <div className="container">
          <p>
            With devotion to Sanatan Dharma and respect for evidence. Each entry cites
            scriptures and scientific or scholarly sources. Interpretations are noted
            clearly as inspiration or analogy where appropriate.
          </p>
        </div>
      </footer>
    </div>
  );
}
