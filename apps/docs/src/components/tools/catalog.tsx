import { useState } from 'react';
import {
  ArrowRight, AudioLines, Film, LayoutTemplate, MessageSquareText, QrCode, Search, Settings2, Sticker, Webhook,
} from 'lucide-react';
import { publicTools, toolUrl, type PublicTool } from '@/lib/public-tools';
import '@/styles/tools.css';

const icons = {
  sticker: Sticker, message: MessageSquareText, film: Film, audio: AudioLines,
  qr: QrCode, templates: LayoutTemplate, webhook: Webhook, settings: Settings2,
};
const categories = ['All', 'Media', 'Messaging', 'Developer'] as const;

function ToolCard({ tool, featured = false }: { tool: PublicTool; featured?: boolean }) {
  const Icon = icons[tool.icon];
  return (
    <a href={toolUrl(tool.id)} className={`tools-card${featured ? ' tools-card-featured' : ''}`} data-category={tool.category}>
      <span className="tools-card-icon"><Icon aria-hidden size={21} strokeWidth={1.8} /></span>
      <h2>{tool.title}</h2>
      <p>{tool.description}</p>
      <span className="tools-card-link">Open tool <ArrowRight aria-hidden size={16} /></span>
    </a>
  );
}

export function ToolsCatalog() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<(typeof categories)[number]>('All');
  const query = search.trim().toLowerCase();
  const showFeatured = !query && category === 'All';
  const results = publicTools.filter((tool) => (
    (category === 'All' || category === tool.category) &&
    `${tool.title} ${tool.description}`.toLowerCase().includes(query)
  ));

  return (
    <div className="tools-catalog">
      <div className="tools-toolbar">
        <div className="tools-filter" role="group" aria-label="Filter tools by category">
          {categories.map((value) => (
            <button key={value} type="button" aria-pressed={category === value} onClick={() => setCategory(value)}>{value}</button>
          ))}
        </div>
        <label className="tools-search">
          <Search aria-hidden size={17} />
          <input aria-label="Find a tool" type="search" placeholder="Find a tool" value={search} onChange={(event) => setSearch(event.target.value)} />
        </label>
      </div>
      {showFeatured && <div className="tools-featured">{publicTools.slice(0, 2).map((tool) => <ToolCard key={tool.id} tool={tool} featured />)}</div>}
      {results.length ? (
        <div className="tools-grid">{(showFeatured ? results.slice(2) : results).map((tool) => <ToolCard key={tool.id} tool={tool} />)}</div>
      ) : <p className="tools-empty" role="status">No tools match. Try a different search or category.</p>}
    </div>
  );
}
