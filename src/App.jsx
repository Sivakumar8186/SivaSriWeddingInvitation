import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import "./index.css";

// Muhurtham: 31 December 2026, 3:57 AM Indian Standard Time.
const weddingDate = new Date("2026-12-31T03:57:00+05:30");
const MAP_URL = "https://maps.app.goo.gl/AQJLTwkVT12W4gsW9?g_st=aw";
const SITE_URL = "https://sivasrilekhawedding-invitation-dohk.vercel.app";
const petals = Array.from({ length: 18 }, (_, i) => i);

function useCountdown() {
  const [left, setLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  useEffect(() => {
    const update = () => {
      const ms = Math.max(0, weddingDate.getTime() - Date.now());
      setLeft({
        days: Math.floor(ms / 86400000),
        hours: Math.floor((ms / 3600000) % 24),
        minutes: Math.floor((ms / 60000) % 60),
        seconds: Math.floor((ms / 1000) % 60),
      });
    };
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, []);
  return left;
}

function ScratchCard() {
  const canvasRef = useRef(null);
  const drawingRef = useRef(false);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const rect = canvas.getBoundingClientRect();
    const ratio = Math.max(1, window.devicePixelRatio || 1);
    canvas.width = Math.round(rect.width * ratio);
    canvas.height = Math.round(rect.height * ratio);
    ctx.scale(ratio, ratio);
    const gradient = ctx.createLinearGradient(0, 0, rect.width, rect.height);
    gradient.addColorStop(0, "#d9b66f");
    gradient.addColorStop(0.5, "#f4dfaa");
    gradient.addColorStop(1, "#b9873e");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, rect.width, rect.height);
    ctx.fillStyle = "rgba(100, 54, 20, .78)";
    ctx.font = "600 16px Georgia";
    ctx.textAlign = "center";
    ctx.fillText("✧  SCRATCH TO REVEAL  ✧", rect.width / 2, rect.height / 2 + 6);
    ctx.globalCompositeOperation = "destination-out";
  }, []);

  const scratch = (event) => {
    if (!drawingRef.current || revealed) return;
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const ctx = canvas.getContext("2d");
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    ctx.beginPath();
    ctx.arc(x, y, 19, 0, Math.PI * 2);
    ctx.fill();
    // Reveal the date after a little interaction; the button below remains keyboard-accessible.
    const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    let cleared = 0;
    for (let i = 3; i < pixels.length; i += 4 * 24) if (pixels[i] < 80) cleared++;
    if (cleared > (pixels.length / 96) * 0.36) setRevealed(true);
  };

  return (
    <div className={`scratch-card ${revealed ? "is-revealed" : ""}`}>
      <div className="scratch-date" aria-live="polite">
        <span className="scratch-label">Our Special Day</span>
        <strong>30<sup>th</sup></strong>
        <span>DECEMBER 2026</span>
      </div>
      {!revealed && (
        <canvas
          ref={canvasRef}
          className="scratch-overlay"
          onPointerDown={(event) => { drawingRef.current = true; scratch(event); }}
          onPointerMove={scratch}
          onPointerUp={() => { drawingRef.current = false; }}
          onPointerCancel={() => { drawingRef.current = false; }}
          aria-label="Scratch to reveal Our Special Day"
        />
      )}
      {!revealed && <button className="scratch-reveal-button" onClick={() => setRevealed(true)}>Reveal date</button>}
    </div>
  );
}

export default function App() {
  const [opened, setOpened] = useState(false);
  const [musicOn, setMusicOn] = useState(false);
  const [selectedPhoto, setSelectedPhoto] = useState(null);
  const audioRef = useRef(null);
  const countdown = useCountdown();

  const openInvitation = () => {
    setOpened(true);
    window.scrollTo({ top: 0, behavior: "instant" });
    if (audioRef.current) {
      audioRef.current.play().then(() => setMusicOn(true)).catch(() => setMusicOn(false));
    }
  };

  const toggleMusic = () => {
    if (!audioRef.current) return;
    if (musicOn) {
      audioRef.current.pause();
      setMusicOn(false);
    } else {
      audioRef.current.play().then(() => setMusicOn(true)).catch(() => setMusicOn(false));
    }
  };

  const shareText = `With the blessings of our families, we invite you to celebrate the wedding of Sivakumar & Srilekha.\n\nWedding Muhurtham: Thursday, 31 December 2026 at 3:57 AM\nReception: Wednesday, 30 December 2026 at 6:00 PM onwards\nVenue: Arya Vysya Function Hall, Salur, Andhra Pradesh\n\nInvitation: ${SITE_URL}\nDirections: ${MAP_URL}`;

  const gallery = [
    { src: "/images/groom.jpg", alt: "Sivakumar" },
    { src: "/images/bride.jpg", alt: "Srilekha" },
    { src: "/images/couple.jpg", alt: "Sivakumar and Srilekha" },
    { src: "/images/couple1.jpg", alt: "Sivakumar and Srilekha" },
    { src: "/images/couple.jpeg", alt: "Sivakumar and Srilekha" },
  ];

  return (
    <main className="wedding-app">
      <audio ref={audioRef} src="/music/wedding-instrumental.mp3" loop preload="none" />
      <AnimatePresence mode="wait">
        {!opened ? (
          <motion.section
            className="welcome-screen"
            key="welcome"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 1.015 }}
            transition={{ duration: 0.8 }}
          >
            <div className="welcome-art" role="img" aria-label="Traditional Ganesha and South Indian temple wedding artwork" />
            <div className="art-shade" />
            <div className="petal-field" aria-hidden="true">
              {petals.map((petal) => <span className={`petal petal-${petal + 1}`} key={petal}>{petal % 2 === 0 ? "❀" : "✿"}</span>)}
            </div>
            <div className="welcome-copy">
              <motion.p className="welcome-mantra" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45, duration: 1 }}>
                Shree Ganeshaya Namah
              </motion.p>
              <motion.p className="welcome-family" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8, duration: 1 }}>
                Together with our families
              </motion.p>
              <motion.p className="welcome-invite" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.05, duration: 0.9 }}>
                You are cordially invited to celebrate the wedding of
              </motion.p>
              <motion.div className="couple-names" initial={{ opacity: 0, y: 22, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ delay: 1.35, duration: 1.25, ease: [0.2, 0.75, 0.25, 1] }}>
                <span className="name groom-name">Sivakumar</span><span className="name-ampersand">&amp;</span><span className="name bride-name">Srilekha</span>
              </motion.div>
              <motion.p className="welcome-date" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.8, duration: 0.9 }}>
                30 December 2026 <span>✦</span> Muhurtham · 3:57 AM
              </motion.p>
              <motion.button className="open-invitation" onClick={openInvitation} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 2.05, duration: 0.9 }} whileHover={{ y: -3, scale: 1.025 }} whileTap={{ scale: 0.97 }}>
                Open Invitation <span aria-hidden="true">›</span>
              </motion.button>
            </div>
          </motion.section>
        ) : (
          <motion.div className="invitation-page" key="invitation" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.75 }}>
            <div className="invitation-petal-layer" aria-hidden="true">
              {Array.from({ length: 30 }, (_, i) => <span key={i} className={`falling-petal falling-petal-${(i % 10) + 1}`}>✿</span>)}
            </div>
            <div className="detail-controls">
              <button className="music-control" onClick={toggleMusic}>{musicOn ? "♫ Music On" : "♫ Music Off"}</button>
            </div>

            <header className="details-hero">
              <div className="hero-ornament" aria-hidden="true">✦　❧　✦</div>
              <p className="details-mantra">SHREE GANESHAYA NAMAH</p>
              <p className="details-eyebrow">Together with the blessings of our families</p>
              <div className="hero-divider"><span>❦</span></div>
              <h1>Sivakumar <span>&amp;</span> Srilekha</h1>
              <p className="details-blessing">Two hearts united, one beautiful journey begins. We request the pleasure of your company as we celebrate our wedding.</p>
              <p className="details-date">THURSDAY · 31 DECEMBER 2026</p>
              <p className="details-time">MUHURTHAM · 3:57 AM</p>
              <div className="hero-ornament bottom" aria-hidden="true">✦　❧　✦</div>
            </header>

            <section className="save-date-section">
              <p className="section-kicker">A LITTLE SURPRISE</p>
              <h2>Our Special Day</h2>
              <ScratchCard />
              <p className="scratch-hint">Gently scratch the golden card to uncover our special date.</p>
            </section>

            <section className="family-section content-section">
              <p className="section-kicker">WITH THE BLESSINGS OF</p>
              <h2>Our Families</h2>
              <p className="family-invitation-message">With hearts full of gratitude and joy, we invite you to share in the sacred beginning of our forever. Your love, blessings, and presence will make this auspicious celebration truly unforgettable.</p>
              <div className="family-grid">
                <article className="family-card"><span className="family-role">Groom's Parents</span><h3>Ramakrishna <span>&amp;</span> Rama</h3><p>Parents of Sivakumar</p></article>
                <article className="family-card"><span className="family-role">Bride's Parents</span><h3>Ramakoti <span>&amp;</span> Adilakshmi</h3><p>Parents of Srilekha</p></article>
              </div>
            </section>

            <section className="couple-section content-section">
              <p className="section-kicker">THE BRIDE &amp; THE GROOM</p>
              <h2>About the Couple</h2>
              <div className="couple-profile-grid">
                <article className="profile-card"><div className="profile-image-wrap"><img src="/images/groom.jpg" alt="Sivakumar" /></div><h3>Sivakumar</h3><p>Groom</p><small>Son of Ramakrishna &amp; Rama</small></article>
                <div className="profile-ampersand">&amp;</div>
                <article className="profile-card"><div className="profile-image-wrap"><img src="/images/bride.jpg" alt="Srilekha" /></div><h3>Srilekha</h3><p>Bride</p><small>Daughter of Ramakoti &amp; Adilakshmi</small></article>
              </div>
            </section>

            <section className="events-section content-section">
              <p className="section-kicker">CELEBRATE WITH US</p>
              <h2>Wedding Events</h2>
              <div className="event-grid">
                <article className="event-card"><span className="event-number">01</span><p className="event-type">WEDDING RECEPTION</p><h3>Reception</h3><p className="event-date">Wednesday, 30 December 2026</p><p className="event-time">6:00 PM onwards</p><p className="event-venue">Arya Vysya Function Hall<br />Salur, Andhra Pradesh</p><a className="detail-button" href={MAP_URL} target="_blank" rel="noreferrer">Get Directions ↗</a></article>
                <article className="event-card featured-event"><span className="event-number">02</span><p className="event-type">THE AUSPICIOUS MOMENT</p><h3>Wedding Muhurtham</h3><p className="event-date">Thursday, 31 December 2026</p><p className="event-time">3:57 AM</p><p className="event-venue">Arya Vysya Function Hall<br />Salur, Andhra Pradesh</p><a className="detail-button" href={MAP_URL} target="_blank" rel="noreferrer">Get Directions ↗</a></article>
              </div>
              <p className="dress-code"><span>Dress Code</span> Traditional Indian Attire</p>
            </section>

            <section className="countdown-section">
              <p className="section-kicker">THE MOMENT IS APPROACHING</p>
              <h2>Counting Down to Our Special Day</h2>
              <div className="countdown">
                {[["Days", countdown.days], ["Hours", countdown.hours], ["Minutes", countdown.minutes], ["Seconds", countdown.seconds]].map(([label, value]) => (
                  <div className="count-cell" key={label}><strong>{String(value).padStart(2, "0")}</strong><span>{label}</span></div>
                ))}
              </div>
            </section>

            <section className="venue-section content-section">
              <p className="section-kicker">WE LOOK FORWARD TO WELCOMING YOU</p>
              <h2>When &amp; Where</h2>
              <div className="venue-card"><div className="venue-icon">⌖</div><h3>Arya Vysya Function Hall</h3><p>Salur, Andhra Pradesh, India</p><a className="detail-button" href={MAP_URL} target="_blank" rel="noreferrer">View Venue &amp; Directions ↗</a></div>
            </section>

            <section className="closing-section">
              <div className="closing-ornament">❦</div>
              <p className="section-kicker">YOUR PRESENCE IS OUR PRESENT</p>
              <h2>We Await Your Blessings</h2>
              <p>May your presence and blessings make our celebration even more special.</p>
              <p className="closing-family">Together with our families</p>
              <a className="detail-button whatsapp-button" href={`https://wa.me/?text=${encodeURIComponent(shareText)}`} target="_blank" rel="noreferrer">Share Invitation ↗</a>
              <p className="traditional-dress-note">Traditional Indian Attire</p>
            </section>

            <footer className="wedding-footer"><span>❦</span><p>Sivakumar &amp; Srilekha</p><small>Made with love and blessings</small></footer>
            <button className="back-to-top" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} aria-label="Back to top">↑</button>
          </motion.div>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {selectedPhoto && <motion.div className="lightbox" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSelectedPhoto(null)}><button className="lightbox-close" onClick={() => setSelectedPhoto(null)} aria-label="Close photo">×</button><img src={selectedPhoto.src} alt={selectedPhoto.alt} onClick={(event) => event.stopPropagation()} /></motion.div>}
      </AnimatePresence>
    </main>
  );
}
