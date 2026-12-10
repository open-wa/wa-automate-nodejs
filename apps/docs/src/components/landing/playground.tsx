import { useEffect, useRef, useState } from 'react';
import { Copy } from 'lucide-react';
import { DOCS_PATHS } from '@/lib/site';
import { CopyButton } from './copy-button';
import { docs, formats, highlight, jobs, type Format, type JobId } from './jobs';
import { playScene } from './scenes';

export function Playground() {
  const [job, setJob] = useState<JobId>('booking');
  const [format, setFormat] = useState<Format>('prompt');
  const [mobileView, setMobileView] = useState<'chat' | 'code'>('chat');
  const [replay, setReplay] = useState(0);
  const stage = useRef<HTMLDivElement>(null);
  const codeRegion = useRef<HTMLDivElement>(null);
  const example = jobs[job];
  const selected = formats[format];

  useEffect(() => {
    if (stage.current) return playScene(stage.current, job);
  }, [job, replay]);

  useEffect(() => {
    if (codeRegion.current) codeRegion.current.scrollTop = 0;
  }, [job, format]);

  return (
    <section id="playground" aria-labelledby="playground-title">
      <h2 className="sr-only" id="playground-title">Playground</h2>

      <div className="bench">
        <div className="jobs" role="group" aria-label="Job">
          {(Object.keys(jobs) as JobId[]).map((id) => (
            <button key={id} type="button" aria-pressed={job === id} onClick={() => setJob(id)}>{jobs[id].tab}</button>
          ))}
        </div>
        <p className="bench-description" aria-live="polite">{example.description}</p>
        <div className="bench-views" role="group" aria-label="Playground view">
          <button type="button" aria-pressed={mobileView === 'chat'} onClick={() => setMobileView('chat')}>Try chat</button>
          <button type="button" aria-pressed={mobileView === 'code'} onClick={() => setMobileView('code')}>View code</button>
        </div>
        <div className="bench-main" data-mobile-view={mobileView}>
          <div className="editor">
            <div className="editor-top">
              <div className="formats" role="group" aria-label="Format">
                {(Object.keys(formats) as Format[]).map((id) => (
                  <button key={id} type="button" aria-pressed={id === format} onClick={() => setFormat(id)}>{formats[id].label}</button>
                ))}
              </div>
              <CopyButton className="icon-copy" icon={Copy} label={'Copy ' + selected.label} value={example[format]} />
            </div>
            <div className="code" ref={codeRegion} tabIndex={0} role="region" aria-label="Example">
              <pre data-language={selected.language}><code dangerouslySetInnerHTML={{ __html: highlight(example[format], selected.language) }} /></pre>
            </div>
            <div className="editor-foot">
              <span className="mono">{selected.file}</span>
              <a href={docs + example.guide}>{example.guideLabel} ↗</a>
            </div>
          </div>

          <div className="stage" ref={stage}>
            <div className="phone">
              <div className="phone-top">
                <b>Simulated chat</b>
                <div className="phone-actions">
                  {example.licensed && <a className="need" href={DOCS_PATHS.pricing}>License required</a>}
                  <button type="button" className="replay" onClick={() => setReplay((value) => value + 1)}>Reset</button>
                </div>
              </div>
              <div className="thread" data-thread aria-live="polite" />
              <p className="hint" data-hint role="status">{example.hint}</p>
            </div>
            <div className="log">
              <p className="log-top" id="activity-title">API activity</p>
              <ol className="mono" tabIndex={0} aria-labelledby="activity-title" data-log />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
