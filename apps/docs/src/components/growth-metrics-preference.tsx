import { useEffect, useRef, useState } from 'react';
import { GROWTH_METRICS_PREFERENCE, growthMetricsEnabled, recordGrowthEvent, type GrowthGuide } from '@/lib/growth-metrics';
import { useLocale, useUiStrings } from '@/lib/ui-strings';

export function useGrowthMetricsEnabled() {
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const refresh = () => setEnabled(growthMetricsEnabled());
    refresh();
    window.addEventListener('storage', refresh);
    window.addEventListener('growth-metrics-change', refresh);
    return () => {
      window.removeEventListener('storage', refresh);
      window.removeEventListener('growth-metrics-change', refresh);
    };
  }, []);

  return enabled;
}

export function GrowthMetricsPreference({ quickstart = false, guide }: { quickstart?: boolean; guide?: GrowthGuide }) {
  const enabled = useGrowthMetricsEnabled();
  const [error, setError] = useState(false);
  const recorded = useRef(false);
  const locale = useLocale();
  const t = useUiStrings().metrics;

  useEffect(() => {
    if (!enabled || recorded.current) return;
    recorded.current = true;
    if (quickstart) recordGrowthEvent({ event: 'quick_start_open', source: 'quickstart' });
    if (guide) recordGrowthEvent({ event: 'guide_open', source: guide, locale });
  }, [enabled, quickstart, guide, locale]);

  return (
    <div className="my-4 text-sm text-fd-muted-foreground">
      <label className="inline-flex items-center gap-2">
        <input type="checkbox" checked={enabled} onChange={({ currentTarget }) => {
          try {
            window.localStorage.setItem(GROWTH_METRICS_PREFERENCE, currentTarget.checked ? 'on' : 'off');
            window.dispatchEvent(new Event('growth-metrics-change'));
            setError(false);
          } catch {
            setError(true);
          }
        }} />
        {t.label}
      </label>
      <p className="my-1">{t.note}</p>
      {error && <p role="status">{t.failed}</p>}
    </div>
  );
}
