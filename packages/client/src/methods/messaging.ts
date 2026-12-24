import type { Client } from '../Client';
import type {
  ChatId,
  ContactId,
  MessageId,
  MessageIdReturn,
  Message,
  DataURL,
  Base64,
  Content,
  AlbumMedia,
  AlbumSendResult,
  MediaSendOptions, AudioAttachmentOptions, VoiceNoteOptions, GifSendOptions, PollSendOptions, PollResults, PinDuration,
} from '@open-wa/schema';
import { implementMethod, sendTextWithMentions as sendTextWithMentionsSchema, sendReplyWithMentions as sendReplyWithMentionsSchema, editMessage as editMessageSchema, react as reactSchema, SendTextResultSchema, AlbumSendResultSchema, sendAlbum as sendAlbumSchema, sendPoll as sendPollSchema, AudioAttachmentOptionsSchema, VoiceNoteOptionsSchema, GifSendOptionsSchema, PollResultsSchema, voteOnPoll as voteOnPollSchema, getPollResults as getPollResultsMethodSchema, pinMessage as pinMessageSchema, unpinMessage as unpinMessageSchema } from '@open-wa/schema';
import { SendTextError, type SendTextErrorCode } from '../SendTextError';
import type { StickerInput, StickerJob } from '@open-wa/stickers';
import { prepareClientSticker, sendClientSticker, sendPreparedClientSticker, type PreparedSticker, type PreparedStickerSendOptions, type StickerPreparation } from '../stickers';
import { invokePatch } from '../patchRuntime';
import { prepareVoiceNote, sendMedia, mediaSendResult, type MediaInput, type MediaSendResult } from '../mediaInput';

declare const WAPI: {
  sendMessage: (to: string, content: string) => Promise<unknown>;
  sendLocation: (to: string, lat: number, lng: number, loc: string, address?: string, url?: string) => Promise<string | false>;
  reply: (to: string, content: string, quotedMsg: string | Message) => Promise<string | boolean>;
  forwardMessages: (to: string, messages: string | (string | Message)[], skipMyMessages: boolean) => Promise<MessageIdReturn[] | boolean>;
  smartDeleteMessages: (chatId: string, messageId: string[] | string, onlyLocal: boolean) => Promise<any>;
  sendSeen: (chatId: string) => Promise<boolean>;
  getMessageById: (messageId: string) => Message | false | null;
  getAlbumMessages: (messageId: string) => Promise<Message[] | false>;
  sendAlbum: (to: string, media: AlbumMedia[], caption: string, quotedMsgId?: string) => Promise<AlbumSendResult>;
  sendMentions?: (to: string, body: string, options: MentionSendOptions) => Promise<unknown>;
};

interface MentionSendOptions {
  quotedMsgId?: string;
  hideTags?: boolean;
  mentions?: string[];
}

/** What the page resolves a mention send with; `id` is the message that was created, when there is one. */
interface MentionSendFailure {
  ok: false;
  code: string;
  outcome: 'not_sent' | 'unknown';
  message: string;
  id?: string;
}

const MENTION_ERROR_CODES: Record<string, SendTextErrorCode> = {
  INVALID_ARGUMENT: 'INVALID_ARGUMENT',
  LICENSE_REQUIRED: 'LICENSE_REQUIRED',
  SEND_FAILED: 'SEND_FAILED',
};

/** One send path for both mention methods. It never retries, and only resolves with the ID of a message WhatsApp accepted. */
async function sendMentions(
  client: Client,
  method: 'sendTextWithMentions' | 'sendReplyWithMentions',
  schema: typeof sendTextWithMentionsSchema | typeof sendReplyWithMentionsSchema,
  input: { to: unknown; content: unknown; replyMessageId?: unknown; hideTags?: unknown; mentions?: unknown },
): Promise<MessageId> {
  const parsed = schema.openWAInput.safeParse(input);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    throw new SendTextError(`${method}: ${issue ? `${issue.path.join('.') || 'input'}: ${issue.message}` : 'invalid arguments'}`, {
      code: 'INVALID_ARGUMENT',
      outcome: 'not_sent',
      cause: parsed.error,
    });
  }
  const { to, content, hideTags, mentions } = parsed.data;
  const options: MentionSendOptions = { hideTags, mentions };
  if ('replyMessageId' in parsed.data) options.quotedMsgId = String(parsed.data.replyMessageId);

  let result: unknown;
  try {
    result = await client.evaluate(
      async ({ to, content, options }) => {
        if (typeof WAPI.sendMentions !== 'function') return { ok: false, code: 'UNAVAILABLE', outcome: 'not_sent', message: '' };
        return WAPI.sendMentions(to, content, options);
      },
      { to, content, options },
    );
  } catch (cause) {
    throw new SendTextError(`${method} could not confirm the result. The message may have been sent; check the chat before retrying.`, {
      code: 'SEND_FAILED',
      outcome: 'unknown',
      cause,
    });
  }

  const reply = result !== null && typeof result === 'object' ? result as { ok?: unknown; id?: unknown } : {};
  if (reply.ok === true) {
    const id = SendTextResultSchema.safeParse(reply.id);
    if (id.success) return id.data;
  }
  if (reply.ok !== false) {
    throw new SendTextError(`${method} did not return a valid message ID. The message may have been sent; check the chat before retrying.`, {
      code: 'INVALID_SEND_RESULT',
      outcome: 'unknown',
      cause: result,
    });
  }

  const failure = reply as MentionSendFailure;
  if (failure.code === 'UNAVAILABLE') {
    throw new SendTextError(`${method} is not part of the runtime patches this session loaded. Restart the session to load the current patches.`, {
      code: 'SEND_REJECTED',
      outcome: 'not_sent',
    });
  }
  if (failure.code === 'LICENSE_REQUIRED') {
    const message = 'Starting a chat with a new number requires an applied restricted or premium license.';
    client.logger.error('send_mentions_unknown_number_requires_license', { sessionId: client.sessionId, detail: message });
    throw new SendTextError(message, { code: 'LICENSE_REQUIRED', outcome: 'not_sent' });
  }
  const sentId = typeof failure.id === 'string' ? ` Message ID: ${failure.id}.` : '';
  throw new SendTextError(`${method}: ${failure.message}${sentId}`, {
    code: MENTION_ERROR_CODES[failure.code] ?? 'SEND_REJECTED',
    outcome: failure.outcome === 'unknown' ? 'unknown' : 'not_sent',
    cause: result,
  });
}

export interface MessagingMethods {
  /**
   * Returns a validated serialized message ID, not a delivery receipt.
   * Throws SendTextError on failure and never retries an uncertain send.
   */
  sendText(to: ChatId | string, content: string): Promise<MessageId>;
  /** Resolves phone-number IDs to LIDs and submits native album media in order. */
  sendAlbum(to: ChatId, media: AlbumMedia[], caption?: string, quotedMsgId?: MessageId): Promise<AlbumSendResult>;
  sendImage(to: ChatId, file: MediaInput, filename?: string, options?: MediaSendOptions): Promise<MediaSendResult>;
  /** Sends media in its native presentation: image, video, audio or document. */
  sendFile(to: ChatId, file: MediaInput, filename?: string, options?: MediaSendOptions): Promise<MediaSendResult>;
  sendAudio(to: ChatId, file: MediaInput, filename?: string, options?: AudioAttachmentOptions): Promise<MediaSendResult>;
  /** Sends a voice note. Audio that is not already mono Ogg Opus is converted in the session's browser first, so that it plays on every phone. */
  sendPtt(to: ChatId, file: MediaInput, options?: VoiceNoteOptions): Promise<MediaSendResult>;
  /**
   * Converts audio to a mono Ogg Opus data URL without sending it. Pass the result to `sendPtt`, as often as needed,
   * and it goes out without another conversion.
   */
  prepareVoiceNote(file: MediaInput): Promise<string>;
  /** Sends video with WhatsApp's looping GIF flag. */
  sendVideoAsGif(to: ChatId, file: MediaInput, filename?: string, options?: GifSendOptions): Promise<MediaSendResult>;
  /** Zero allows all options; otherwise the count is the selection limit. */
  sendPoll(to: ChatId, name: string, options: string[], config?: PollSendOptions): Promise<MessageId | boolean>;
  /** Use option IDs from getPollResults; an empty array removes this account's vote. */
  voteOnPoll(messageId: MessageId, optionIds: number[]): Promise<boolean>;
  /** Hydrates the synced poll vote store; it is not a global attendance guarantee. */
  getPollResults(messageId: MessageId): Promise<PollResults>;
  /** Pin a message for everyone, subject to native chat permissions. */
  pinMessage(messageId: MessageId, duration?: PinDuration): Promise<boolean>;
  unpinMessage(messageId: MessageId): Promise<boolean>;
  sendLocation(to: ChatId, lat: number, lng: number, locationText: string, address?: string): Promise<MessageId | false>;
  sendContact(to: ChatId, contact: ContactId | ContactId[]): Promise<MessageId | boolean | (MessageId | boolean)[]>;
  sendMultipleContacts(to: ChatId, contactIds: ContactId[]): Promise<MessageId | boolean>;
  sendVCard(to: ChatId, vcard: string, contactName?: string, contactNumber?: string): Promise<MessageId | boolean>;
  /** Turn an image or video into a sticker and send it. `job.audio` attaches a sound the recipient can play. */
  sendSticker(to: ChatId, input: StickerInput, job?: StickerJob): Promise<MessageId>;
  /**
   * Render a sticker without sending it. The result works with `sendPreparedSticker` on this client until the client
   * stops or logs out, and it cannot be read, copied or serialized. A reply is chosen when the sticker is sent.
   */
  prepareSticker(input: StickerInput, job?: StickerPreparation): Promise<PreparedSticker>;
  /** Send a sticker from `prepareSticker` without rendering it again. Throws SendStickerError and never retries an uncertain send. */
  sendPreparedSticker(to: ChatId, prepared: PreparedSticker, options?: PreparedStickerSendOptions): Promise<MessageId>;
  reply(to: ChatId, content: string, quotedMsgId: MessageId): Promise<MessageId | boolean>;
  /**
   * Mentions everyone tagged as `@number` in the text, plus the listed contacts.
   * Resolves to the ID of the sent message; throws SendTextError and never retries.
   */
  sendTextWithMentions(to: ChatId, content: string, hideTags?: boolean, mentions?: ContactId[]): Promise<MessageId>;
  /** sendTextWithMentions as a reply to `replyMessageId`. */
  sendReplyWithMentions(to: ChatId, content: string, replyMessageId: MessageId, hideTags?: boolean, mentions?: ContactId[]): Promise<MessageId>;
  forwardMessages(to: ChatId, messages: MessageId | MessageId[], skipMyMessages?: boolean): Promise<MessageIdReturn[] | boolean>;
  deleteMessage(chatId: ChatId, messageId: MessageId | MessageId[], onlyLocal?: boolean): Promise<boolean>;
  editMessage: ReturnType<typeof implementMethod<typeof editMessageSchema>>;
  react: ReturnType<typeof implementMethod<typeof reactSchema>>;
  sendSeen(chatId: ChatId): Promise<boolean>;
  getMessageById(messageId: MessageId): Promise<Message | false | null>;
  /** Returns currently loaded album children; the snapshot can be incomplete. */
  getAlbumMessages(messageId: MessageId): Promise<Message[] | false>;
}

export function messagingMethods(client: Client): MessagingMethods {
  const evaluate = client.evaluate.bind(client);
  
  return {
    async sendAlbum(to: ChatId, media: AlbumMedia[], caption = '', quotedMsgId?: MessageId): Promise<AlbumSendResult> {
      const params = sendAlbumSchema.openWAInput.parse({ to, media, caption, quotedMsgId });
      const result = await evaluate(
        ({ to, media, caption, quotedMsgId }) => WAPI.sendAlbum(to, media, caption, quotedMsgId),
        params
      );
      return AlbumSendResultSchema.parse(result);
    },

    async sendText(to: ChatId | string, content: string): Promise<MessageId> {
      if (typeof to !== 'string' || to.trim().length === 0 || typeof content !== 'string' || content.length === 0) {
        throw new SendTextError('sendText requires a non-empty chat ID and a non-empty text string.', {
          code: 'INVALID_ARGUMENT',
          outcome: 'not_sent',
        });
      }

      let result: unknown;
      try {
        result = await evaluate(
          ({ to, content }) => WAPI.sendMessage(to, content),
          { to, content }
        );
      } catch (cause) {
        throw new SendTextError('sendText could not confirm the result. The message may have been sent; check the chat before retrying.', {
          code: 'SEND_FAILED',
          outcome: 'unknown',
          cause,
        });
      }
      if (result === 'Not a contact') {
        const message = 'Starting a chat with a new number requires an applied restricted or premium license.';
        client.logger.error('send_text_unknown_number_requires_license', {
          sessionId: client.sessionId,
          detail: message,
        });
        throw new SendTextError(message, { code: 'LICENSE_REQUIRED', outcome: 'not_sent' });
      }
      if (result === 'Not able to send message to broadcast') {
        throw new SendTextError('sendText cannot send to status@broadcast. Use a supported chat ID.', {
          code: 'SEND_REJECTED',
          outcome: 'not_sent',
        });
      }

      const serialized = result !== null && typeof result === 'object' && '_serialized' in result
        ? result._serialized
        : result;
      const parsed = SendTextResultSchema.safeParse(serialized);
      if (!parsed.success) {
        throw new SendTextError('sendText did not return a valid message ID. The message may have been sent; check the chat before retrying.', {
          code: 'INVALID_SEND_RESULT',
          outcome: 'unknown',
          cause: result,
        });
      }
      return parsed.data;
    },
    
    async sendImage(to, file, filename, options = {}) {
      return sendMedia(client, to, file, filename, options);
    },

    async sendFile(to, file, filename, options = {}) {
      return sendMedia(client, to, file, filename, options);
    },

    async sendAudio(to, file, filename, options = {}) {
      return sendMedia(client, to, file, filename, { type: 'audio', ...AudioAttachmentOptionsSchema.parse(options) });
    },

    async sendPtt(to, file, options = {}) {
      return sendMedia(client, to, file, undefined, { type: 'audio', ptt: true, ...VoiceNoteOptionsSchema.parse(options) });
    },

    async prepareVoiceNote(file) {
      return prepareVoiceNote(client, file);
    },

    async sendVideoAsGif(to, file, filename, options = {}) {
      return sendMedia(client, to, file, filename, { type: 'video', isGif: true, ...GifSendOptionsSchema.parse(options) });
    },

    async sendPoll(to, name, options, config = {}) {
      const params = sendPollSchema.openWAInput.parse({ to, name, options, config });
      return mediaSendResult(await invokePatch(client, 'sendPoll', [params.to, params.name, params.options, params.config.quotedMsgId, params.config.selectableCount ?? 1, params.config]));
    },

    async voteOnPoll(messageId, optionIds) {
      const params = voteOnPollSchema.openWAInput.parse({ messageId, optionIds });
      return invokePatch<boolean>(client, 'voteOnPoll', [params.messageId, params.optionIds]);
    },

    async getPollResults(messageId) {
      const params = getPollResultsMethodSchema.openWAInput.parse({ messageId });
      return PollResultsSchema.parse(await invokePatch(client, 'getPollResults', [params.messageId]));
    },

    async pinMessage(messageId, duration = 'SevenDays') {
      const params = pinMessageSchema.openWAInput.parse({ messageId, duration });
      return invokePatch<boolean>(client, 'pinMessage', [params.messageId, true, params.duration]);
    },

    async unpinMessage(messageId) {
      const params = unpinMessageSchema.openWAInput.parse({ messageId });
      return invokePatch<boolean>(client, 'pinMessage', [params.messageId, false]);
    },

    async sendLocation(
      to: ChatId,
      lat: number,
      lng: number,
      locationText: string,
      address?: string
    ): Promise<MessageId | false> {
      return evaluate(
        ({ to, lat, lng, locationText, address }) => 
          WAPI.sendLocation(to, lat, lng, locationText, address),
        { to, lat, lng, locationText, address }
      ) as Promise<MessageId | false>;
    },
    
    async sendContact(to, contact) {
      return invokePatch<MessageId | boolean | (MessageId | boolean)[]>(client, 'sendContact', [to, contact]);
    },

    async sendMultipleContacts(to, contactIds) {
      if (contactIds.length === 0) throw new Error('sendMultipleContacts requires at least one contact.');
      return mediaSendResult(await invokePatch(client, 'sendContact', [to, contactIds, true]));
    },

    async sendVCard(to, vcard, contactName, contactNumber) {
      const name = contactName || /^FN(?:;[^:]*)?:(.*)$/im.exec(vcard)?.[1]?.trim() || contactNumber || 'Contact';
      return mediaSendResult(await invokePatch(client, 'sendVCard', [to, vcard, name, contactNumber]));
    },
    
    async sendSticker(
      to: ChatId,
      input: StickerInput,
      job?: StickerJob
    ): Promise<MessageId> {
      return sendClientSticker(client, to, input, job);
    },

    async prepareSticker(input, job) {
      return prepareClientSticker(client, input, job);
    },

    async sendPreparedSticker(to, prepared, options) {
      return sendPreparedClientSticker(client, to, prepared, options);
    },
    
    async reply(to: ChatId, content: string, quotedMsgId: MessageId): Promise<MessageId | boolean> {
      return evaluate(
        ({ to, content, quotedMsgId }) => WAPI.reply(to, content, quotedMsgId),
        { to, content, quotedMsgId }
      ) as Promise<MessageId | boolean>;
    },
    
    async sendTextWithMentions(to, content, hideTags, mentions) {
      return sendMentions(client, 'sendTextWithMentions', sendTextWithMentionsSchema, { to, content, hideTags, mentions });
    },

    async sendReplyWithMentions(to, content, replyMessageId, hideTags, mentions) {
      return sendMentions(client, 'sendReplyWithMentions', sendReplyWithMentionsSchema, { to, content, replyMessageId, hideTags, mentions });
    },

    async forwardMessages(
      to: ChatId,
      messages: MessageId | MessageId[],
      skipMyMessages = false
    ): Promise<MessageIdReturn[] | boolean> {
      return evaluate(
        ({ to, messages, skipMyMessages }) => 
          WAPI.forwardMessages(to, messages, skipMyMessages),
        { to, messages, skipMyMessages }
      );
    },
    
    async deleteMessage(
      chatId: ChatId,
      messageId: MessageId | MessageId[],
      onlyLocal = false
    ): Promise<boolean> {
      return evaluate(
        ({ chatId, messageId, onlyLocal }) => 
          WAPI.smartDeleteMessages(chatId, messageId, onlyLocal),
        { chatId, messageId, onlyLocal }
      );
    },
    
    editMessage: implementMethod(editMessageSchema, ({ messageId, newContent }) =>
      invokePatch<boolean>(client, 'editMessage', [messageId, newContent])),
    
    react: implementMethod(reactSchema, ({ messageId, emoji }) =>
      invokePatch<boolean>(client, 'react', [messageId, emoji])),
    
    async sendSeen(chatId: ChatId): Promise<boolean> {
      return evaluate(
        ({ chatId }) => WAPI.sendSeen(chatId),
        { chatId }
      );
    },
    
    async getMessageById(messageId: MessageId): Promise<Message | false | null> {
      return evaluate(
        ({ messageId }) => WAPI.getMessageById(messageId),
        { messageId }
      );
    },

    async getAlbumMessages(messageId: MessageId): Promise<Message[] | false> {
      return evaluate(
        ({ messageId }) => WAPI.getAlbumMessages(messageId),
        { messageId }
      );
    },
  };
}
