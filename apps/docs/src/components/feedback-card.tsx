import { useEffect, useRef, useState } from 'react';
import { useRouterState } from '@tanstack/react-router';
import { cn } from '@/lib/cn';
import { ThumbsUp, ThumbsDown } from 'lucide-react';
import { CURRENT_VERSION, REPO_URL } from '@/lib/site';
import { useUiStrings } from '@/lib/ui-strings';

const FEEDBACK_TIMEOUT_MS = 8_000;

export function FeedbackCard({ className }: { className?: string }) {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const t = useUiStrings().feedback;
  const requestRef = useRef<AbortController | null>(null);
  const [submitted, setSubmitted] = useState<'yes' | 'no' | null>(null);
  const [pending, setPending] = useState<'yes' | 'no' | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    requestRef.current?.abort();
    requestRef.current = null;
    setSubmitted(null);
    setPending(null);
    setError(null);

    return () => {
      requestRef.current?.abort();
    };
  }, [pathname]);

  async function submit(answer: 'yes' | 'no') {
    requestRef.current?.abort();
    const controller = new AbortController();
    requestRef.current = controller;
    const timeout = window.setTimeout(() => controller.abort(), FEEDBACK_TIMEOUT_MS);
    setPending(answer);
    setError(null);
    try {
      const response = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          page: pathname,
          version: CURRENT_VERSION,
          answer,
        }),
        signal: controller.signal,
      });
      if (!response.ok) {
        throw new Error('Feedback could not be recorded.');
      }
      if (requestRef.current === controller) setSubmitted(answer);
    } catch (submissionError) {
      if (requestRef.current === controller) {
        setError(
          submissionError instanceof DOMException && submissionError.name === 'AbortError'
            ? t.tooLong
            : t.failed,
        );
      }
    } finally {
      window.clearTimeout(timeout);
      if (requestRef.current === controller) {
        requestRef.current = null;
        setPending(null);
      }
    }
  }

  const issueHref = (() => {
    const params = new URLSearchParams({
      title: 'Documentation correction',
      body: `Page: ${pathname}\n\nDocs version: ${CURRENT_VERSION}\n\nWhat needs to change?\n\n`,
    });
    return `${REPO_URL}/issues/new?${params.toString()}`;
  })();

  return (
    <div role="group" aria-label={t.label} className={cn("mt-12 flex flex-col gap-4 rounded-2xl border border-border bg-muted p-5", className)}>

      <div className="relative z-10 flex w-full flex-col items-center gap-4 sm:flex-row">
        <div className="flex-1 text-center sm:text-left">
          <p className="mb-1 text-base font-semibold text-foreground">{t.question}</p>
          <p className="text-sm text-muted-foreground">
            {t.note}
          </p>
        </div>

        <div className="flex gap-3">
          {submitted ? (
            <div role="status" className="text-center text-sm font-semibold text-primary sm:text-left">
              <p>{t.submitted(submitted === 'yes')}</p>
              {submitted === 'no' ? (
                <a
                  href={issueHref}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-1 inline-block font-bold underline underline-offset-2"
                >
                  {t.report}
                </a>
              ) : null}
            </div>
          ) : (
            <>
              <button
                type="button"
                onClick={() => submit('yes')}
                disabled={pending !== null}
                className="flex items-center gap-2 min-h-10 rounded-[10px] border border-border bg-card px-4 py-2 transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
              >
                <ThumbsUp className="size-4 text-primary" />
                <span className="text-sm font-bold">{pending === 'yes' ? t.sending : t.yes}</span>
              </button>
              <button
                type="button"
                onClick={() => submit('no')}
                disabled={pending !== null}
                className="flex items-center gap-2 min-h-10 rounded-[10px] border border-border bg-card px-4 py-2 transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
              >
                <ThumbsDown className="size-4 text-destructive" />
                <span className="text-sm font-bold">{pending === 'no' ? t.sending : t.no}</span>
              </button>
            </>
          )}
        </div>
      </div>
      {error ? (
        <p role="alert" className="relative z-10 w-full border-t border-destructive/30 pt-3 text-center text-sm font-semibold text-destructive sm:text-left">
          {error}{' '}
          <a href={issueHref} target="_blank" rel="noreferrer" className="underline underline-offset-2">
            {t.openIssue}
          </a>
        </p>
      ) : null}
    </div>
  );
}
