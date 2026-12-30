"use client";

import Link from "next/link";
import { useActionState, useId, useState } from "react";
import { useFormStatus } from "react-dom";
import type { FormState } from "@/lib/form";
import { HANDOVER } from "@/lib/text";

type Action = (state: FormState, form: FormData) => Promise<FormState>;
type Values = Record<string, string>;

export function Submit({ children, className = "btn" }: { children: React.ReactNode; className?: string }) {
  const { pending } = useFormStatus();
  return (
    <button className={className} disabled={pending}>
      {pending ? "Please wait..." : children}
    </button>
  );
}

type FieldProps = { name: string; label: string; hint?: React.ReactNode; values: Values } & React.InputHTMLAttributes<HTMLInputElement>;

function Field({ name, label, hint, values, ...input }: FieldProps) {
  const id = useId();
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <input id={id} name={name} defaultValue={values[name]} aria-describedby={hint ? `${id}-hint` : undefined} {...input} />
      {hint && <small id={`${id}-hint`}>{hint}</small>}
    </div>
  );
}

function Choice({ name, legend, options, values }: { name: string; legend: string; options: [string, string][]; values: Values }) {
  return (
    <fieldset className="choice">
      <legend>{legend}</legend>
      {options.map(([value, label]) => (
        <label key={value}>
          <input type="radio" name={name} value={value} defaultChecked={values[name] === value} required />
          <span>{label}</span>
        </label>
      ))}
    </fieldset>
  );
}

function DishFields({ values }: { values: Values }) {
  return (
    <>
      <Field name="dish" label="Dish name" values={values} required maxLength={60} placeholder="Khichdi kheema" />
      <Field name="price" label="Price for one plate (₹)" values={values} required type="number" inputMode="numeric" min={10} max={5000} />
      <Choice name="food" legend="Veg or non-veg?" values={values} options={[["veg", "Veg"], ["nonveg", "Non-veg"]]} />
      <Field name="dishAbout" label="What comes with it? (optional)" values={values} maxLength={200} placeholder="With khatta and papad" />
    </>
  );
}

function KitchenFields({ values }: { values: Values }) {
  const id = useId();
  return (
    <>
      <Choice name="handover" legend="How will customers get the food?" values={values} options={Object.entries(HANDOVER)} />
      <div className="field">
        <label htmlFor={id}>About your kitchen (optional)</label>
        <textarea id={id} name="about" rows={3} maxLength={600} defaultValue={values.about} placeholder="Timing, how to order, what you are known for" />
      </div>
    </>
  );
}

function FssaiField({ values }: { values: Values }) {
  return (
    <Field
      name="fssai"
      label="FSSAI number"
      values={values}
      inputMode="numeric"
      maxLength={20}
      placeholder="14 digits"
      hint={
        <>
          Needed before your listing goes live. If you don't have it yet, save now and add it later.{" "}
          <Link href="/fssai" target="_blank">
            How to get it
          </Link>
        </>
      }
    />
  );
}

/**
 * Runs the action and shows its error. The key redraws the fields with what the
 * person typed after a mistake, because React clears a form when its action ends.
 */
function Form({ action, start = {}, button, children }: { action: Action; start?: Values; button: string; children: (values: Values) => React.ReactNode }) {
  const [state, submit] = useActionState(action, { error: "", values: start, tries: 0 });
  return (
    <form action={submit} className="form">
      <div key={state.tries} className="form">
        {children(state.values)}
      </div>
      {state.error && (
        <p className="error" role="alert">
          {state.error}
        </p>
      )}
      <Submit>{button}</Submit>
    </form>
  );
}

export function ListForm({ action, areas }: { action: Action; areas: { id: number; label: string }[] }) {
  const areaId = useId();
  return (
    <Form action={action} button="List my food free">
      {(v) => (
        <>
          <h2>Your kitchen</h2>
          <Field name="name" label="Kitchen name" values={v} required maxLength={50} placeholder="Ayesha's Kitchen" />
          <Field name="phone" label="WhatsApp number" values={v} required type="tel" inputMode="numeric" autoComplete="tel-national" maxLength={16} placeholder="10 digits" hint="Customers message you here. We don't print it on the page." />
          <div className="field">
            <label htmlFor={areaId}>Your area</label>
            <select id={areaId} name="areaId" required defaultValue={v.areaId ?? ""}>
              <option value="" disabled>
                Choose your area
              </option>
              {areas.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.label}
                </option>
              ))}
            </select>
            <small>We show only your area, never your address.</small>
          </div>
          <KitchenFields values={v} />
          <FssaiField values={v} />
          <h2>Your first dish</h2>
          <p>You can add as many more as you like after this.</p>
          <DishFields values={v} />
          <input className="trap" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
        </>
      )}
    </Form>
  );
}

export function DishForm({ action, start, button }: { action: Action; start?: Values; button: string }) {
  return (
    <Form action={action} start={start} button={button}>
      {(v) => <DishFields values={v} />}
    </Form>
  );
}

export function KitchenForm({ action, start, needsFssai }: { action: Action; start: Values; needsFssai: boolean }) {
  return (
    <Form action={action} start={start} button="Save kitchen">
      {(v) => (
        <>
          <KitchenFields values={v} />
          {needsFssai && <FssaiField values={v} />}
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

export function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button type="button" className="btn plain" onClick={() => navigator.clipboard.writeText(text).then(() => setCopied(true))}>
      {copied ? "Copied" : "Copy link"}
    </button>
  );
}
