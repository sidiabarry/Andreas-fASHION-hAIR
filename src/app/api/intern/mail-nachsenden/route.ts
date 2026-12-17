import { createHash, timingSafeEqual } from "node:crypto";

import { store } from "@/server/db";
import { ownerAddress, sendMail } from "@/server/mail";
import { siteMode } from "@/server/mode";
import { ownerOrderMail } from "@/server/order-mail";

/**
 * Schickt die E-Mail an die Inhaberin für Bestellungen nach, bei denen sie beim Eingang fehlgeschlagen ist
 * (mail_owner = fehlgeschlagen). Nur mit dem Zugangscode aus MAIL_RESEND_TOKEN (Authorization: Bearer …);
 * ohne diese Variable antwortet die Route mit 404. Die Antwort enthält nur Zahlen, keine Kundendaten.
 */
const digest = (value: string) => createHash("sha256").update(value).digest();

export async function POST(request: Request) {
  const expected = (process.env.MAIL_RESEND_TOKEN || "").trim();
  if (expected.length < 32) return new Response(null, { status: 404 });
  const given = (request.headers.get("authorization") || "").replace(/^Bearer\s+/i, "").trim();
  if (!timingSafeEqual(digest(given), digest(expected))) return new Response(null, { status: 404 });

  const owner = ownerAddress();
  if (!owner) return Response.json({ error: "keine Empfängerin" }, { status: 500 });
  const db = store();
  const orders = await db.ordersWithFailedOwnerMail();
  let sent = 0;
  for (const order of orders) {
    const status = await sendMail({ ...ownerOrderMail(order, { demo: siteMode().demo, resent: true }), to: owner });
    if (status === "gesendet") sent += 1;
    await db.setOrderMail(order.id, { owner: status });
  }
  return Response.json({ found: orders.length, sent });
}
