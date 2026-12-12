import mascot from '@/assets/landing-sticker.webp';
import { chat, jobs, type JobId } from './jobs';

export function playScene(stage: HTMLDivElement, job: JobId) {
  const thread = stage.querySelector<HTMLElement>('[data-thread]')!;
  const log = stage.querySelector<HTMLOListElement>('[data-log]')!;
  const hint = stage.querySelector<HTMLElement>('[data-hint]')!;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const timers: number[] = [];
  let latestEvent: HTMLLIElement | undefined;

  const later = (ms: number, run: () => void) => { timers.push(window.setTimeout(run, reduced ? 0 : ms)); };
  const messageId = () => `true_${chat}_3EB0${crypto.randomUUID().replaceAll('-', '').slice(0, 12).toUpperCase()}`;

  function make<K extends keyof HTMLElementTagNameMap>(tag: K, className = '', text = '') {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  function say(side: 'us' | 'them', ...children: (Node | string)[]) {
    const bubble = make('div', `bubble ${side}`);
    for (const child of children) bubble.append(typeof child === 'string' ? make('p', '', child) : child);
    thread.append(bubble);
    thread.scrollTop = thread.scrollHeight;
    return bubble;
  }

  function note(text: string) {
    thread.append(make('p', 'note', text));
    thread.scrollTop = thread.scrollHeight;
  }

  function record(kind: 'send' | 'ok' | 'event' | 'info', label: string, body?: unknown) {
    const row = make('li', kind);
    row.append(make('b', '', { send: '→', ok: '←', event: '⚡', info: '·' }[kind]), make('span', '', label));
    if (body !== undefined) row.append(make('code', '', typeof body === 'string' ? body : JSON.stringify(body)));
    log.append(row);
    if (kind === 'event') latestEvent = row;
    log.scrollTop = latestEvent?.offsetTop ?? log.scrollHeight;
  }

  function sent(route: string) {
    const id = messageId();
    record('send', `POST /api/${route}`);
    record('ok', '200', { success: true, data: id });
    return id;
  }

  function typing(then: () => void) {
    const dots = say('us', make('span', 'typing'));
    later(900, () => { dots.remove(); then(); });
  }

  const scenes: Record<JobId, () => void> = {
    booking() {
      const original = sent('messages/sendInteractive');
      const actions = make('div', 'actions');
      const answer = (id: string, label: string, reply: string) => {
        const button = make('button', '', label);
        button.type = 'button';
        button.addEventListener('click', () => {
          for (const other of actions.querySelectorAll('button')) other.disabled = true;
          button.dataset.picked = 'true';
          say('them', label);
          record('event', 'interactive.response', { type: 'reply', id, chatId: chat, originalMessageId: original });
          hint.textContent = 'Reply received. Reset the chat to try the other button.';
          typing(() => { say('us', reply); sent('messages/sendText'); });
        });
        return button;
      };
      actions.append(
        answer('confirm', 'Confirm', 'See you Thursday at 14:30.'),
        answer('reschedule', 'Reschedule', 'No problem. Friday 10:00, Friday 15:30 or Saturday 11:00?'),
      );
      say('us', 'Your cut with Sam is on Thursday at 14:30.', actions);
    },

    otp() {
      sent('messages/sendInteractive');
      const actions = make('div', 'actions');
      const button = make('button', '', 'Copy code');
      button.type = 'button';
      button.addEventListener('click', () => {
        button.textContent = 'Copied 481902';
        button.disabled = true;
        button.dataset.picked = 'true';
        note('The customer pastes the code into your app.');
        record('info', 'No event arrives because the copy happens on the customer\'s phone. Your app verifies the code the customer types.');
      });
      actions.append(button);
      say('us', '481902 is your Northwind sign-in code. It expires in 5 minutes.', actions);
    },

    calls() {
      const card = make('div', 'callcard');
      const status = make('b', '', 'Voice call');
      const detail = make('small', '', 'You are the caller.');
      const bars = make('span', 'bars');
      for (let index = 0; index < 9; index += 1) bars.append(make('i'));
      const button = make('button', '', 'Ring the bot');
      button.type = 'button';
      card.append(status, detail, bars, button);
      thread.append(card);
      let seconds = 0;
      let clock = 0;
      button.addEventListener('click', () => {
        if (card.dataset.state === 'active') {
          clearInterval(clock);
          card.dataset.state = 'ended';
          status.textContent = 'Call ended';
          detail.textContent = `Recording saved, 00:${String(seconds).padStart(2, '0')}`;
          button.remove();
          record('event', 'call.state', { direction: 'incoming', terminal: true });
          typing(() => { say('us', "Thanks, we'll call you back."); sent('messages/sendText'); });
          return;
        }
        card.dataset.state = 'ringing';
        status.textContent = 'Ringing…';
        detail.textContent = 'Your code answers the call';
        button.disabled = true;
        record('event', 'call.incoming', { direction: 'incoming' });
        later(1100, () => {
          card.dataset.state = 'active';
          status.textContent = 'Active 00:00';
          detail.textContent = 'Playing greeting.wav and recording the caller';
          button.disabled = false;
          button.textContent = 'Hang up';
          record('send', "call.accept('greeting.wav', 'calls/1765.wav')");
          record('event', 'call.state', { direction: 'incoming', state: 'active' });
          clock = window.setInterval(() => {
            seconds += 1;
            status.textContent = `Active 00:${String(seconds).padStart(2, '0')}`;
          }, 1000);
          timers.push(clock);
        });
      });
    },

    menu() {
      const original = sent('messages/sendInteractive');
      const actions = make('div', 'actions');
      const open = make('button', '', 'View services');
      open.type = 'button';
      const sheet = make('div', 'sheet');
      sheet.hidden = true;
      const rows: [string, string, string, string][] = [
        ['Orders', 'track', 'Track an order', 'Out for delivery, arriving by 6pm.'],
        ['Orders', 'return', 'Start a return', 'Here is your prepaid label. Drop the parcel off within 14 days.'],
        ['Account', 'human', 'Talk to a person', 'Handing you to the team. Someone will reply here shortly.'],
      ];
      let section = '';
      for (const [group, id, title, reply] of rows) {
        if (group !== section) sheet.append(make('p', 'mono', group));
        section = group;
        const row = make('button', '', title);
        row.type = 'button';
        row.addEventListener('click', () => {
          sheet.hidden = true;
          open.disabled = true;
          say('them', title);
          record('event', 'interactive.response', { type: 'list', id, chatId: chat, originalMessageId: original });
          typing(() => { say('us', reply); sent('messages/sendText'); });
        });
        sheet.append(row);
      }
      open.addEventListener('click', () => { sheet.hidden = !sheet.hidden; thread.scrollTop = thread.scrollHeight; });
      actions.append(open);
      say('us', 'What do you need help with?', actions, sheet);
    },

    sticker() {
      sent('messages/sendSoundSticker');
      const sticker = make('button', 'stickerbtn');
      sticker.type = 'button';
      sticker.setAttribute('aria-label', 'Play the sticker sound');
      const image = make('img');
      image.src = mascot;
      image.width = 132;
      image.height = 132;
      image.alt = '';
      const sound = make('span', 'sound mono', '▶ 0:02');
      sticker.append(image, sound);
      sticker.addEventListener('click', () => {
        sticker.dataset.playing = 'true';
        sound.textContent = '♪ playing';
        later(2000, () => { delete sticker.dataset.playing; sound.textContent = '▶ 0:02'; });
      });
      thread.append(sticker);
      record('info', 'The recipient taps the sticker to hear the clip. This page plays no audio.');
    },

    ai() {
      const answers: Record<string, string> = {
        'Do you have a table for 4 tonight?': 'Yes, a table for four at 19:30 is free. Shall I hold it under your name?',
        'What time do you close?': 'We close at 23:00 tonight, and the kitchen takes last orders at 22:15.',
      };
      const ask = (body: string) => {
        say('them', body);
        record('event', 'message.received', { from: chat, type: 'chat', body });
        typing(() => {
          say('us', answers[body] ?? 'I can help with opening hours, tables and the menu. Want me to get a person?');
          sent('messages/sendText');
        });
      };
      note('You are the customer. This demo uses fixed replies.');
      const form = make('form', 'composer');
      const input = make('input');
      input.placeholder = 'Message the bot';
      input.maxLength = 120;
      input.setAttribute('aria-label', 'Message the bot');
      const send = make('button', '', '↑');
      send.setAttribute('aria-label', 'Send');
      form.append(input, send);
      form.addEventListener('submit', (event) => {
        event.preventDefault();
        const body = input.value.trim();
        if (!body) return;
        input.value = '';
        ask(body);
      });
      const chips = make('div', 'chips');
      for (const question of Object.keys(answers)) {
        const chip = make('button', '', question);
        chip.type = 'button';
        chip.addEventListener('click', () => { chip.remove(); ask(question); });
        chips.append(chip);
      }
      thread.after(chips, form);
    },
  };

  function clearStage() {
    for (const timer of timers) { clearTimeout(timer); clearInterval(timer); }
    thread.replaceChildren();
    log.replaceChildren();
    for (const extra of stage.querySelectorAll('.phone > .chips, .phone > .composer')) extra.remove();
  }

  hint.textContent = jobs[job].hint;
  scenes[job]();
  return clearStage;
}
