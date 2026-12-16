"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { WeddingDateReveal } from "./wedding-date-reveal";
import { invitation, calendarUrl, weddingDateLabel, weddingTimeLabel, weddingDateParts } from "@/lib/invitation";
import { createClient } from "@/lib/supabase/client";

function Countdown() {
  const [parts, setParts] = useState([0, 0, 0, 0]);
  useEffect(() => {
    const update = () => {
      let distance = Math.max(0, new Date(invitation.event.date).getTime() - Date.now());
      const days = Math.floor(distance / 86400000); distance %= 86400000;
      const hours = Math.floor(distance / 3600000); distance %= 3600000;
      const minutes = Math.floor(distance / 60000); distance %= 60000;
      setParts([days, hours, minutes, Math.floor(distance / 1000)]);
    };
    update(); const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, []);
  return <div className="countdown" aria-label="Countdown to the celebration">{parts.map((n, i) => <div className="count" key={i}><strong>{String(n).padStart(2, "0")}</strong><span>{["Days", "Hours", "Minutes", "Seconds"][i]}</span></div>)}</div>;
}

function RSVP() {
  const [status, setStatus] = useState("");
  const [sending, setSending] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending) return;

    const form = event.currentTarget;
    const formData = new FormData(form);
    setStatus("");
    const name = String(formData.get("name") || "").trim();
    const attendance = String(formData.get("attendance") || "");
    const guestCount = Number(formData.get("guest_count"));
    if (name.length < 2 || name.length > 120 || !["accepted", "declined"].includes(attendance) || !Number.isInteger(guestCount) || guestCount < 1 || guestCount > invitation.event.maxGuests) {
      setStatus("Please check your name, attendance choice, and guest count.");
      return;
    }

    setSending(true);
    try {
      const { error } = await createClient().from("rsvps").insert({
        name,
        attendance,
        guest_count: attendance === "accepted" ? guestCount : 0,
      });

      if (error) throw error;

      form.reset();
      setStatus("Thank you — your reply has been received.");
    } catch {
      setStatus("We could not send your reply. Your details are still here so you can try again.");
    } finally {
      setSending(false);
    }
  }
  return <form id="rsvp-form" onSubmit={submit} className="rsvp-form">
    <label>Your full name<input name="name" required minLength={2} maxLength={120} placeholder="Your name" /></label>
    <fieldset><legend>Will you join us?</legend><label className="radio"><input type="radio" name="attendance" value="accepted" required /> Joyfully accepts</label><label className="radio"><input type="radio" name="attendance" value="declined" /> Regretfully declines</label></fieldset>
    <label>Number of guests (including yourself)<select name="guest_count" defaultValue="1">{Array.from({ length: invitation.event.maxGuests }, (_, i) => <option key={i} value={i + 1}>{i + 1}</option>)}</select></label>
    <button className="button button-dark" disabled={sending}>{sending ? "Sending…" : "Send my reply"}</button>
    <p className="form-status" aria-live="polite">{status}</p>
  </form>;
}

export function Invitation() {
  const [opening, setOpening] = useState(true);
  const [openingPlaying, setOpeningPlaying] = useState(false);
  const [openingLeaving, setOpeningLeaving] = useState(false);
  const openingVideo = useRef<HTMLVideoElement>(null);
  const backgroundMusic = useRef<HTMLAudioElement>(null);
  const [musicPlaying, setMusicPlaying] = useState(false);
  function playOpening() {
    if (openingPlaying) return;
    setOpeningPlaying(true);
    const music = backgroundMusic.current;
    if (music) {
      void music.play().then(() => setMusicPlaying(true)).catch(() => setMusicPlaying(false));
    }
    openingVideo.current?.play().catch(() => finishOpening());
  }
  function finishOpening() {
    setOpeningLeaving(true);
    window.setTimeout(() => setOpening(false), 650);
  }
  function downloadCalendar() {
    const link = document.createElement("a");
    link.href = calendarUrl();
    link.download = "pasindu-and-dilumika.ics";
    link.click();
  }
  function toggleMusic() {
    const music = backgroundMusic.current;
    if (!music) return;
    if (music.paused) {
      void music.play().then(() => setMusicPlaying(true)).catch(() => setMusicPlaying(false));
    } else {
      music.pause();
      setMusicPlaying(false);
    }
  }
  useEffect(() => {
    if (!opening) return;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = ""; };
  }, [opening]);
  return <main>
    <audio ref={backgroundMusic} src="/media/music.mp3" loop preload="auto" />
    {opening && <div className={`opening-overlay ${openingPlaying ? "opening-playing" : ""} ${openingLeaving ? "leaving" : ""}`} role="button" tabIndex={0} aria-label="Tap the seal to open the invitation" onClick={playOpening} onKeyDown={event => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); playOpening(); } }}>
      <div className="opening-device"><div className="opening-card">
        <div className="device-status" aria-hidden="true"><b>9:41</b><span className="device-signal"><i /><i /><i /><i /></span><span className="device-wifi">◔</span><span className="device-battery" /></div>
        <span className="device-island" aria-hidden="true" />
        <video ref={openingVideo} className="opening-film" src="/media/opening-v4.mp4" poster="/media/opening-poster.webp" muted playsInline preload="auto" onEnded={finishOpening} aria-hidden="true" />
        <div className="opening-copy"><span>Dear family &amp; friends</span><small>{openingPlaying ? "Opening your invitation…" : "Tap the seal to open"}</small></div>
        <div className="device-home" aria-hidden="true"><span /></div>
      </div></div>
    </div>}
    {!opening && <button type="button" className="music-toggle" onClick={toggleMusic} aria-label={musicPlaying ? "Turn music off" : "Turn music on"} aria-pressed={musicPlaying}><span aria-hidden="true">♫</span>{musicPlaying ? "Music on" : "Music off"}</button>}

    <section className="hero">
      <video className="hero-film" src="/media/hero-homecoming.mp4" poster="/media/hero-poster.jpg" muted loop playsInline autoPlay preload="auto" aria-hidden="true" />
      <div className="hero-glow" />
      <div className="hero-copy">
        <p className="eyebrow">Together with our families</p>
        <h1>
          <span className="hero-name">{invitation.couple.bride.givenName}</span>
          <span className="hero-family-label">Daughter of</span>
          <span className="hero-parent-name">{invitation.couple.bride.father}</span>
          <i>&amp;</i>
          <span className="hero-name">{invitation.couple.groom.givenName}</span>
          <span className="hero-family-label">Son of</span>
          <span className="hero-parent-name">{invitation.couple.groom.father}</span>
        </h1>
        <p className="invite-line">Joyfully invite you to our wedding</p>
      </div>
      <a className="scroll-cue" href="#welcome">Discover our invitation <span>↓</span></a>
      <div className="hero-monogram">{invitation.couple.initials}</div>
    </section>

    <section className="welcome section" id="welcome">
      <h2>With full hearts,<br /><em>we’re getting married.</em></h2>
      <Countdown />
      <p className="count-label">Counting down to our <strong>wedding</strong></p>
      <WeddingDateReveal />
    </section>

    <section className="story section"><div className="story-art"><img className="story-book" src="/images/story-book.webp" alt="" /><div className="art-inner"><video src="/media/story-couple.webm" poster="/media/story-poster.webp" autoPlay muted loop playsInline preload="metadata" aria-hidden="true" /><span>Our story</span><b>{invitation.couple.initials}</b><small>A love in bloom</small></div></div><div className="story-copy"><p className="eyebrow">How it began</p><h2>A story still<br /><em>unfolding.</em></h2><p>{invitation.story}</p><div className="signature">With love, {invitation.couple.first} & {invitation.couple.second}</div></div></section>

    <section className="celebration section" id="celebration">
      <p className="eyebrow">{weddingDateLabel}</p>
      <h2>The <em>celebration</em></h2>
      <div className="timeline">
        <article className="timeline-item" style={{ display: "block" }}>
          <p className="time"><time dateTime={invitation.event.date}>{weddingTimeLabel}</time> Sri Lanka time</p>
          <h3>Wedding celebration</h3>
          <small>{invitation.event.venue}</small>
        </article>
      </div>
      <button type="button" className="button button-outline" onClick={downloadCalendar}>Save our date</button>
    </section>

    <section className="dress section"><div className="dress-photo" role="img" aria-label="Evening formal attire inspiration" /><div><p className="eyebrow">What to wear</p><h2>Evening <em>formal</em></h2><p>{invitation.dressCode}</p><div className="swatches"><span /><span /><span /><span /></div></div></section>

    <section className="gallery section" aria-labelledby="gallery-heading">
      <p className="eyebrow">Moments we treasure</p>
      <h2 id="gallery-heading">Our <em>little world</em></h2>
      <div className="gallery-grid">
        {invitation.gallery.map(photo => (
          <figure className="gallery-photo" key={photo.image}>
            <Image
              src={photo.image}
              alt={photo.alt}
              width={1122}
              height={1402}
              sizes="(max-width: 700px) 45vw, (max-width: 1000px) 31vw, 288px"
            />
          </figure>
        ))}
      </div>
    </section>

    <section className="venue section" aria-labelledby="venue-heading">
      <p className="venue-kicker">Wedding venue</p>
      <h2 id="venue-heading">{invitation.event.venue}</h2>
      <address className="venue-address">{invitation.event.address}</address>
      <div className="venue-map-frame">
        <iframe
          src={invitation.event.mapEmbedUrl}
          title={`Google Maps location for ${invitation.event.venue}`}
          loading="lazy"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
        />
      </div>
      <a className="button venue-map-link" href={invitation.event.mapsUrl} target="_blank" rel="noreferrer">
        Open in Maps <span aria-hidden="true">↗</span>
      </a>
    </section>

    <section className="rsvp section" id="rsvp"><p className="eyebrow">Kindly reply by {invitation.event.rsvpDeadline}</p><h2>Will you <em>join us?</em></h2><p className="intro">It would mean so much to have you with us. Please let us know if you can join the celebration.</p><RSVP /></section>

    <footer className="footer">
      <div className="footer-content">
        <p className="footer-kicker">Save the date</p>
        <time className="footer-date" dateTime={invitation.event.date} aria-label={weddingDateLabel}>
          {weddingDateParts[0]} <span aria-hidden="true">·</span> {weddingDateParts[1]} <span aria-hidden="true">·</span> {weddingDateParts[2]}
        </time>
        <p className="footer-message">With love, always.</p>
        <div className="footer-monogram" aria-hidden="true">
          {invitation.couple.bride.givenName[0]}<span>&amp;</span>{invitation.couple.groom.givenName[0]}
        </div>
        <p className="footer-names">{invitation.couple.bride.givenName} &amp; {invitation.couple.groom.givenName}</p>
      </div>
      <div className="footer-meta">
        <a className="footer-credit" href="https://wa.me/94781944127" target="_blank" rel="noopener noreferrer"
          aria-label="Developed by OptiWebGlobal. Chat on WhatsApp.">
          Developed by <strong>OptiWebGlobal</strong>
        </a>
        <a href="/admin" className="admin-link">Admin</a>
      </div>
    </footer>
  </main>;
}
