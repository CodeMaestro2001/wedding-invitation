"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import { invitation, weddingDateLabel, weddingTimeLabel } from "@/lib/invitation";

const width = 300;
const height = 114;

export function WeddingDateReveal() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const lastPoint = useRef<{ x: number; y: number } | null>(null);
  const [ready, setReady] = useState(false);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    const context = canvas.current?.getContext("2d", { willReadFrequently: true });
    if (!context) return;

    const foil = context.createLinearGradient(0, 0, width, height);
    foil.addColorStop(0, "#dcc397");
    foil.addColorStop(.48, "#f5e7c8");
    foil.addColorStop(1, "#cfae78");
    context.globalCompositeOperation = "source-over";
    context.fillStyle = foil;
    context.fillRect(0, 0, width, height);
    context.globalCompositeOperation = "destination-out";
    setReady(true);
  }, []);

  function scratch(event: PointerEvent<HTMLCanvasElement>) {
    const surface = event.currentTarget;
    const context = surface.getContext("2d");
    if (!context || !surface.hasPointerCapture(event.pointerId)) return;

    const bounds = surface.getBoundingClientRect();
    const point = {
      x: (event.clientX - bounds.left) * width / bounds.width,
      y: (event.clientY - bounds.top) * height / bounds.height,
    };
    const previous = lastPoint.current ?? point;
    context.beginPath();
    context.arc(point.x, point.y, 15, 0, Math.PI * 2);
    context.fill();
    context.beginPath();
    context.moveTo(previous.x, previous.y);
    context.lineTo(point.x, point.y);
    context.lineWidth = 30;
    context.lineCap = "round";
    context.stroke();
    lastPoint.current = point;
  }

  function finishStroke(event: PointerEvent<HTMLCanvasElement>) {
    lastPoint.current = null;
    const context = event.currentTarget.getContext("2d");
    if (!context) return;

    const { data } = context.getImageData(0, 0, width, height);
    let cleared = 0;
    for (let alpha = 3; alpha < data.length; alpha += 4) {
      if (data[alpha] < 128) cleared++;
    }
    if (cleared >= width * height * .4) setRevealed(true);
  }

  return (
    <div className="date-reveal">
      <p className="date-greeting">Dear family and friends,</p>
      <p className="date-welcome">We warmly invite you to celebrate our wedding with us.</p>
      <div className="date-card">
        <div className="date-heart" aria-hidden="true">♥</div>
        <div className="date-scratch">
          <div className="date-details" id="revealed-wedding-date" aria-live="polite">
            <time dateTime={invitation.event.date} aria-hidden={!revealed} hidden={!ready && !revealed}>
              <strong>{weddingDateLabel}</strong>
              <span>{weddingTimeLabel} Sri Lanka time</span>
            </time>
          </div>
          {!revealed && (
            <canvas
              ref={canvas}
              width={width}
              height={height}
              aria-hidden="true"
              onPointerDown={event => {
                if (!event.isPrimary || event.button !== 0) return;
                event.currentTarget.setPointerCapture(event.pointerId);
                scratch(event);
              }}
              onPointerMove={scratch}
              onLostPointerCapture={finishStroke}
            />
          )}
        </div>
      </div>
      {!revealed && <p className="date-scratch-hint">Scratch the gold panel to reveal the date</p>}
      <button
        className="text-link"
        type="button"
        aria-controls="revealed-wedding-date"
        aria-expanded={revealed}
        aria-disabled={revealed}
        onClick={() => setRevealed(true)}
      >
        {revealed ? "Wedding date revealed" : "Reveal wedding date"}
      </button>
    </div>
  );
}
