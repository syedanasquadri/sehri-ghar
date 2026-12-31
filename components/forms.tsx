"use client";

import { useRouter } from "next/navigation";
import { useActionState, useId, useState } from "react";
import type { FormState } from "@/lib/form";
import { FOOD, HANDOVER } from "@/lib/text";
import { LocationField, shrink, Submit } from "./client";

type Action = (state: FormState, form: FormData) => Promise<FormState>;
type Values = Record<string, string>;

type FieldProps = { name: string; label: string; hint?: string; values: Values } & React.InputHTMLAttributes<HTMLInputElement>;

function Field({ name, label, hint, values, ...input }: FieldProps) {
  const id = useId();
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <input id={id} name={name} defaultValue={values[name]} aria-describedby={hint && `${id}-hint`} {...input} />
      {hint && <small id={`${id}-hint`}>{hint}</small>}
    </div>
  );
}

type PickProps = { name: string; label: string; first: string; options: [string | number, string][]; values: Values };

function Pick({ name, label, first, options, values }: PickProps) {
  const id = useId();
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <select id={id} name={name} required defaultValue={values[name] ?? ""}>
        <option value="" disabled>
          {first}
        </option>
        {options.map(([value, text]) => (
          <option key={value} value={value}>
            {text}
          </option>
        ))}
      </select>
    </div>
  );
}

/**
 * Runs the action and shows its error. The key redraws the fields with what the
 * person typed after a mistake, because React clears a form when its action ends.
 */
function Form({ action, start = {}, button, children }: { action: Action; start?: Values; button: string; children: (values: Values) => React.ReactNode }) {
  const [state, submit] = useActionState(action, { error: "", values: start, tries: 0 });
  return (
    <form action={submit} className="f">
      <div key={state.tries}>{children(state.values)}</div>
      {state.error && (
        <p className="error" role="alert">
          {state.error}
        </p>
      )}
      <Submit>{button}</Submit>
    </form>
  );
}

function KitchenFields({ values: v }: { values: Values }) {
  const id = useId();
  return (
    <>
      <Field name="phone" label="Phone / WhatsApp number" values={v} required type="tel" inputMode="numeric" autoComplete="tel-national" maxLength={16} placeholder="10 digits" hint="Only customers who have paid can see it." />
      <div className="field">
        <label htmlFor={id}>Your dishes and prices</label>
        <textarea id={id} name="dishes" rows={6} required defaultValue={v.dishes} placeholder={"Khichdi kheema - 80\nDal chawal - 50"} aria-describedby={`${id}-hint`} />
        <small id={`${id}-hint`}>One dish on each line, with its price. Add as many as you like.</small>
      </div>
      <Pick name="food" label="Food type" first="Choose" options={Object.entries(FOOD)} values={v} />
      <Pick name="handover" label="Pickup or delivery" first="Choose" options={Object.entries(HANDOVER)} values={v} />
      <Field name="timing" label="Timing (optional)" values={v} maxLength={200} placeholder="Order before 10 pm. Pickup from 3:30 am." />
      <LocationField lat={v.lat} lng={v.lng} />
      <label className="tick">
        {/* Ticked for a new form. After that, it keeps what the family chose. */}
        <input type="checkbox" name="showLocation" defaultChecked={!("handover" in v) || v.showLocation === "on"} />
        <span>
          Customers who have paid can see my exact location on Google Maps. Remove the tick if you want to send it yourself when someone orders.
        </span>
      </label>
    </>
  );
}

export function ListForm({ action, areas, price }: { action: Action; areas: [number, string][]; price: number }) {
  return (
    <Form action={action} button={`Continue to pay ₹${price}`}>
      {(v) => (
        <>
          <Field name="name" label="Kitchen name" values={v} required maxLength={60} placeholder="Ayesha's Kitchen" />
          <Field name="ownerName" label="Your name" values={v} required maxLength={60} autoComplete="name" />
          <Pick name="areaId" label="Area" first="Choose your area" options={areas} values={v} />
          <KitchenFields values={v} />
          <input className="trap" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
        </>
      )}
    </Form>
  );
}

export function EditForm({ action, start }: { action: Action; start: Values }) {
  return (
    <Form action={action} start={start} button="Save changes">
      {(v) => <KitchenFields values={v} />}
    </Form>
  );
}

export function PhotoForm({ add, room }: { add: (form: FormData) => Promise<{ error: string }>; room: number }) {
  const id = useId();
  const router = useRouter();
  const [busy, setBusy] = useState("");
  const [errors, setErrors] = useState<string[]>([]);

  const upload = async (input: HTMLInputElement) => {
    const files = [...(input.files ?? [])];
    const problems = files.length > room ? [`Only ${room} more could be added, so the rest were left out.`] : [];
    const chosen = files.slice(0, room);
    setErrors([]);
    for (const [i, file] of chosen.entries()) {
      setBusy(`Adding photo ${i + 1} of ${chosen.length}...`);
      try {
        const form = new FormData();
        form.set("photo", await shrink(file));
        const { error } = await add(form);
        if (error) problems.push(`${file.name}: ${error}`);
      } catch {
        problems.push(`${file.name}: this photo could not be added. Please try again.`);
      }
    }
    input.value = "";
    setBusy("");
    setErrors(problems);
    router.refresh();
  };
  return (
    <div className="f field">
      <label htmlFor={id}>Add photos</label>
      <input id={id} type="file" accept="image/*" multiple disabled={!!busy} onChange={(e) => upload(e.currentTarget)} />
      <small role="status">{busy || `You can choose many photos together. ${room} more can be added.`}</small>
      {errors.length > 0 && (
        <div className="error" role="alert">
          {errors.map((e) => (
            <p key={e}>{e}</p>
          ))}
        </div>
      )}
    </div>
  );
}

const STARS: [number, string][] = [
  [5, "5 - Very good"],
  [4, "4 - Good"],
  [3, "3 - Okay"],
  [2, "2 - Not good"],
  [1, "1 - Bad"],
];

export function ReviewForm({ action, start }: { action: Action; start: Values }) {
  const id = useId();
  return (
    <Form action={action} start={start} button={start.text ? "Update my review" : "Post my review"}>
      {(v) => (
        <>
          <Pick name="rating" label="Rating" first="Choose a rating" options={STARS} values={v} />
          <div className="field">
            <label htmlFor={id}>Your review</label>
            <textarea id={id} name="text" rows={3} required maxLength={500} defaultValue={v.text} />
            <small>Your first name will show with it.</small>
          </div>
        </>
      )}
    </Form>
  );
}

export function LoginForm({ action }: { action: Action }) {
  return (
    <Form action={action} button="Sign in">
      {() => <Field name="password" label="Password" values={{}} type="password" autoComplete="current-password" required />}
    </Form>
  );
}
