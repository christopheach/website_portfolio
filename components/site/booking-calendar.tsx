"use client";

import * as React from "react";
import { CheckmarkCircle02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

import { BOOKING_EMAILS_ENABLED } from "@/config/booking";

import type { BookingContent, SiteContent, UiStrings } from "@/types/content";
import { interpolate } from "@/lib/utils";
import { requestBooking, type BookingState } from "@/app/actions/booking";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Input, Label } from "@/components/ui/input";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

type BookingProps = { content: BookingContent; site: SiteContent; ui: UiStrings };

const startOfToday = () => {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
};

/** The picked day as "YYYY-MM-DD" (calendar days are local dates). */
const toIsoDate = (day: Date) =>
  `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, "0")}-${String(day.getDate()).padStart(2, "0")}`;

const initialBookingState: BookingState = { status: "idle" };

type BookingFormProps = {
  date: string;
  time: string;
  vars: { date: string; time: string };
  mailto: string;
  calendar: BookingContent["calendar"];
  onReset: () => void;
};

function BookingForm({ date, time, vars, mailto, calendar, onReset }: BookingFormProps) {
  const [state, formAction, pending] = React.useActionState(requestBooking, initialBookingState);
  const { form } = calendar;
  const id = React.useId();

  if (state.status === "sent") {
    return (
      <div role="status" className="mt-4 rounded-lg border bg-secondary/40 p-4">
        <p className="flex items-center gap-2 text-sm font-medium">
          <HugeiconsIcon icon={CheckmarkCircle02Icon} size={16} aria-hidden />
          {form.successTitle}
        </p>
        <p className="mt-1.5 text-sm text-muted-foreground">{interpolate(form.successText, vars)}</p>
        <Button variant="secondary" size="sm" className="mt-4" onClick={onReset}>
          {form.newBookingLabel}
        </Button>
      </div>
    );
  }

  // E-mail sending isn't set up (or failed): the visitor can still send the request from their own mailbox.
  const showFallback = state.status === "unavailable" || state.status === "error";

  return (
    <form action={formAction} className="mt-5 grid gap-4">
      <input type="hidden" name="date" value={date} />
      <input type="hidden" name="time" value={time} />
      {/* Honeypot: hidden from people, filled in by spam bots. */}
      <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>
          Website
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="grid gap-2">
          <Label htmlFor={`${id}-name`}>{form.nameLabel}</Label>
          <Input
            id={`${id}-name`}
            name="name"
            required
            minLength={2}
            maxLength={100}
            autoComplete="name"
            aria-invalid={state.status === "invalid" || undefined}
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor={`${id}-email`}>{form.emailInputLabel}</Label>
          <Input
            id={`${id}-email`}
            name="email"
            type="email"
            required
            maxLength={200}
            autoComplete="email"
            aria-invalid={state.status === "invalid" || undefined}
          />
        </div>
      </div>

      <div className="grid gap-2">
        <Label htmlFor={`${id}-message`}>{form.messageLabel}</Label>
        <textarea
          id={`${id}-message`}
          name="message"
          rows={3}
          maxLength={2000}
          placeholder={form.messagePlaceholder}
          className="w-full min-w-0 resize-y rounded-md border border-input bg-surface px-3 py-2 text-sm text-foreground outline-none transition-[border-color,box-shadow] placeholder:text-muted-foreground/70 focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/40"
        />
      </div>

      {state.status === "invalid" && (
        <p role="alert" className="text-sm text-destructive">
          {form.invalidText}
        </p>
      )}
      {state.status === "error" && (
        <p role="alert" className="text-sm text-destructive">
          {form.errorText}
        </p>
      )}

      {showFallback ? (
        <Button className="w-full" asChild>
          <a href={mailto}>{form.fallbackLabel}</a>
        </Button>
      ) : (
        <Button type="submit" className="w-full" disabled={pending}>
          {pending ? form.sendingLabel : interpolate(calendar.requestLabel, vars)}
        </Button>
      )}
    </form>
  );
}

/** Calendar and time slots of the "book a call" form. */
export function BookingCalendar({ content, site, ui }: BookingProps) {
  const { calendar } = content;
  // "Today" only exists in the browser; rendering it on the server would cause a hydration mismatch.
  const [today, setToday] = React.useState<Date | null>(null);
  const [month, setMonth] = React.useState<Date | null>(null);
  const [date, setDate] = React.useState<Date | null>(null);
  const [time, setTime] = React.useState("");
  const [formKey, setFormKey] = React.useState(0);

  React.useEffect(() => {
    const now = startOfToday();
    setToday(now);
    setMonth(now);
  }, []);

  const dateLabel = date
    ? new Intl.DateTimeFormat(site.intlLocale, { weekday: "short", day: "numeric", month: "short" }).format(date)
    : "";
  const vars = { date: dateLabel, time };
  const mailto = `mailto:${site.email}?subject=${encodeURIComponent(interpolate(calendar.mailSubject, vars))}&body=${encodeURIComponent(interpolate(calendar.mailBody, vars))}`;

  return (
    <div className="gutter max-w-180 py-10 tab:py-16 desk:pt-24">
      <h3 className="display mb-8 text-[2.5rem] tab:text-[4rem]">{calendar.title}</h3>
      {today && month ? (
        <Calendar
          month={month}
          onMonthChange={setMonth}
          selected={date}
          onSelect={(next) => {
            setDate(next);
            setTime("");
          }}
          today={today}
          minMonth={today}
          locale={site.intlLocale}
          weekStartsOn={1}
          isDateDisabled={(day) => day < today || calendar.unavailableWeekdays.includes(day.getDay())}
          labels={{ previousMonth: ui.previousMonth, nextMonth: ui.nextMonth }}
        />
      ) : (
        <div aria-hidden className="aspect-[7/6] rounded-lg bg-secondary/40 motion-safe:animate-pulse" />
      )}

      <div aria-live="polite" className="mt-6 border-t pt-5">
        {date ? (
          <>
            <p className="mb-3 text-xs text-muted-foreground">{interpolate(calendar.timesLabel, vars)}</p>
            <ToggleGroup
              type="single"
              variant="slot"
              size="sm"
              value={time}
              onValueChange={setTime}
              aria-label={interpolate(calendar.timesLabel, vars)}
              className="grid w-full grid-cols-3 sm:grid-cols-5"
            >
              {calendar.slots.map((slot) => (
                <ToggleGroupItem key={slot} value={slot}>
                  {slot}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
            {time && !BOOKING_EMAILS_ENABLED ? (
              // Paused (config/booking.ts): the request goes through the visitor's mail app.
              <Button size="lg" className="mt-4 w-full" asChild>
                <a href={mailto}>{interpolate(calendar.requestLabel, vars)}</a>
              </Button>
            ) : time ? (
              <BookingForm
                // A new slot starts a fresh form (clears a previous success or error).
                key={`${toIsoDate(date)}-${time}-${formKey}`}
                date={toIsoDate(date)}
                time={time}
                vars={vars}
                mailto={mailto}
                calendar={calendar}
                onReset={() => {
                  setDate(null);
                  setTime("");
                  setFormKey((key) => key + 1);
                }}
              />
            ) : (
              <Button size="lg" className="mt-4 w-full" disabled>
                {calendar.selectTimeLabel}
              </Button>
            )}
          </>
        ) : (
          <p className="text-sm text-muted-foreground">{calendar.emptyState}</p>
        )}
      </div>
    </div>
  );
}
