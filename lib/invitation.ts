export const invitation = {
  couple: {
    first: "Pasindu",
    second: "Anjali",
    initials: "P & A",
    parentsFirst: "Mr. & Mrs. Sunil Wijesinghe",
    parentsSecond: "Mr. & Mrs. Ranjith Fernando",
  },
  event: {
    title: "Our Homecoming",
    date: "2027-01-30T19:00:00+05:30",
    dateLabel: "Saturday, 30 January 2027",
    rsvpDeadline: "10 January 2027",
    maxGuests: 4,
    venue: "Ananda Caterers",
    address: "3787+HG2, Kegalle-Bulathkohupitiya-Karawanella Hwy, Ruwanwella, Sri Lanka",
    mapsUrl: "https://www.google.com/maps/search/?api=1&query=7.0541%2C80.2576",
  },
  schedule: [
    { time: "7:00 PM", title: "Homecoming reception", detail: "Arrival, welcome drinks and toasts" },
    { time: "8:30 PM", title: "Dinner & dancing", detail: "Dinner, our first dance and a night of celebration" },
  ],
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

export function calendarUrl() {
  const start = new Date(invitation.event.date);
  const end = new Date(start.getTime() + 4 * 60 * 60 * 1000);
  const localStamp = (date: Date) => new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Colombo", year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23",
  }).formatToParts(date).reduce<Record<string, string>>((parts, part) => {
    parts[part.type] = part.value;
    return parts;
  }, {});
  const calendarLocal = (date: Date) => {
    const parts = localStamp(date);
    return `${parts.year}${parts.month}${parts.day}T${parts.hour}${parts.minute}${parts.second}`;
  };
  const stamp = (date: Date) => date.toISOString().replaceAll("-", "").replaceAll(":", "").replace(/\.\d{3}/, "");
  const content = [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Wedding Invitation//EN", "BEGIN:VEVENT",
    `UID:${start.getTime()}-pasindu-anjali@invitation`, `DTSTAMP:${stamp(new Date())}`,
    `DTSTART;TZID=Asia/Colombo:${calendarLocal(start)}`, `DTEND;TZID=Asia/Colombo:${calendarLocal(end)}`,
    `SUMMARY:${invitation.couple.first} & ${invitation.couple.second} — ${invitation.event.title}`,
    `LOCATION:${invitation.event.venue}, ${invitation.event.address}`, "END:VEVENT", "END:VCALENDAR",
  ].join("\r\n");
  return `data:text/calendar;charset=utf-8,${encodeURIComponent(content)}`;
}
