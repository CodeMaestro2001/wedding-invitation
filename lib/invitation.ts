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
    { image: "/images/g2.webp", alt: "Dilumika and Pasindu standing together under a floral arch" },
    { image: "/images/g5.webp", alt: "Dilumika and Pasindu touching foreheads beside her bouquet" },
    { image: "/images/g4.webp", alt: "Dilumika and Pasindu walking hand in hand" },
    { image: "/images/g1.webp", alt: "Close portrait of Dilumika and Pasindu with a bouquet" },
    { image: "/images/g3.webp", alt: "Dilumika and Pasindu seated together among flowers" },
    { image: "/images/g6.webp", alt: "Dilumika and Pasindu standing side by side in front of flowers" },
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
