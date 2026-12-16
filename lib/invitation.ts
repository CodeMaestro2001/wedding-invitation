const venueCoordinates = encodeURIComponent("7.0541,80.2576");

export const invitation = {
  couple: {
    first: "Mr. Pasindu Nuwaragedara",
    second: "Mrs. Dilumika Weerasinghe",
    initials: "P & D",
    bride: { givenName: "Dilumika", father: "Amal Weerasinghe" },
    groom: { givenName: "Pasindu", father: "Damayantha Pushpakumara" },
  },
  event: {
    title: "Our Wedding",
    date: "2027-01-28T09:00:00+05:30",
    rsvpDeadline: "10 January 2027",
    maxGuests: 4,
    venue: "Ananda Caterers",
    address: "3787+HG2, Kegalle-Bulathkohupitiya-Karawanella Hwy, Ruwanwella, Sri Lanka",
    mapsUrl: `https://www.google.com/maps/search/?api=1&query=${venueCoordinates}`,
    mapEmbedUrl: `https://maps.google.com/maps?q=${venueCoordinates}&z=16&output=embed`,
  },
  dressCode: "Evening formal. We would love to see you in red, blush, champagne or ivory.",
  story: "Some stories begin with a chance meeting. Ours grew into a friendship, a love, and a home we cannot wait to celebrate with you.",
  gallery: [
    { label: "A quiet moment", image: "/images/gallery-1-veranda.webp" },
    { label: "Together", image: "/images/gallery-2-rings.webp" },
    { label: "A little adventure", image: "/images/gallery-3-steps.webp" },
    { label: "The two of us", image: "/images/gallery-4-beach.webp" },
    { label: "Our favourite day", image: "/images/gallery-5-letter.webp" },
    { label: "Always", image: "/images/gallery-6-arches.webp" },
  ],
};

const weddingStart = new Date(invitation.event.date);
const weddingTimeZone = "Asia/Colombo";

export const weddingDateLabel = new Intl.DateTimeFormat("en-GB", {
  timeZone: weddingTimeZone, dateStyle: "full",
}).format(weddingStart);

export const weddingTimeLabel = new Intl.DateTimeFormat("en-US", {
  timeZone: weddingTimeZone, hour: "numeric", minute: "2-digit",
}).format(weddingStart);

export const weddingDateParts = invitation.event.date.slice(0, 10).split("-").reverse();

export function calendarUrl() {
  const stamp = (date: Date) => date.toISOString().replaceAll("-", "").replaceAll(":", "").replace(/\.\d{3}/, "");
  const content = [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Wedding Invitation//EN", "BEGIN:VEVENT",
    `UID:${weddingStart.getTime()}-pasindu-dilumika@invitation`, `DTSTAMP:${stamp(new Date())}`,
    `DTSTART:${stamp(weddingStart)}`,
    `SUMMARY:${invitation.couple.first} & ${invitation.couple.second} — ${invitation.event.title}`,
    `LOCATION:${invitation.event.venue}, ${invitation.event.address}`, "END:VEVENT", "END:VCALENDAR",
  ].join("\r\n");
  return `data:text/calendar;charset=utf-8,${encodeURIComponent(content)}`;
}
