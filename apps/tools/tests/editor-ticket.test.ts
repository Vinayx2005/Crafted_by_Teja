import { createHmac } from 'crypto';
import { describe, expect, it } from 'vitest';
import { signEditorTicket } from '../src/lib/studio/editor-ticket';

// The cloud editor bridge (D:\Editing\editor-bridge\server.mjs, openSession) checks tickets
// exactly like this: base64url JSON payload, "." , base64url HMAC-SHA256 of the payload.
const SECRET = 'x'.repeat(40);
const verify = (ticket: string, secret: string) => {
  const [payload, sig] = ticket.split('.');
  const want = createHmac('sha256', secret).update(payload).digest('base64url');
  return sig === want ? JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) : null;
};

describe('signEditorTicket', () => {
  it('signs the email with a 5-minute expiry the bridge can verify', () => {
    const now = 1_700_000_000_000;
    const { ticket } = signEditorTicket('a@b.com', SECRET, now);
    expect(verify(ticket, SECRET)).toEqual({ email: 'a@b.com', exp: now + 5 * 60 * 1000 });
  });

  it('does not verify with another secret', () => {
    const { ticket } = signEditorTicket('a@b.com', SECRET);
    expect(verify(ticket, 'y'.repeat(40))).toBeNull();
  });

  it('refuses when the secret is missing or short', () => {
    expect(() => signEditorTicket('a@b.com', '')).toThrow(/not set up/);
    expect(() => signEditorTicket('a@b.com', 'short')).toThrow(/not set up/);
  });

  it('refuses without an email (the daily job has none)', () => {
    expect(() => signEditorTicket('', SECRET)).toThrow(/signed-in/);
  });
});
