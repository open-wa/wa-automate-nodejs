'use client';
import {
  type ComponentProps,
  createContext,
  type ReactNode,
  type SyntheticEvent,
  use,
  useCallback,
  useEffect,
  useEffectEvent,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Loader2, MessageCircleIcon, RefreshCw, SearchIcon, Send, X } from 'lucide-react';
import { cn } from '../../lib/cn';
import { buttonVariants } from '../ui/button';
import { useChat, type UseChatHelpers } from '@ai-sdk/react';
import { DefaultChatTransport, type Tool, type UIToolInvocation } from 'ai';
import { Markdown } from '../markdown';
import { Presence } from '@radix-ui/react-presence';
import { useSearchContext } from 'fumadocs-ui/contexts/search';
import type { ChatUIMessage, SearchTool } from '../../routes/api.chat';
import { localizePath } from '../../lib/i18n';
import { useLocale, useUiStrings } from '../../lib/ui-strings';

const Context = createContext<{
  open: boolean;
  setOpen: (open: boolean) => void;
  available: boolean | null;
  retryAvailability: () => void;
  chat: UseChatHelpers<ChatUIMessage>;
} | null>(null);

export function AISearchPanelHeader({ className, ...props }: ComponentProps<'div'>) {
  const { setOpen } = useAISearchContext();
  const t = useUiStrings().askAi;

  return (
    <div
      className={cn(
        'sticky top-0 flex items-start gap-2 rounded-2xl border-backstitch bg-secondary text-secondary-foreground shadow-sm',
        className,
      )}
      {...props}
    >
      <div className="flex-1 px-3 py-3">
        <p className="mb-1 text-sm font-bold text-foreground">{t.title}</p>
        <p className="text-xs text-secondary-foreground/80">
          {t.disclaimer}
        </p>
      </div>

      <button
        aria-label={t.close}
        className={cn(
          buttonVariants({
            size: 'icon-sm',
            color: 'ghost',
            className: 'min-h-10 min-w-10 rounded-full text-secondary-foreground',
          }),
        )}
        onClick={() => setOpen(false)}
      >
        <X />
      </button>
    </div>
  );
}

export function AISearchInputActions() {
  const { messages, status, setMessages, regenerate, error } = useChatContext();
  const isLoading = status === 'streaming';
  const t = useUiStrings().askAi;

  if (messages.length === 0) return null;

  return (
    <>
      {!isLoading && messages.at(-1)?.role === 'assistant' && (
        <button
          type="button"
          className={cn(
            buttonVariants({
              color: 'secondary',
              size: 'sm',
              className: 'min-h-9 rounded-full gap-1.5',
            }),
          )}
          onClick={() => regenerate()}
        >
          <RefreshCw className="size-4" />
          Retry
        </button>
      )}
      {error && !isLoading && (
        <button
          type="button"
          className={cn(buttonVariants({ color: 'secondary', size: 'sm', className: 'min-h-9 rounded-full gap-1.5' }))}
          onClick={() => regenerate()}
        >
          <RefreshCw className="size-4" />
          {t.tryAgain}
        </button>
      )}
      <button
        type="button"
        className={cn(
          buttonVariants({
            color: 'secondary',
            size: 'sm',
            className: 'min-h-9 rounded-full',
          }),
        )}
        onClick={() => setMessages([])}
      >
        Clear Chat
      </button>
    </>
  );
}

const StorageKeyInput = '__ai_search_input';
export function AISearchInput(props: ComponentProps<'form'>) {
  const { status, sendMessage, stop } = useChatContext();
  const [input, setInput] = useState(() => localStorage.getItem(StorageKeyInput) ?? '');
  const isLoading = status === 'streaming' || status === 'submitted';
  const t = useUiStrings().askAi;
  const onStart = (e?: SyntheticEvent) => {
    e?.preventDefault();
    const message = input.trim();
    if (message.length === 0) return;

    void sendMessage({
      role: 'user',
      parts: [
        {
          type: 'data-client',
          data: {
            location: location.href,
          },
        },
        {
          type: 'text',
          text: message,
        },
      ],
    });
    setInput('');
    localStorage.removeItem(StorageKeyInput);
  };

  useEffect(() => {
    if (isLoading) document.getElementById('nd-ai-input')?.focus();
  }, [isLoading]);

  return (
    <form
      {...props}
      className={cn('flex items-start gap-2 pe-2 max-sm:flex-col max-sm:p-1', props.className)}
      onSubmit={onStart}
    >
      <Input
        value={input}
        placeholder={isLoading ? t.answering : t.placeholder}
        autoFocus
        className="min-h-14 p-3"
        disabled={status === 'streaming' || status === 'submitted'}
        onChange={(e) => {
          setInput(e.target.value);
          localStorage.setItem(StorageKeyInput, e.target.value);
        }}
        onKeyDown={(event) => {
          if (!event.shiftKey && event.key === 'Enter') {
            onStart(event);
          }
        }}
      />
      {isLoading ? (
        <button
          key="bn"
          type="button"
          className={cn(
            buttonVariants({
              color: 'secondary',
              className: 'min-h-11 transition-all rounded-full mt-2 gap-2 max-sm:w-full',
            }),
          )}
          onClick={stop}
        >
          <Loader2 className="size-4 animate-spin text-secondary-foreground" />
          {t.abort}
        </button>
      ) : (
        <button
          key="bn"
          type="submit"
          className={cn(
            buttonVariants({
              color: 'primary',
              className: 'min-h-11 transition-all rounded-full mt-2 max-sm:w-full',
            }),
          )}
          disabled={input.length === 0}
        >
          <Send className="size-4" />
        </button>
      )}
    </form>
  );
}

function List(props: Omit<ComponentProps<'div'>, 'dir'>) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;
    function callback() {
      const container = containerRef.current;
      if (!container) return;

      container.scrollTo({
        top: container.scrollHeight,
        behavior: 'instant',
      });
    }

    const observer = new ResizeObserver(callback);
    callback();

    const element = containerRef.current?.firstElementChild;

    if (element) {
      observer.observe(element);
    }

    return () => {
      observer.disconnect();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      {...props}
      className={cn('fd-scroll-container overflow-y-auto min-w-0 flex flex-col', props.className)}
    >
      {props.children}
    </div>
  );
}

function Input(props: ComponentProps<'textarea'>) {
  const ref = useRef<HTMLDivElement>(null);
  const shared = cn('col-start-1 row-start-1', props.className);

  return (
    <div className="grid min-w-0 flex-1 max-sm:w-full">
      <textarea
        id="nd-ai-input"
        {...props}
        className={cn(
          'resize-none bg-transparent placeholder:text-muted-foreground focus-visible:outline-none',
          shared,
        )}
      />
      <div ref={ref} className={cn(shared, 'break-all invisible')}>
        {`${props.value?.toString() ?? ''}\n`}
      </div>
    </div>
  );
}

const roleName: Record<string, string> = {
  user: 'you',
  assistant: 'open-wa ai',
};

function Message({ message, ...props }: { message: ChatUIMessage } & ComponentProps<'div'>) {
  const t = useUiStrings().askAi;
  let markdown = '';
  const searchCalls: UIToolInvocation<SearchTool>[] = [];

  for (const part of message.parts ?? []) {
    if (part.type === 'text') {
      markdown += part.text;
      continue;
    }

    if (part.type.startsWith('tool-')) {
      const toolName = part.type.slice('tool-'.length);
      const p = part as UIToolInvocation<Tool>;

      if (toolName !== 'search' || !p.toolCallId) continue;
      searchCalls.push(p);
    }
  }

  return (
    <div onClick={(e) => e.stopPropagation()} {...props}>
      <p
        className={cn(
          'mb-1 text-sm font-bold text-muted-foreground',
          message.role === 'assistant' && 'text-primary',
        )}
      >
        {roleName[message.role] ?? 'unknown'}
      </p>
      <div className="prose text-sm">
        <Markdown text={markdown} />
      </div>

      {searchCalls.map((call) => {
        return (
          <div
            key={call.toolCallId}
            className="mt-3 flex flex-row items-center gap-2 rounded-xl border border-border bg-muted p-2 text-xs text-muted-foreground"
          >
            <SearchIcon className="size-4" />
            {call.state === 'output-error' || call.state === 'output-denied' ? (
              <p className="text-destructive">{call.errorText ?? t.searchFailed}</p>
            ) : (
              <p>{!call.output ? t.searching : t.results(call.output.length)}</p>
            )}
          </div>
        );
      })}
    </div>
  );
}

export function AISearch({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [available, setAvailable] = useState<boolean | null>(null);
  const [availabilityRetry, setAvailabilityRetry] = useState(0);
  const chat = useChat<ChatUIMessage>({
    id: 'search',
    transport: new DefaultChatTransport({
      api: '/api/chat',
    }),
  });

  useEffect(() => {
    let active = true;
    setAvailable(null);
    void fetch('/api/chat', { method: 'GET', cache: 'no-store' })
      .then(async (response) => {
        if (!response.ok) throw new Error('Availability check failed');
        const body: unknown = await response.json();
        if (!body || typeof body !== 'object' || !('available' in body) || typeof body.available !== 'boolean') {
          throw new Error('Availability response was invalid');
        }
        if (active) setAvailable(body.available);
      })
      .catch(() => {
        if (active) setAvailable(false);
      });
    return () => {
      active = false;
    };
  }, [availabilityRetry]);

  const retryAvailability = useCallback(() => setAvailabilityRetry((value) => value + 1), []);

  return (
    <Context value={useMemo(() => ({ chat, open, setOpen, available, retryAvailability }), [chat, open, available, retryAvailability])}>{children}</Context>
  );
}

/**
 * The header button that opens Ask AI. It renders nothing until the backend
 * reports that it is available, so readers never open a panel that can only
 * say "unavailable".
 */
export function AISearchTrigger({ className, ...props }: ComponentProps<'button'>) {
  const context = use(Context);
  if (!context || context.available !== true) return null;
  const { open, setOpen } = context;

  return (
    <button
      type="button"
      data-state={open ? 'open' : 'closed'}
      aria-expanded={open}
      className={className}
      onClick={() => setOpen(!open)}
      {...props}
    >
      {props.children}
    </button>
  );
}

export function AISearchPanel() {
  const { open, setOpen, available } = useAISearchContext();
  useHotKey();
  if (available !== true) return null;

  return (
    <>
      <style>
        {`
        @keyframes ask-ai-open {
          from {
            translate: 100% 0;
          }
          to {
            translate: 0 0;
          }
        }
        @keyframes ask-ai-close {
          from {
            width: var(--ai-chat-width);
          }
          to {
            width: 0px;
          }
        }`}
      </style>
      <Presence present={open}>
        <div
          data-state={open ? 'open' : 'closed'}
          className="fixed inset-0 z-30 bg-foreground/35 data-[state=open]:animate-fd-fade-in data-[state=closed]:animate-fd-fade-out lg:hidden"
          onClick={() => setOpen(false)}
        />
      </Presence>
      <Presence present={open}>
        <div
          className={cn(
            'ask-ai-panel overflow-hidden z-40 bg-card text-card-foreground [--ai-chat-width:400px] 2xl:[--ai-chat-width:460px]',
            'max-lg:fixed max-lg:inset-x-3 max-lg:bottom-[calc(env(safe-area-inset-bottom)+0.75rem)] max-lg:top-[calc(env(safe-area-inset-top)+0.75rem)] max-lg:border-backstitch max-lg:rounded-3xl max-lg:shadow-stipple',
            'lg:fixed lg:end-0 lg:bottom-0 lg:top-(--fd-header-height,56px) lg:border-s lg:shadow-stipple',
            open
              ? 'animate-fd-dialog-in lg:animate-[ask-ai-open_200ms]'
              : 'animate-fd-dialog-out lg:animate-[ask-ai-close_200ms]',
          )}
        >
          <div className="flex size-full flex-col p-2 safe-bottom-pad lg:p-3 lg:w-(--ai-chat-width)">
            <AISearchPanelHeader />
            <AISearchPanelList className="flex-1" />
            {available && (
              <div className="rounded-2xl border-backstitch bg-card text-card-foreground shadow-sm">
                <AISearchInput />
                <div className="flex flex-wrap items-center gap-1.5 p-2 empty:hidden">
                  <AISearchInputActions />
                </div>
              </div>
            )}
          </div>
        </div>
      </Presence>
    </>
  );
}

export function AISearchPanelList({ className, style, ...props }: ComponentProps<'div'>) {
  const chat = useChatContext();
  const messages = chat.messages.filter((msg) => msg.role !== 'system');
  const { setOpen, available, retryAvailability } = useAISearchContext();
  const { setOpenSearch } = useSearchContext();
  const t = useUiStrings().askAi;
  const locale = useLocale();

  return (
    <List
      className={cn('py-4 overscroll-contain', className)}
      style={{
        maskImage:
          'linear-gradient(to bottom, transparent, white 1rem, white calc(100% - 1rem), transparent 100%)',
        ...style,
      }}
      {...props}
    >
      {available === null ? (
        <div role="status" className="mx-3 rounded-xl border border-border bg-muted p-3 text-sm text-muted-foreground">
          {t.checking}
        </div>
      ) : available === false || chat.error ? (
        <div className="mx-3 rounded-xl border border-border bg-muted p-3 text-foreground">
          <p className="mb-1 text-xs font-semibold text-muted-foreground">{t.unavailableLabel}</p>
          <p className="text-sm">
            {t.unavailable}
          </p>
          <div className="mt-3 flex flex-wrap gap-2 text-xs font-medium">
            {available === false && (
              <button
                type="button"
                className="rounded-md border border-border px-2 py-1 hover:bg-secondary"
                onClick={retryAvailability}
              >
                {t.tryAgain}
              </button>
            )}
            {available && chat.error && (
              <button
                type="button"
                className="rounded-md border border-border px-2 py-1 hover:bg-secondary"
                onClick={() => chat.regenerate()}
              >
                {t.retry}
              </button>
            )}
            <button
              type="button"
              className="rounded-md border border-border px-2 py-1 hover:bg-secondary"
              onClick={() => {
                setOpen(false);
                setOpenSearch(true);
              }}
            >
              {t.openSearch}
            </button>
            <a
              className="rounded-md border border-border px-2 py-1 hover:bg-secondary"
              href={localizePath('/docs/getting-started/quickstart', locale)}
              onClick={() => setOpen(false)}
            >
              {t.openQuickstart}
            </a>
            <a
              className="rounded-md border border-border px-2 py-1 hover:bg-secondary"
              href={localizePath('/docs', locale)}
              onClick={() => setOpen(false)}
            >
              {t.browseDocs}
            </a>
          </div>
        </div>
      ) : messages.length === 0 ? (
        <div className="flex size-full flex-col items-center justify-center gap-3 rounded-2xl border border-border bg-muted p-6 text-center text-sm text-muted-foreground">
          <MessageCircleIcon fill="currentColor" stroke="none" />
          <p onClick={(e) => e.stopPropagation()}>{t.empty}</p>
        </div>
      ) : (
        <div className="flex flex-col gap-4 px-3">
          {messages.map((item) => (
            <Message key={item.id} message={item} />
          ))}
        </div>
      )}
    </List>
  );
}

export function useHotKey() {
  const { open, setOpen } = useAISearchContext();

  const onKeyPress = useEffectEvent((e: KeyboardEvent) => {
    if (e.key === 'Escape' && open) {
      setOpen(false);
      e.preventDefault();
    }

    if (e.key === '/' && (e.metaKey || e.ctrlKey) && !open) {
      setOpen(true);
      e.preventDefault();
    }
  });

  useEffect(() => {
    window.addEventListener('keydown', onKeyPress);
    return () => window.removeEventListener('keydown', onKeyPress);
  }, []);
}

export function useAISearchContext() {
  return use(Context)!;
}

function useChatContext() {
  return use(Context)!.chat;
}
