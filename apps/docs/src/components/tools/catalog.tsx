import { useState } from 'react';
import {
  ArrowRight, AudioLines, Film, LayoutTemplate, MessageSquareText, QrCode, Search, Settings2, Sticker, Webhook,
} from 'lucide-react';
import { publicTools, publicToolText, toolUrl, type PublicTool } from '@/lib/public-tools';
import { localizePath, type Locale } from '@/lib/i18n';
import { useLocale, useUiStrings } from '@/lib/ui-strings';
import '@/styles/tools.css';

const icons = {
  sticker: Sticker, message: MessageSquareText, film: Film, audio: AudioLines,
  qr: QrCode, templates: LayoutTemplate, webhook: Webhook, settings: Settings2,
};
const categories = ['All', 'Media', 'Messaging', 'Developer'] as const;

function toolText(tool: PublicTool, locale: Locale): [string, string] {
  return locale === 'en' ? [tool.title, tool.description] : publicToolText[locale][tool.id];
}

function ToolCard({ tool, featured = false }: { tool: PublicTool; featured?: boolean }) {
  const Icon = icons[tool.icon];
  const t = useUiStrings().tools;
  const locale = useLocale();
  const [title, description] = toolText(tool, locale);
  return (
    <a href={localizePath(toolUrl(tool.id), locale)} className={`tools-card${featured ? ' tools-card-featured' : ''}`} data-category={tool.category}>
      <span className="tools-card-icon"><Icon aria-hidden size={21} strokeWidth={1.8} /></span>
      <h2>{title}</h2>
      <p>{description}</p>
      <span className="tools-card-link">{t.open} <ArrowRight aria-hidden size={16} /></span>
    </a>
  );
}

export function ToolsCatalog() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<(typeof categories)[number]>('All');
  const t = useUiStrings().tools;
  const locale = useLocale();
  const query = search.trim().toLowerCase();
  const showFeatured = !query && category === 'All';
  const results = publicTools.filter((tool) => (
    (category === 'All' || category === tool.category) &&
    toolText(tool, locale).join(' ').toLowerCase().includes(query)
  ));

  return (
    <div className="tools-catalog">
      <div className="tools-toolbar">
        <div className="tools-filter" role="group" aria-label={t.filter}>
          {categories.map((value) => (
            <button key={value} type="button" aria-pressed={category === value} onClick={() => setCategory(value)}>{t.categories[value]}</button>
          ))}
        </div>
        <label className="tools-search">
          <Search aria-hidden size={17} />
          <input aria-label={t.find} type="search" placeholder={t.find} value={search} onChange={(event) => setSearch(event.target.value)} />
        </label>
      </div>
      {showFeatured && <div className="tools-featured">{publicTools.slice(0, 2).map((tool) => <ToolCard key={tool.id} tool={tool} featured />)}</div>}
      {results.length ? (
        <div className="tools-grid">{(showFeatured ? results.slice(2) : results).map((tool) => <ToolCard key={tool.id} tool={tool} />)}</div>
      ) : <p className="tools-empty" role="status">{t.empty}</p>}
    </div>
  );
}
