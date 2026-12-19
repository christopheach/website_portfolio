import "server-only";

import { randomUUID } from "node:crypto";
import nodemailer, { type Transporter } from "nodemailer";

/**
 * Booking e-mails, sent through Gmail with an app password (GMAIL_USER + GMAIL_APP_PASSWORD).
 * The studio gets the request with a calendar invitation (.ics) and an "add to Google Calendar" link;
 * the visitor gets a confirmation with the same invitation.
 */

export const CALL_MINUTES = 15;
export const BOOKING_TIME_ZONE = "Europe/Paris";

export function isEmailConfigured() {
  return Boolean(process.env.GMAIL_USER && process.env.GMAIL_APP_PASSWORD);
}

let transporter: Transporter | undefined;
function getTransporter() {
  transporter ??= nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 465,
    secure: true,
    auth: { user: process.env.GMAIL_USER, pass: process.env.GMAIL_APP_PASSWORD?.replace(/\s+/g, "") },
  });
  return transporter;
}

/* ------------------------------------------------------------------ */
/* Dates                                                               */
/* ------------------------------------------------------------------ */

/** Offset of `timeZone` from UTC at instant `ts`, in milliseconds. */
function zoneOffset(ts: number, timeZone: string) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-US", {
      timeZone,
      hourCycle: "h23",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    })
      .formatToParts(new Date(ts))
      .map((part) => [part.type, Number(part.value)]),
  );
  return Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute, parts.second) - ts;
}

/** "2026-12-21" + "14:00" in Paris time → the matching instant. */
export function zonedToDate(date: string, time: string, timeZone = BOOKING_TIME_ZONE) {
  const [y, m, d] = date.split("-").map(Number);
  const [hh, mm] = time.split(":").map(Number);
  const wallClock = Date.UTC(y, m - 1, d, hh, mm);
  let ts = wallClock - zoneOffset(wallClock, timeZone);
  // Second pass handles the days the clocks change.
  ts = wallClock - zoneOffset(ts, timeZone);
  return new Date(ts);
}

/** Today's date in Paris, as "YYYY-MM-DD". */
export function todayInZone(timeZone = BOOKING_TIME_ZONE) {
  return new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
}

/** 20261221T130000Z */
const icsDate = (date: Date) => date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");

/* ------------------------------------------------------------------ */
/* Calendar invitation                                                 */
/* ------------------------------------------------------------------ */

const escapeIcs = (text: string) =>
  text.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");

/** Lines longer than 75 bytes must be folded (RFC 5545). */
function foldLine(line: string) {
  const out: string[] = [];
  let current = "";
  for (const char of line) {
    if (Buffer.byteLength(current + char) > (out.length ? 74 : 75)) {
      out.push(current);
      current = "";
    }
    current += char;
  }
  out.push(current);
  return out.join("\r\n ");
}

type Booking = {
  name: string;
  email: string;
  message: string;
  start: Date;
  end: Date;
  /** "lun. 21 déc. à 14:00", for the e-mails. */
  when: string;
};

type Studio = { name: string; email: string };

function buildInvite(booking: Booking, studio: Studio) {
  const description = [
    `Appel découverte de ${CALL_MINUTES} minutes avec ${booking.name} (${booking.email}).`,
    booking.message ? `\nSon projet :\n${booking.message}` : "",
  ].join("\n");

  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    `PRODID:-//${escapeIcs(studio.name)}//Reservation//FR`,
    "CALSCALE:GREGORIAN",
    "METHOD:REQUEST",
    "BEGIN:VEVENT",
    `UID:${randomUUID()}@studio-cabines`,
    `DTSTAMP:${icsDate(new Date())}`,
    `DTSTART:${icsDate(booking.start)}`,
    `DTEND:${icsDate(booking.end)}`,
    `SUMMARY:${escapeIcs(`Appel ${studio.name} × ${booking.name}`)}`,
    `DESCRIPTION:${escapeIcs(description)}`,
    `ORGANIZER;CN=${escapeIcs(studio.name)}:mailto:${studio.email}`,
    `ATTENDEE;CN=${escapeIcs(booking.name)};ROLE=REQ-PARTICIPANT;PARTSTAT=NEEDS-ACTION;RSVP=TRUE:mailto:${booking.email}`,
    "STATUS:CONFIRMED",
    "BEGIN:VALARM",
    "TRIGGER:-PT10M",
    "ACTION:DISPLAY",
    "DESCRIPTION:Rappel",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  return lines.map(foldLine).join("\r\n") + "\r\n";
}

function googleCalendarLink(booking: Booking, studio: Studio) {
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: `Appel ${studio.name} × ${booking.name}`,
    dates: `${icsDate(booking.start)}/${icsDate(booking.end)}`,
    details: `Appel découverte de ${CALL_MINUTES} minutes avec ${booking.name} (${booking.email}).${booking.message ? `\n\nSon projet :\n${booking.message}` : ""}`,
    ctz: BOOKING_TIME_ZONE,
  });
  return `https://calendar.google.com/calendar/render?${params}`;
}

/* ------------------------------------------------------------------ */
/* E-mails                                                             */
/* ------------------------------------------------------------------ */

const escapeHtml = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const htmlLines = (text: string) => escapeHtml(text).replace(/\n/g, "<br>");

function layout(body: string) {
  return `<div style="font-family:-apple-system,Segoe UI,Helvetica,Arial,sans-serif;font-size:15px;line-height:1.5;color:#111;max-width:520px">${body}</div>`;
}

export async function sendBookingEmails(booking: Booking, studio: Studio) {
  const invite = buildInvite(booking, studio);
  const calendarLink = googleCalendarLink(booking, studio);
  const from = { name: studio.name, address: process.env.GMAIL_USER! };
  const icalEvent = { method: "REQUEST", filename: "invitation.ics", content: invite };

  // To the studio: reply goes straight to the visitor.
  await getTransporter().sendMail({
    from,
    to: studio.email,
    replyTo: { name: booking.name, address: booking.email },
    subject: `Nouvel appel réservé : ${booking.when} avec ${booking.name}`,
    text: [
      `Nouvelle réservation sur le site.`,
      ``,
      `Quand : ${booking.when} (heure de Paris), ${CALL_MINUTES} minutes`,
      `Nom : ${booking.name}`,
      `E-mail : ${booking.email}`,
      booking.message ? `\nSon projet :\n${booking.message}` : ``,
      ``,
      `Ajouter à Google Agenda : ${calendarLink}`,
      ``,
      `Répondez à cet e-mail pour écrire directement à ${booking.name}.`,
    ].join("\n"),
    html: layout(`
      <p style="margin:0 0 16px"><strong>Nouvelle réservation sur le site.</strong></p>
      <p style="margin:0 0 4px"><strong>Quand :</strong> ${escapeHtml(booking.when)} (heure de Paris), ${CALL_MINUTES} minutes</p>
      <p style="margin:0 0 4px"><strong>Nom :</strong> ${escapeHtml(booking.name)}</p>
      <p style="margin:0 0 16px"><strong>E-mail :</strong> <a href="mailto:${escapeHtml(booking.email)}">${escapeHtml(booking.email)}</a></p>
      ${booking.message ? `<p style="margin:0 0 4px"><strong>Son projet :</strong></p><p style="margin:0 0 16px">${htmlLines(booking.message)}</p>` : ""}
      <p style="margin:0 0 16px"><a href="${escapeHtml(calendarLink)}" style="display:inline-block;background:#e0412e;color:#fff;text-decoration:none;padding:10px 16px;border-radius:8px">Ajouter à Google Agenda</a></p>
      <p style="margin:0;color:#666;font-size:13px">Répondez à cet e-mail pour écrire directement à ${escapeHtml(booking.name)}.</p>
    `),
    icalEvent,
  });

  // To the visitor. A failure here must not hide that the studio was notified.
  try {
    await getTransporter().sendMail({
      from,
      to: { name: booking.name, address: booking.email },
      replyTo: studio.email,
      subject: `Votre appel avec ${studio.name} : ${booking.when}`,
      text: [
        `Bonjour ${booking.name},`,
        ``,
        `Votre appel de ${CALL_MINUTES} minutes est bien réservé pour le ${booking.when} (heure de Paris).`,
        `L'invitation est jointe : ajoutez-la à votre agenda.`,
        ``,
        `Un empêchement ou une question ? Répondez simplement à cet e-mail.`,
        ``,
        `À bientôt,`,
        studio.name,
      ].join("\n"),
      html: layout(`
        <p style="margin:0 0 16px">Bonjour ${escapeHtml(booking.name)},</p>
        <p style="margin:0 0 16px">Votre appel de ${CALL_MINUTES} minutes est bien réservé pour le <strong>${escapeHtml(booking.when)}</strong> (heure de Paris). L'invitation est jointe : ajoutez-la à votre agenda.</p>
        <p style="margin:0 0 16px">Un empêchement ou une question ? Répondez simplement à cet e-mail.</p>
        <p style="margin:0">À bientôt,<br>${escapeHtml(studio.name)}</p>
      `),
      icalEvent,
    });
  } catch (error) {
    console.error("[booking] Confirmation e-mail to the visitor failed.", error);
  }
}
