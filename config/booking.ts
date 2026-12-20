/**
 * Booking by e-mail ("Réserver un appel").
 *
 * false = paused: picking a slot opens the visitor's own mail app with a pre-filled message (no Gmail sending,
 * no calendar invite). true = the form on the site sends the request through Gmail with a calendar invite
 * (needs GMAIL_USER and GMAIL_APP_PASSWORD, see .env.example).
 */
export const BOOKING_EMAILS_ENABLED = false;
