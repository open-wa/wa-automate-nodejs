import { useState } from 'react';
import { ArrowRight, CalendarDays, ClipboardList, Headphones, Package } from 'lucide-react';
import { getCountries, getCountryCallingCode, parsePhoneNumberFromString, type CountryCode } from 'libphonenumber-js/min';
import { messagePresets } from '../../../../dashboard-neo/src/lib/studio/public-presets';
import { CopyButton, DownloadButton, Panel, RunButton, ToolError, Workspace, useToolJob } from './shared';

const display = new Intl.DisplayNames(['en'], { type: 'region' });
const countries = getCountries().map((id) => ({ id, name: display.of(id) ?? id, code: getCountryCallingCode(id) }))
  .sort((a, b) => a.name.localeCompare(b.name));

export function WhatsAppLinkBuilder() {
  const [country, setCountry] = useState<CountryCode>('GB');
  const [number, setNumber] = useState('');
  const [message, setMessage] = useState('');
  const job = useToolJob<{ url: string; qr: string; phone: string }>();

  const build = async () => {
    const phone = parsePhoneNumberFromString(number, { defaultCountry: country, extract: false });
    if (!phone?.isValid() || phone.ext) throw new Error('Enter a valid mobile number. Choose its country or paste the full number starting with +.');
    const url = new URL(`https://wa.me/${phone.number.slice(1)}`);
    if (message.trim()) url.searchParams.set('text', message);
    const { default: QRCode } = await import('qrcode');
    try {
      const qr = await QRCode.toDataURL(url.href, { errorCorrectionLevel: 'M', width: 420, margin: 3 });
      return { url: url.href, qr, phone: phone.formatInternational() };
    } catch {
      throw new Error('The message is too long for the QR code. Shorten it and try again.');
    }
  };

  return (
    <Workspace>
      <Panel title="Set up your link">
        <form className="tool-form" onSubmit={(event) => { event.preventDefault(); void job.run(build); }}>
          <label className="tool-field">Country or region
            <select value={country} onChange={(event) => { setCountry(event.target.value as CountryCode); job.reset(); }}>
              {countries.map(({ id, name, code }) => <option key={id} value={id}>{name} (+{code})</option>)}
            </select>
          </label>
          <label className="tool-field">Phone number
            <input type="tel" autoComplete="tel" placeholder="07700 900123 or +44 7700 900123" value={number} onChange={(event) => { setNumber(event.target.value); job.reset(); }} />
          </label>
          <label className="tool-field">Prefilled message (optional)
            <textarea maxLength={500} value={message} onChange={(event) => { setMessage(event.target.value); job.reset(); }} />
          </label>
          <RunButton label="Create link and QR code" running={job.running} disabled={!number.trim()} />
          <ToolError error={job.error} />
        </form>
      </Panel>
      <Panel title="Your link and QR code">
        {job.result ? <>
          <p>Opens a chat with {job.result.phone}.</p>
          <pre aria-label="Click-to-chat link">{job.result.url}</pre>
          <div className="tool-preview"><img className="tool-qr" src={job.result.qr} alt="QR code for the WhatsApp click-to-chat link" /></div>
          <div className="tool-actions">
            <CopyButton value={job.result.url} label="Copy link" />
            <DownloadButton href={job.result.qr} filename="whatsapp-qr.png" label="Download QR code" />
          </div>
        </> : <p className="tools-empty" role="status">Enter a phone number to make a shareable WhatsApp link and QR code.</p>}
      </Panel>
    </Workspace>
  );
}

const templateIcons = { booking: CalendarDays, reply: Package, list: Headphones, form: ClipboardList };

export function MessageTemplates() {
  return <div className="tools-featured tools-catalog">
    {messagePresets.map((preset) => {
      const Icon = templateIcons[preset.kind];
      return (
        <a key={preset.id} className="tools-card" data-category="Messaging" href={`/docs/tools/message-studio?preset=${preset.id}`}>
          <span className="tools-card-icon"><Icon aria-hidden size={21} strokeWidth={1.8} /></span>
          <h2>{preset.title}</h2>
          <p>{preset.description}</p>
          <span className="tools-card-link">Edit in Message Studio <ArrowRight aria-hidden size={16} /></span>
        </a>
      );
    })}
  </div>;
}
