import { useEffect, useState } from "react";
import type { AvailabilitySlotWindow, MonitorListing, MonitorServiceType } from "@techbridge/core";
import { MONITOR_SERVICE_TYPES } from "@techbridge/core";
import {
  Button,
  Card,
  CardMeta,
  CardTitle,
  Icon,
  Input,
  Notice,
  PageHeader,
  Textarea,
} from "@techbridge/ui";

import { AsyncView, SkeletonCard } from "../../components/AsyncView";
import { useAsync } from "../../hooks/useAsync";
import { useApi } from "../../session/ApiProvider";
import { DAY_NAMES, label, utcTime } from "../../lib/admin";

interface FormState {
  title: string;
  description: string;
  priceAmount: string;
  sessionDurationMinutes: string;
  specializations: string;
  serviceType: MonitorServiceType;
  availability: AvailabilitySlotWindow[];
  isActive: boolean;
}

function toForm(listing: MonitorListing): FormState {
  return {
    title: listing.title,
    description: listing.description,
    priceAmount: String(listing.priceAmount),
    sessionDurationMinutes: String(listing.sessionDurationMinutes),
    specializations: listing.specializations.join(", "),
    serviceType: listing.serviceType,
    availability: listing.availabilitySchedule.map((slot) => ({ ...slot })),
    isActive: listing.isActive,
  };
}

/**
 * PAGE-MON-02 — the listing students find you through: what you offer, what it
 * costs, and when you are free. Availability is stored in UTC and shown in the
 * viewer's zone.
 */
export function MonitorListingPage() {
  const api = useApi();
  const { state, reload } = useAsync(() => api.monitor.myListing(), []);
  const [form, setForm] = useState<FormState | null>(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (state.status === "success" && state.data) setForm(toForm(state.data));
  }, [state]);

  function patch(next: Partial<FormState>): void {
    setForm((current) => (current ? { ...current, ...next } : current));
  }

  function patchSlot(index: number, next: Partial<AvailabilitySlotWindow>): void {
    setForm((current) =>
      current
        ? {
            ...current,
            availability: current.availability.map((slot, position) =>
              position === index ? { ...slot, ...next } : slot,
            ),
          }
        : current,
    );
  }

  async function save(listing: MonitorListing): Promise<void> {
    if (!form) return;
    setBusy(true);
    setError(null);
    try {
      await api.monitor.updateListing(listing.id, {
        title: form.title.trim(),
        description: form.description.trim(),
        priceAmount: Number(form.priceAmount),
        sessionDurationMinutes: Number(form.sessionDurationMinutes),
        specializations: form.specializations
          .split(",")
          .map((value) => value.trim())
          .filter((value) => value.length > 0),
        availabilitySchedule: form.availability,
        isActive: form.isActive,
      });
      setNotice("Listing saved. Students see the change immediately.");
      reload();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The listing could not be saved.");
    } finally {
      setBusy(false);
    }
  }

  async function create(): Promise<void> {
    if (!form) return;
    setBusy(true);
    try {
      await api.monitor.createListing({
        serviceType: form.serviceType,
        title: form.title.trim(),
        description: form.description.trim(),
        specializations: form.specializations
          .split(",")
          .map((value) => value.trim())
          .filter((value) => value.length > 0),
        priceAmount: Number(form.priceAmount),
        sessionDurationMinutes: Number(form.sessionDurationMinutes),
        availabilitySchedule: form.availability,
      });
      setNotice("Listing published.");
      reload();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The listing could not be created.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <AsyncView
      state={state}
      onRetry={reload}
      skeleton={<SkeletonCard lines={8} />}
    >
      {(listing: MonitorListing | null) => {
        const current: FormState =
          form ??
          (listing
            ? toForm(listing)
            : {
                title: "",
                description: "",
                priceAmount: "",
                sessionDurationMinutes: "45",
                specializations: "",
                serviceType: "single_session",
                availability: [{ dayOfWeek: 1, startTimeUtc: "14:00", endTimeUtc: "18:00" }],
                isActive: true,
              });

        const valid =
          current.title.trim().length >= 3 &&
          current.description.trim().length >= 10 &&
          Number(current.priceAmount) > 0 &&
          Number(current.sessionDurationMinutes) >= 15;

        return (
          <div className="tb-stack tb-stack--lg">
            <PageHeader
              eyebrow="Personal monitor"
              title={listing ? "My listing" : "Create your listing"}
              description={
                listing
                  ? "Students book from this page. Keep the price and the hours honest."
                  : "Nothing is published yet. A listing is what puts you in the marketplace."
              }
              actions={
                listing ? (
                  <Button
                    size="sm"
                    variant={current.isActive ? "secondary" : "primary"}
                    onClick={() => patch({ isActive: !current.isActive })}
                  >
                    {current.isActive ? "Pause the listing" : "Publish the listing"}
                  </Button>
                ) : undefined
              }
            />

            {notice ? (
              <Notice tone="success" live="status" icon={<Icon name="check" size={16} />}>
                {notice}
              </Notice>
            ) : null}
            {error ? (
              <Notice tone="danger" live="alert" icon={<Icon name="bell" size={16} />}>
                {error}
              </Notice>
            ) : null}

            <div className="tb-grid tb-grid--2">
              <Card tone="white">
                <CardTitle>What you offer</CardTitle>
                <CardMeta>The title and description students read first.</CardMeta>
                <div className="tb-stack">
                  <Input
                    id="listing-title"
                    label="Title"
                    hint="At least 3 characters."
                    value={current.title}
                    onChange={(event) => patch({ title: event.target.value })}
                  />
                  <Textarea
                    id="listing-description"
                    label="Description"
                    hint="At least 10 characters. Say what a session looks like."
                    rows={5}
                    value={current.description}
                    onChange={(event) => patch({ description: event.target.value })}
                  />
                  <label className="dash-field">
                    <span className="tb-text-sm tb-muted">Service type</span>
                    <select
                      className="tb-input dash-select"
                      value={current.serviceType}
                      onChange={(event) =>
                        patch({ serviceType: event.target.value as MonitorServiceType })
                      }
                    >
                      {MONITOR_SERVICE_TYPES.map((value) => (
                        <option key={value} value={value}>
                          {label(value)}
                        </option>
                      ))}
                    </select>
                  </label>
                  <Input
                    id="listing-specializations"
                    label="Specializations"
                    hint="Comma separated, e.g. React, TypeScript, Interview prep."
                    value={current.specializations}
                    onChange={(event) => patch({ specializations: event.target.value })}
                  />
                </div>
              </Card>

              <Card tone="white">
                <CardTitle>Price and length</CardTitle>
                <CardMeta>Charged once per booking, in EGP.</CardMeta>
                <div className="tb-stack">
                  <Input
                    id="listing-price"
                    label="Price (EGP)"
                    type="number"
                    min={1}
                    value={current.priceAmount}
                    onChange={(event) => patch({ priceAmount: event.target.value })}
                  />
                  <Input
                    id="listing-duration"
                    label="Session length (minutes)"
                    type="number"
                    min={15}
                    max={480}
                    value={current.sessionDurationMinutes}
                    onChange={(event) => patch({ sessionDurationMinutes: event.target.value })}
                  />
                  <p className="tb-text-sm tb-muted">
                    You receive the price minus the platform commission; the commission is shown on the
                    wallet page.
                  </p>
                </div>
              </Card>
            </div>

            <Card tone="white">
              <CardTitle>Weekly availability</CardTitle>
              <CardMeta>Stored in UTC and shown to each student in their own time zone.</CardMeta>
              <div className="tb-stack tb-stack--sm">
                {current.availability.length === 0 ? (
                  <p className="tb-muted tb-text-sm">No windows yet. Students cannot book you.</p>
                ) : (
                  current.availability.map((slot, index) => (
                    <div key={`${slot.dayOfWeek}-${index}`} className="dash-slot">
                      <label className="dash-field">
                        <span className="tb-text-sm tb-muted">Day</span>
                        <select
                          className="tb-input dash-select"
                          value={slot.dayOfWeek}
                          onChange={(event) =>
                            patchSlot(index, { dayOfWeek: Number(event.target.value) })
                          }
                        >
                          {DAY_NAMES.map((day, value) => (
                            <option key={day} value={value}>
                              {day}
                            </option>
                          ))}
                        </select>
                      </label>
                      <Input
                        id={`slot-start-${index}`}
                        label="From (UTC)"
                        type="time"
                        value={slot.startTimeUtc}
                        onChange={(event) => patchSlot(index, { startTimeUtc: event.target.value })}
                      />
                      <Input
                        id={`slot-end-${index}`}
                        label="To (UTC)"
                        type="time"
                        value={slot.endTimeUtc}
                        onChange={(event) => patchSlot(index, { endTimeUtc: event.target.value })}
                      />
                      <span className="tb-text-sm tb-muted dash-slot__local">
                        {DAY_NAMES[slot.dayOfWeek]} · {utcTime(slot.startTimeUtc)}–
                        {utcTime(slot.endTimeUtc)} your time
                      </span>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() =>
                          patch({
                            availability: current.availability.filter((_, position) => position !== index),
                          })
                        }
                      >
                        Remove
                      </Button>
                    </div>
                  ))
                )}
                <div className="tb-row tb-row--start">
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() =>
                      patch({
                        availability: [
                          ...current.availability,
                          { dayOfWeek: 2, startTimeUtc: "14:00", endTimeUtc: "18:00" },
                        ],
                      })
                    }
                  >
                    Add a window
                  </Button>
                  <Button
                    size="sm"
                    disabled={!valid || busy}
                    onClick={() => void (listing ? save(listing) : create())}
                  >
                    {listing ? "Save changes" : "Publish listing"}
                  </Button>
                </div>
              </div>
            </Card>
          </div>
        );
      }}
    </AsyncView>
  );
}
