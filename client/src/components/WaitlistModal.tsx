import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { CheckCircle2, Loader2 } from "lucide-react";
import { trackLead } from "@/lib/metaPixel";
import { trackGa } from "@/lib/analytics";

const EMAIL_RE = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/;
const FALLBACK_ERROR =
  "Something went wrong. Please try again, or email ken@wellnessforzebras.com.";

async function readErrorMessage(response: Response): Promise<string> {
  try {
    const data: unknown = await response.json();
    const msg = (data as { message?: unknown } | null)?.message;
    if (typeof msg === "string" && msg.trim()) return msg;
  } catch {
    /* non-JSON body */
  }
  return FALLBACK_ERROR;
}

// Both home page forms share this state, including an in-flight request.
export function useWaitlist() {
  const [email, setEmail] = useState("");
  const [pending, setPending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const busy = useRef(false);

  function update(value: string) {
    setError("");
    setEmail(value);
  }

  async function submit(e: FormEvent<HTMLFormElement>, modal: boolean) {
    e.preventDefault();
    if (busy.current || sent) return;
    const trimmed = email.trim();
    if (!EMAIL_RE.test(trimmed)) {
      setError("Please enter a valid email address, like name@example.com.");
      e.currentTarget.querySelector<HTMLInputElement>('input[type=email]')?.focus();
      return;
    }
    const website = new FormData(e.currentTarget).get("website") || "";
    busy.current = true;
    setPending(true);
    setError("");
    try {
      const response = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: trimmed, website }),
      });
      if (!response.ok) {
        setError(await readErrorMessage(response));
        return;
      }
      setSent(true);
      setEmail("");
    } catch {
      setError(FALLBACK_ERROR);
      return;
    } finally {
      busy.current = false;
      setPending(false);
    }
    trackLead({ content_name: modal ? "Waitlist modal" : "Hero waitlist" });
    trackGa("generate_lead", { form: modal ? "waitlist_modal" : "hero" });
  }

  return { email, update, sent, pending, error, submit };
}

interface WaitlistModalProps {
  scenery?: React.ReactNode;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  waitlist?: ReturnType<typeof useWaitlist>;
}

export default function WaitlistModal({ open, onOpenChange, waitlist, scenery }: WaitlistModalProps) {
  const local = useWaitlist();
  const { email, update, pending: isSubmitting, sent: isSubmitted, error: emailError, submit } = waitlist ?? local;
  const emailRef = useRef<HTMLInputElement>(null);
  const confirmation = useRef<HTMLHeadingElement>(null);
  const trigger = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;
    if (emailError) emailRef.current?.focus();
    if (isSubmitted) confirmation.current?.focus();
  }, [open, emailError, isSubmitted]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        onOpenAutoFocus={(event) => {
          trigger.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
          event.preventDefault();
          (isSubmitted ? confirmation.current : emailRef.current)?.focus();
        }}
        onCloseAutoFocus={(event) => {
          if (!trigger.current?.isConnected) return;
          event.preventDefault();
          trigger.current.focus({ preventScroll: true });
        }}
        className="bg-[#EBE8E1] border border-[#3D3733]/15 w-[calc(100vw-2rem)] max-w-[calc(100vw-2rem)] sm:w-full sm:max-w-md rounded-2xl">
        {!isSubmitted ? (
          <>
            <DialogHeader>
              <DialogTitle className="text-2xl font-serif text-[#0F2A22]">
                Join the waitlist
              </DialogTitle>
              <DialogDescription className="text-[#3D3733]/80 leading-relaxed">
                Get first access to the full 30-day set and founder pricing on the first batch. No payment required.
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={(e) => submit(e, true)} noValidate className="space-y-4 mt-2">
              <div className="absolute left-[-9999px] top-[-9999px]" aria-hidden="true">
                <label htmlFor="modal-website-hp">Website (leave blank)</label>
                <input id="modal-website-hp" type="text" name="website" tabIndex={-1} autoComplete="off" />
              </div>
              <div>
                <label htmlFor="waitlist-modal-email" className="sr-only">
                  Email address
                </label>
                <input
                  ref={emailRef}
                  id="waitlist-modal-email"
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="your.email@example.com"
                  value={email}
                  readOnly={isSubmitting}
                  onChange={(e) => update(e.target.value)}
                  aria-label="Email address for waitlist signup"
                  aria-invalid={emailError ? "true" : undefined}
                  aria-describedby={emailError ? "waitlist-modal-email-error" : undefined}
                  className="w-full px-5 py-4 bg-white/80 border border-[#3D3733]/15 rounded-2xl text-[#3D3733] focus:outline-none focus:border-[#B36B4D] focus:bg-white transition-colors placeholder:text-[#8A857C]/60"
                />
                {emailError && (
                  <p id="waitlist-modal-email-error" role="alert" className="mt-2 text-sm font-medium text-[#9B2C2C]">
                    {emailError}
                  </p>
                )}
              </div>
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-4 rounded-2xl bg-[#0F2A22] text-white font-bold uppercase tracking-[0.2em] text-sm hover:bg-[#B36B4D] transition-colors shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 motion-safe:animate-spin" aria-hidden="true" />
                    Joining…
                  </>
                ) : (
                  "Join the waitlist"
                )}
              </button>
              <p className="text-xs text-center text-[#3D3733]/60">
                We use your email only to notify you about ZebraThrive. Unsubscribe any time.
              </p>
            </form>
          </>
        ) : (
          <div className="text-center py-4">
            <div className="w-14 h-14 mx-auto mb-4 rounded-full bg-[#B36B4D]/10 flex items-center justify-center">
              <CheckCircle2 className="w-8 h-8 text-[#B36B4D]" aria-hidden="true" />
            </div>
            <DialogTitle ref={confirmation} tabIndex={-1} className="text-2xl font-serif text-[#0F2A22] mb-3">
              You're on the list
            </DialogTitle>
            <DialogDescription className="text-[#3D3733]/80 leading-relaxed">
              We’ll email you at launch with first access and founder pricing.
            </DialogDescription>
          </div>
        )}
        {scenery}
      </DialogContent>
    </Dialog>
  );
}
