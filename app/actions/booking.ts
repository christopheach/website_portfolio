"use server";

import { BOOKING_EMAILS_ENABLED } from "@/config/booking";
import {
  BOOKING_TIME_ZONE,
  CALL_MINUTES,
  isEmailConfigured,
  sendBookingEmails,
  todayInZone,
  zonedToDate,
} from "@/lib/booking-email";
import { getContent } from "@/lib/site-content";

/**
 * idle: nothing sent yet · sent: both e-mails went out · invalid: a field is wrong ·
 * unavailable: e-mail isn't configured (the form falls back to a mailto link) · error: sending failed.
 */
export type BookingState = { status: "idle" | "sent" | "invalid" | "unavailable" | "error" };

const EMAIL_PATTERN = /^[^\s@<>()",;:]+@[^\s@<>()",;:]+\.[^\s@<>()",;:]{2,}$/;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
/** How far ahead a call can be booked. */
const MAX_DAYS_AHEAD = 365;

const field = (formData: FormData, name: string) => String(formData.get(name) ?? "").trim();

export async function requestBooking(_state: BookingState, formData: FormData): Promise<BookingState> {
  // Hidden field only bots fill in: pretend it worked.
  if (field(formData, "website")) return { status: "sent" };

  const name = field(formData, "name").replace(/\s+/g, " ");
  const email = field(formData, "email");
  const message = field(formData, "message");
  const date = field(formData, "date");
  const time = field(formData, "time");

  const { booking, site } = await getContent();
  const { slots, unavailableWeekdays } = booking.calendar;

  if (
    name.length < 2 ||
    name.length > 100 ||
    email.length > 200 ||
    !EMAIL_PATTERN.test(email) ||
    message.length > 2000 ||
    !DATE_PATTERN.test(date) ||
    !slots.includes(time)
  ) {
    return { status: "invalid" };
  }

  const [y, m, d] = date.split("-").map(Number);
  const weekday = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  const start = zonedToDate(date, time);
  const daysAhead = (start.getTime() - Date.now()) / 86_400_000;
  if (
    Number.isNaN(start.getTime()) ||
    date < todayInZone() ||
    start.getTime() <= Date.now() ||
    daysAhead > MAX_DAYS_AHEAD ||
    unavailableWeekdays.includes(weekday)
  ) {
    return { status: "invalid" };
  }

  if (!BOOKING_EMAILS_ENABLED || !isEmailConfigured()) return { status: "unavailable" };

  const end = new Date(start.getTime() + CALL_MINUTES * 60_000);
  const when = new Intl.DateTimeFormat("fr-FR", {
    timeZone: BOOKING_TIME_ZONE,
    weekday: "long",
    day: "numeric",
    month: "long",
    hour: "2-digit",
    minute: "2-digit",
  }).format(start);

  try {
    await sendBookingEmails(
      { name, email, message, start, end, when },
      { name: site.name, email: process.env.BOOKING_NOTIFY_EMAIL || site.email },
    );
    return { status: "sent" };
  } catch (error) {
    console.error("[booking] Could not send the booking e-mail.", error);
    return { status: "error" };
  }
}
