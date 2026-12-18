import * as React from 'react';
import { ArrowUpRight, Ticket } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@open-wa/ui-components/dialog';
import { recordCheckoutContinue } from '@/lib/growth-metrics';
import { WallyPicture } from '@/components/wally-picture';
import { buildLicenseCheckoutUrl, LICENSE_DASHBOARD_URL, emptyLicenseDetails, type LicenseCheckoutDetails } from '@/lib/license-checkout';

type CheckoutContext = { signedIn: boolean; openCheckout: (details: Partial<LicenseCheckoutDetails>, trigger: HTMLElement) => void };
const LicenseCheckoutContext = React.createContext<CheckoutContext | null>(null);
export function useLicenseAccount() { return React.useContext(LicenseCheckoutContext); }

function CheckoutIntroduction() {
  return <div className="license-config-intro">
    <WallyPicture width={92} sizes="84px" alt="Wally, the open-wa mascot" loading="lazy" />
    <p>Add your details once, then sign in to your open-wa account to finish checkout.</p>
  </div>;
}

export function LicenseCheckoutForm({ details, onChange }: {
  details: LicenseCheckoutDetails;
  onChange: (details: LicenseCheckoutDetails) => void;
}) {
  const id = React.useId();
  const [error, setError] = React.useState('');
  function update(key: keyof LicenseCheckoutDetails, value: string) {
    setError('');
    onChange({ ...details, [key]: value });
  }
  return <form className="license-config-form" onSubmit={(event) => {
    event.preventDefault();
    if (!/^[+\d ()-]+$/.test(details.phone) || !/^[1-9]\d{7,14}$/.test(details.phone.replace(/\D/g, ''))) {
      setError('Enter an international WhatsApp number, including its country code.');
      event.currentTarget.querySelector<HTMLInputElement>('[name="phone"]')?.focus();
      return;
    }
    const url = buildLicenseCheckoutUrl(details);
    recordCheckoutContinue();
    window.location.assign(url);
  }}>
    <label htmlFor={`${id}-tier`}>License</label>
    <select id={`${id}-tier`} value={details.tier} required onChange={(event) => update('tier', event.target.value)}>
      <option value="" disabled>Choose a license</option>
      <option value="insiders">Insiders</option>
      <option value="restricted">Restricted</option>
    </select>
    <label htmlFor={`${id}-github`}>GitHub username</label>
    <input id={`${id}-github`} name="github" value={details.github} onChange={(event) => update('github', event.target.value)} placeholder="Your GitHub username" required maxLength={40} pattern="@?[A-Za-z0-9]([A-Za-z0-9]|-(?=[A-Za-z0-9])){0,38}" autoCapitalize="none" spellCheck={false} autoComplete="username" />
    <label htmlFor={`${id}-phone`}>WhatsApp number</label>
    <input id={`${id}-phone`} name="phone" value={details.phone} onChange={(event) => update('phone', event.target.value)} placeholder="e.g. +44 7700 900123" required type="tel" inputMode="tel" autoComplete="tel" maxLength={32} aria-describedby={`${id}-phone-help${error ? ` ${id}-error` : ''}`} aria-invalid={error ? true : undefined} />
    <p id={`${id}-phone-help`} className="license-config-help">Include the country code. Use the WhatsApp account you want to license.</p>
    <label htmlFor={`${id}-use-case`}>What will you use open-wa for?</label>
    <textarea id={`${id}-use-case`} name="useCase" value={details.useCase} onChange={(event) => update('useCase', event.target.value)} placeholder="e.g. Send order updates from our shop" required maxLength={1000} rows={3} />
    {details.session ? <p className="license-config-help">Session: <code>{details.session}</code>. This reference will be included with your use case.</p> : null}
    {error ? <p id={`${id}-error`} role="alert" className="license-config-error">{error}</p> : null}
    <button type="submit" className="license-config-submit">Continue to open-wa <ArrowUpRight size={18} aria-hidden="true" /></button>
    <p className="license-config-help license-config-footer">Your details will be prefilled. Review the license and current price before paying.</p>
  </form>;
}

export function LicenseCheckoutProvider({ children }: { children: React.ReactNode }) {
  const [signedIn, setSignedIn] = React.useState(false);
  const session = React.useRef<{ controller: AbortController; result: Promise<boolean> } | null>(null);
  React.useEffect(() => {
    const invalidate = () => {
      session.current?.controller.abort();
      session.current = null;
      setSignedIn(false);
    };
    const refresh = () => {
      if (document.visibilityState !== 'visible' || !document.hasFocus()) return invalidate();
      // Mount, pageshow, visibility and focus can arrive after the same read completes.
      if (session.current) return;
      const controller = new AbortController();
      // A click can join this read. Allow the upstream five-second timeout plus transit.
      const signal = AbortSignal.any([controller.signal, AbortSignal.timeout(6000)]);
      const result = fetch('/api/license-session', { cache: 'no-store', signal })
        .then(async (response) => {
          if (!response.ok) throw new Error('Account status unavailable');
          const status = await response.json() as { signedIn: boolean };
          if (typeof status?.signedIn !== 'boolean') throw new Error('Invalid account status');
          if (!signal.aborted) setSignedIn(status.signedIn);
          return status.signedIn;
        })
        .catch(() => {
          if (!controller.signal.aborted) session.current = null;
          return false;
        });
      session.current = { controller, result };
    };
    refresh();
    window.addEventListener('pagehide', invalidate);
    window.addEventListener('blur', invalidate);
    window.addEventListener('pageshow', refresh);
    window.addEventListener('focus', refresh);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      session.current?.controller.abort();
      session.current = null;
      window.removeEventListener('pagehide', invalidate);
      window.removeEventListener('blur', invalidate);
      window.removeEventListener('pageshow', refresh);
      window.removeEventListener('focus', refresh);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, []);
  const [open, setOpen] = React.useState(false);
  const [details, setDetails] = React.useState<LicenseCheckoutDetails>(emptyLicenseDetails);
  const trigger = React.useRef<HTMLElement | null>(null);
  const openCheckout = React.useCallback(async (initial: Partial<LicenseCheckoutDetails>, element: HTMLElement) => {
    const check = session.current;
    const manage = await check?.result;
    if (check?.controller.signal.aborted) return;
    if (manage) return window.location.assign(LICENSE_DASHBOARD_URL + '?view=licenses');
    trigger.current = element;
    setDetails((current) => ({ ...current, ...initial }));
    setOpen(true);
  }, []);
  const context = React.useMemo(() => ({ openCheckout, signedIn }), [openCheckout, signedIn]);
  return <LicenseCheckoutContext.Provider value={context}>
    {children}
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="license-config-popup" finalFocus={() => trigger.current?.isConnected ? trigger.current : document.querySelector<HTMLElement>('[data-license-trigger]')}>
        <div className="license-config-heading"><Ticket size={21} aria-hidden="true" /><DialogTitle>Configure your license</DialogTitle></div>
        <DialogDescription className="sr-only">Fill in your license details, then sign in to finish checkout in your open-wa account.</DialogDescription>
        <CheckoutIntroduction />
        <LicenseCheckoutForm details={details} onChange={setDetails} />
      </DialogContent>
    </Dialog>
  </LicenseCheckoutContext.Provider>;
}

export function LicenseCheckoutTrigger({ tier, onClick, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement> & { tier?: LicenseCheckoutDetails['tier'] }) {
  const context = React.useContext(LicenseCheckoutContext);
  return <button {...props} data-license-trigger type="button" aria-label={context?.signedIn ? 'Manage licenses' : props['aria-label']} title={context?.signedIn ? 'Manage licenses' : props.title} aria-haspopup={context?.signedIn ? undefined : 'dialog'} onClick={(event) => {
    onClick?.(event);
    if (!event.defaultPrevented) context?.openCheckout(tier ? { tier } : {}, event.currentTarget);
  }} />;
}

export function LicenseCheckoutPage({ initialDetails }: { initialDetails: LicenseCheckoutDetails }) {
  const [details, setDetails] = React.useState(initialDetails);
  return <main className="license-checkout-page">
    <a href="/" className="license-checkout-home"><img src="/logo.png" width="24" height="24" alt="open-wa logo" />open-wa</a>
    <section className="license-config-card">
      <div className="license-config-heading"><Ticket size={22} aria-hidden="true" /><h1>Configure your license</h1></div>
      <CheckoutIntroduction />
      <LicenseCheckoutForm details={details} onChange={setDetails} />
    </section>
    <a href="/docs/licensing/licensed-features">Compare licensed features</a>
  </main>;
}
