import { useMemo, useState } from 'react';
import { ArrowRight, CalendarDays, ClipboardList, Headphones, Package } from 'lucide-react';
import { getCountries, getCountryCallingCode, parsePhoneNumberFromString, type CountryCode } from 'libphonenumber-js/min';
import { messagePresets } from '../../../../dashboard-neo/src/lib/studio/public-presets';
import { localizePath } from '@/lib/i18n';
import { useLocale } from '@/lib/ui-strings';
import { CopyButton, DownloadButton, Panel, RunButton, ToolError, Workspace, useToolJob } from './shared';

const builderText = {
  en: {
    setup: 'Set up your link', country: 'Country or region', phone: 'Phone number',
    placeholder: '07700 900123 or +44 7700 900123', message: 'Prefilled message (optional)',
    create: 'Create link and QR code', result: 'Your link and QR code', opens: 'Opens a chat with',
    link: 'Click-to-chat link', qr: 'QR code for the WhatsApp click-to-chat link',
    copy: 'Copy link', download: 'Download QR code',
    empty: 'Enter a phone number to make a shareable WhatsApp link and QR code.',
    invalid: 'Enter a valid mobile number. Choose its country or paste the full number starting with +.',
    tooLong: 'The message is too long for the QR code. Shorten it and try again.',
  },
  ar: {
    setup: 'إعداد رابط واتساب', country: 'البلد أو المنطقة', phone: 'رقم الهاتف',
    placeholder: '+44 7700 900123', message: 'رسالة جاهزة (اختياري)',
    create: 'إنشاء الرابط ورمز QR', result: 'رابط المحادثة ورمز QR', opens: 'يفتح الرابط محادثة مع الرقم',
    link: 'رابط محادثة واتساب', qr: 'رمز QR لفتح محادثة واتساب',
    copy: 'نسخ الرابط', download: 'تنزيل رمز QR',
    empty: 'أدخل رقم الهاتف لإنشاء رابط واتساب ورمز QR يمكنك مشاركتهما.',
    invalid: 'أدخل رقم هاتف صحيحًا. اختر البلد أو الصق الرقم كاملًا مع علامة + ورمز البلد.',
    tooLong: 'الرسالة طويلة جدًا لرمز QR. اختصرها وحاول مرة أخرى.',
  },
};

export function WhatsAppLinkBuilder() {
  const language = useLocale() === 'ar' ? 'ar' : 'en';
  const text = builderText[language];
  const countries = useMemo(() => {
    const display = new Intl.DisplayNames([language], { type: 'region' });
    const collator = new Intl.Collator(language);
    return getCountries().map((id) => ({ id, name: display.of(id) ?? id, code: getCountryCallingCode(id) }))
      .sort((a, b) => collator.compare(a.name, b.name));
  }, [language]);
  const [country, setCountry] = useState<CountryCode>('GB');
  const [number, setNumber] = useState('');
  const [message, setMessage] = useState('');
  const job = useToolJob<{ url: string; qr: string; phone: string }>();

  const build = async () => {
    const phone = parsePhoneNumberFromString(number, { defaultCountry: country, extract: false });
    if (!phone?.isValid() || phone.ext) throw new Error(text.invalid);
    const url = new URL(`https://wa.me/${phone.number.slice(1)}`);
    if (message.trim()) url.searchParams.set('text', message);
    const { default: QRCode } = await import('qrcode');
    try {
      const qr = await QRCode.toDataURL(url.href, { errorCorrectionLevel: 'M', width: 420, margin: 3 });
      return { url: url.href, qr, phone: phone.formatInternational() };
    } catch {
      throw new Error(text.tooLong);
    }
  };

  return (
    <Workspace>
      <Panel title={text.setup}>
        <form className="tool-form" onSubmit={(event) => { event.preventDefault(); void job.run(build); }}>
          <label className="tool-field">{text.country}
            <select value={country} onChange={(event) => { setCountry(event.target.value as CountryCode); job.reset(); }}>
              {countries.map(({ id, name, code }) => <option key={id} value={id}>{name} (+{code})</option>)}
            </select>
          </label>
          <label className="tool-field">{text.phone}
            <input type="tel" autoComplete="tel" dir="ltr" placeholder={text.placeholder} value={number} onChange={(event) => { setNumber(event.target.value); job.reset(); }} />
          </label>
          <label className="tool-field">{text.message}
            <textarea dir="auto" maxLength={500} value={message} onChange={(event) => { setMessage(event.target.value); job.reset(); }} />
          </label>
          <RunButton label={text.create} running={job.running} disabled={!number.trim()} />
          <ToolError error={job.error} />
        </form>
      </Panel>
      <Panel title={text.result}>
        {job.result ? <>
          <p>{text.opens} <bdi dir="ltr">{job.result.phone}</bdi>.</p>
          <pre dir="ltr" aria-label={text.link}>{job.result.url}</pre>
          <div className="tool-preview"><img className="tool-qr" src={job.result.qr} alt={text.qr} /></div>
          <div className="tool-actions">
            <CopyButton value={job.result.url} label={text.copy} />
            <DownloadButton href={job.result.qr} filename="whatsapp-qr.png" label={text.download} />
          </div>
        </> : <p className="tools-empty" role="status">{text.empty}</p>}
      </Panel>
    </Workspace>
  );
}

const templateIcons = { booking: CalendarDays, reply: Package, list: Headphones, form: ClipboardList };

export function MessageTemplates() {
  const locale = useLocale();
  return <div className="tools-featured tools-catalog">
    {messagePresets.map((preset) => {
      const Icon = templateIcons[preset.kind];
      return (
        <a key={preset.id} className="tools-card" data-category="Messaging" href={localizePath(`/docs/tools/message-studio?preset=${preset.id}`, locale)}>
          <span className="tools-card-icon"><Icon aria-hidden size={21} strokeWidth={1.8} /></span>
          <h2>{preset.title}</h2>
          <p>{preset.description}</p>
          <span className="tools-card-link">Edit in Message Studio <ArrowRight aria-hidden size={16} /></span>
        </a>
      );
    })}
  </div>;
}
