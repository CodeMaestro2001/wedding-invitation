"use client";

import { useEffect, useRef, useState } from "react";
import { invitation, calendarUrl } from "@/lib/invitation";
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
  async function submit(formData: FormData) {
    setSending(true); setStatus("");
    const name = String(formData.get("name") || "").trim();
    const attendance = String(formData.get("attendance") || "");
    const guestCount = Number(formData.get("guest_count"));
    if (name.length < 2 || name.length > 120 || !["accepted", "declined"].includes(attendance) || !Number.isInteger(guestCount) || guestCount < 1 || guestCount > invitation.event.maxGuests) {
      setStatus("Please check your name and guest count."); setSending(false); return;
    }
    const supabase = createClient();
    const { error } = await supabase.from("rsvps").insert({ name, attendance, guest_count: attendance === "accepted" ? guestCount : 0 });
    setStatus(error ? "We could not send your reply just now. Please try again." : "Thank you — your reply has been received.");
    if (!error) (document.getElementById("rsvp-form") as HTMLFormElement)?.reset();
    setSending(false);
  }
  return <form id="rsvp-form" action={submit} className="rsvp-form">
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
    link.download = "pasindu-and-anjali.ics";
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
        <div className="opening-copy"><span>Dear Mr &amp; Mrs Silva</span><small>{openingPlaying ? "Opening your invitation…" : "Tap the seal to open"}</small></div>
        <div className="device-home" aria-hidden="true"><span /></div>
      </div></div>
    </div>}
    {!opening && <button type="button" className="music-toggle" onClick={toggleMusic} aria-label={musicPlaying ? "Turn music off" : "Turn music on"} aria-pressed={musicPlaying}><span aria-hidden="true">♫</span>{musicPlaying ? "Music on" : "Music off"}</button>}

    <section className="hero">
      <video className="hero-film" src="/media/hero-homecoming.mp4" poster="/media/hero-poster.jpg" muted loop playsInline autoPlay preload="auto" aria-hidden="true" />
      <div className="hero-glow" />
      <div className="hero-copy"><p className="eyebrow">Together with our families</p><h1>{invitation.couple.first}<i>&</i>{invitation.couple.second}</h1><p className="parents">{invitation.couple.parentsFirst}<br /><span>&</span><br />{invitation.couple.parentsSecond}</p><p className="invite-line">Joyfully invite you to our homecoming</p><a className="scroll-cue" href="#welcome">Discover our invitation <span>↓</span></a></div>
      <div className="hero-monogram">{invitation.couple.initials}</div>
    </section>

    <section className="welcome section" id="welcome"><p className="eyebrow">Dear family & friends</p><h2>With full hearts,<br /><em>we’re coming home.</em></h2><p className="intro">We would be so happy to celebrate this special day with you.</p><Countdown /><p className="count-label">Counting down to our <strong>homecoming</strong></p><div className="ornament">✦　·　✦</div></section>

    <section className="story section"><div className="story-art"><img className="story-book" src="/images/story-book.webp" alt="" /><div className="art-inner"><video src="/media/story-couple.webm" poster="/media/story-poster.webp" autoPlay muted loop playsInline preload="metadata" aria-hidden="true" /><span>Our story</span><b>{invitation.couple.initials}</b><small>A love in bloom</small></div></div><div className="story-copy"><p className="eyebrow">How it began</p><h2>A story still<br /><em>unfolding.</em></h2><p>{invitation.story}</p><div className="signature">With love, {invitation.couple.first} & {invitation.couple.second}</div></div></section>

    <section className="celebration section" id="celebration"><p className="eyebrow">{invitation.event.dateLabel}</p><h2>The <em>celebration</em></h2><div className="timeline">{invitation.schedule.map((item, index) => <article className="timeline-item" key={item.title}><span className="timeline-number">0{index + 1}</span><div><p className="time">{item.time}</p><h3>{item.title}</h3><p>{item.detail}</p><small>{invitation.event.venue}</small></div></article>)}</div><button type="button" className="button button-outline" onClick={downloadCalendar}>Save our date</button></section>

    <section className="dress section"><div className="dress-photo" role="img" aria-label="Evening formal attire inspiration" /><div><p className="eyebrow">What to wear</p><h2>Evening <em>formal</em></h2><p>{invitation.dressCode}</p><div className="swatches"><span /><span /><span /><span /></div></div></section>

    <section className="gallery section"><p className="eyebrow">Moments we treasure</p><h2>Our <em>little world</em></h2><div className="gallery-grid">{invitation.gallery.map((photo, i) => <figure className={`gallery-photo photo-${i + 1}`} key={photo.label} style={{ backgroundImage: `linear-gradient(180deg,transparent 45%,rgba(44,28,28,.35)),url('${photo.image}')` }}><figcaption>{photo.label}</figcaption></figure>)}</div><p className="photo-note">Replace these sample photographs in <code>public/images</code> with your own.</p></section>

    <section className="venue section"><p className="eyebrow">Where we celebrate</p><h2>The <em>venue</em></h2><div className="venue-card"><div className="venue-icon">⌖</div><h3>{invitation.event.venue}</h3><p>{invitation.event.address}</p><a className="text-link" href={invitation.event.mapsUrl} target="_blank" rel="noreferrer">Open in Maps ↗</a></div></section>

    <section className="rsvp section" id="rsvp"><p className="eyebrow">Kindly reply by {invitation.event.rsvpDeadline}</p><h2>Will you <em>join us?</em></h2><p className="intro">It would mean so much to have you with us. Please let us know if you can join the celebration.</p><RSVP /></section>

    <footer className="footer"><div className="footer-date">30 <i>·</i> 01 <i>·</i> 2027</div><p>Coming home, with love.</p><div className="footer-monogram">{invitation.couple.initials}</div><strong>{invitation.couple.first} & {invitation.couple.second}</strong><a href="/admin" className="admin-link">Admin</a></footer>
  </main>;
}
