"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useRef, useState } from "react";
import { useFormStatus } from "react-dom";
import { finishPayment, payForAccess, payForListing } from "@/app/actions";
import { SITE_NAME } from "@/lib/site";

export function Submit({ children, className = "btn" }: { children: React.ReactNode; className?: string }) {
  const { pending } = useFormStatus();
  return (
    <button className={className} disabled={pending}>
      {pending ? "Please wait..." : children}
    </button>
  );
}

export function SearchForm({ areas }: { areas: { slug: string; path: string; name: string }[] }) {
  const path = usePathname();
  const query = useSearchParams();
  const area = query.get("area") ?? areas.find((a) => a.path === path)?.slug ?? "";
  const q = query.get("q") ?? "";
  return (
    <form className="find" action="/find" role="search" key={`${area}|${q}`}>
      <select name="area" aria-label="Area" defaultValue={area}>
        <option value="">All areas</option>
        {areas.map((a) => (
          <option key={a.path} value={a.slug}>
            {a.name}
          </option>
        ))}
      </select>
      <input name="q" aria-label="Dish or kitchen" placeholder="Dish or kitchen name" defaultValue={q} maxLength={60} />
      <button>Search</button>
    </form>
  );
}

/** Asks the browser for the person's place, in words they understand when it fails. */
function askLocation(done: (lat: number, lng: number) => void, fail: (message: string) => void) {
  if (!navigator.geolocation) return fail("This browser can't share your location.");
  navigator.geolocation.getCurrentPosition(
    ({ coords }) => done(coords.latitude, coords.longitude),
    (err) =>
      fail(
        err.code === err.PERMISSION_DENIED
          ? "Location is blocked. Allow it in your browser settings and try again."
          : "We could not find your location. Please try again.",
      ),
    { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 },
  );
}

export function NearButton({ on }: { on: boolean }) {
  const router = useRouter();
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);

  const save = (value: string, seconds: number) => {
    document.cookie = `near=${value}; path=/; max-age=${seconds}; samesite=lax`;
    router.refresh();
  };
  const find = () => {
    setBusy(true);
    setNote("");
    askLocation(
      (lat, lng) => {
        setBusy(false);
        save(`${lat.toFixed(3)}_${lng.toFixed(3)}`, 86400); // about 100 m, enough for a distance
      },
      (message) => {
        setBusy(false);
        setNote(message);
      },
    );
  };
  return (
    <p className="near">
      {on ? (
        <button type="button" className="btn o" onClick={() => save("", 0)}>
          Showing nearest first. Turn off
        </button>
      ) : (
        <button type="button" className="btn o" onClick={find} disabled={busy}>
          {busy ? "Finding you..." : "Show kitchens near me"}
        </button>
      )}
      {note && <span role="alert">{note}</span>}
    </p>
  );
}

export function LocationField({ lat, lng }: { lat?: string; lng?: string }) {
  const [place, setPlace] = useState({ lat: lat ?? "", lng: lng ?? "" });
  const [note, setNote] = useState("");
  return (
    <div className="field">
      <b>Your kitchen&apos;s location</b>
      <input type="hidden" name="lat" value={place.lat} />
      <input type="hidden" name="lng" value={place.lng} />
      <div>
        <button
          type="button"
          className="btn o"
          onClick={() => {
            setNote("Finding you...");
            askLocation((a, b) => {
              setPlace({ lat: a.toFixed(6), lng: b.toFixed(6) });
              setNote("");
            }, setNote);
          }}
        >
          {place.lat ? "Update my location" : "Use my current location"}
        </button>
      </div>
      <small role="status">
        {note || (place.lat ? "Location added." : "Press this while you are at home, so customers can find you.")}
      </small>
      {place.lat && (
        <a href={`https://www.google.com/maps/search/?api=1&query=${place.lat},${place.lng}`} target="_blank" rel="noopener noreferrer">
          Check it on Google Maps
        </a>
      )}
    </div>
  );
}

/** Makes any phone photo a small JPEG before it is sent, which also removes its hidden GPS data. */
export async function shrink(file: File) {
  const picture = await createImageBitmap(file);
  const scale = Math.min(1, 900 / Math.max(picture.width, picture.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(picture.width * scale);
  canvas.height = Math.round(picture.height * scale);
  canvas.getContext("2d")!.drawImage(picture, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/jpeg", 0.75));
  if (!blob) throw new Error("Could not read the photo");
  return new File([blob], "photo.jpg", { type: "image/jpeg" });
}

type RazorpayAnswer = { razorpay_payment_id: string; razorpay_signature: string };
declare global {
  interface Window {
    Razorpay?: new (options: object) => { open(): void };
  }
}

const loadRazorpay = () =>
  new Promise<void>((done, fail) => {
    if (window.Razorpay) return done();
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => done();
    script.onerror = () => fail(new Error("Razorpay did not load"));
    document.body.append(script);
  });

type PayProps = { children: React.ReactNode; about: string; next: string; token?: string; name?: string; email?: string; phone?: string };

/** Pays for a listing when it gets a kitchen's token, and for customer access when it doesn't. */
export function PayButton({ children, about, next, token, name, email, phone }: PayProps) {
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");

  const stop = (message = "") => {
    setBusy(false);
    setNote(message);
  };
  const pay = async () => {
    setBusy(true);
    setNote("");
    try {
      const [start] = await Promise.all([token ? payForListing(token) : payForAccess(), loadRazorpay()]);
      if ("error" in start) return stop(start.error);
      const { key, orderId, paise } = start.order;
      new window.Razorpay!({
        key,
        amount: paise,
        currency: "INR",
        order_id: orderId,
        name: SITE_NAME,
        description: about,
        prefill: { name, email, contact: phone },
        theme: { color: "#0b4a8f" },
        modal: { ondismiss: () => stop() },
        handler: async (a: RazorpayAnswer) => {
          const good = await finishPayment(orderId, a.razorpay_payment_id, a.razorpay_signature).catch(() => false);
          if (good) window.location.assign(next);
          else stop("If money was taken, your payment is safe. Please refresh this page in one minute.");
        },
      }).open();
    } catch (err) {
      console.error(err);
      stop("Payment could not open. Please check your internet and try again.");
    }
  };
  return (
    <div>
      <button type="button" className="btn" onClick={pay} disabled={busy}>
        {busy ? "Please wait..." : children}
      </button>
      {note && (
        <p className="error" role="alert">
          {note}
        </p>
      )}
    </div>
  );
}

export function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button type="button" className="btn o" onClick={() => navigator.clipboard.writeText(text).then(() => setCopied(true))}>
      {copied ? "Copied" : "Copy link"}
    </button>
  );
}

const TILES = 5;

/** The photos on a kitchen's page. Any photo opens a large view that people can swipe through. */
export function Gallery({ photos, name }: { photos: string[]; name: string }) {
  const box = useRef<HTMLDialogElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(0);
  if (!photos.length) return null;
  const more = photos.length - TILES;

  const go = (i: number, behavior: ScrollBehavior = "smooth") =>
    strip.current?.scrollTo({ left: i * strip.current.clientWidth, behavior });
  const open = (i: number) => {
    box.current?.showModal();
    setAt(i);
    go(i, "instant");
  };
  return (
    <>
      <div className="shots" data-n={Math.min(photos.length, TILES)}>
        {photos.slice(0, TILES).map((src, i) => (
          <button type="button" key={src} onClick={() => open(i)} aria-label={`Open photo ${i + 1} of ${photos.length}`}>
            <img src={src} alt={`Food from ${name}, photo ${i + 1}`} />
            {i === TILES - 1 && more > 0 && <span>+{more} more</span>}
          </button>
        ))}
      </div>
      <dialog
        ref={box}
        className="view"
        aria-label={`Photos of ${name}`}
        onKeyDown={(e) => {
          const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
          if (!step) return;
          e.preventDefault();
          go(at + step);
        }}
      >
        <p>
          <span>
            {at + 1} of {photos.length}
          </span>
          <button type="button" className="btn o" onClick={() => box.current?.close()}>
            Close
          </button>
        </p>
        <div ref={strip} onScroll={(e) => setAt(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}>
          {photos.map((src, i) => (
            <img key={src} src={src} alt={`Food from ${name}, photo ${i + 1}`} loading="lazy" />
          ))}
        </div>
        {photos.length > 1 && (
          <p>
            <button type="button" className="btn o" disabled={at === 0} onClick={() => go(at - 1)}>
              Previous
            </button>
            <button type="button" className="btn o" disabled={at === photos.length - 1} onClick={() => go(at + 1)}>
              Next
            </button>
          </p>
        )}
      </dialog>
    </>
  );
}
