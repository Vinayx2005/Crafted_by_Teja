// Cloud Video Editor sign-in. The editor bridge on the cloud server
// (editor.18startup.com) trusts nobody by itself: Content Studio checks the
// person is signed in and may edit this brand (the 'editor.ticket' action in
// app/api/studio/route.ts), then signs a 5-minute ticket with
// EDITOR_SHARED_SECRET. The bridge checks the signature (same secret, set on
// the server) and swaps the ticket for its own session token.
//
// Ticket format: base64url(JSON {email, exp}) + "." + base64url(HMAC-SHA256).

import { createHmac } from 'crypto';
import { HttpError } from './errors';

const TICKET_MS = 5 * 60 * 1000;

export function signEditorTicket(email: string, secret = process.env.EDITOR_SHARED_SECRET ?? '', now = Date.now()): { ticket: string } {
  if (secret.length < 32) throw new HttpError(503, 'The cloud Video Editor is not set up yet.');
  if (!email) throw new HttpError(403, 'Only a signed-in team member can open the Video Editor.');
  const payload = Buffer.from(JSON.stringify({ email, exp: now + TICKET_MS })).toString('base64url');
  const sig = createHmac('sha256', secret).update(payload).digest('base64url');
  return { ticket: `${payload}.${sig}` };
}
