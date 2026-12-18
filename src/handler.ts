import { state } from "./state.js";

const JUMAH_PATTERN =
  /(jum+ah|cuma|freitagsgebet).*\bakk\b|\bakk\b.*(jum+ah|cuma|freitagsgebet)/i;

export interface IncomingMessage {
  text: string;
  senderNumber: string;
  isAdmin: boolean;
  cooldownSec: number;
}

export function handleMessage(msg: IncomingMessage): string | null {
  const clean = msg.text.trim();
  const lower = clean.toLowerCase();

  // Admin-Schalter
  if (msg.isAdmin && lower === "/absage") {
    state.jumahToday = false;
    return "Notiert: Heute kein Jumah in der AKK.";
  }
  if (msg.isAdmin && lower === "/reset") {
    state.jumahToday = true;
    return "Reset: Jumah findet heute in sha Allah wieder statt.";
  }

  // Automatische Antwort auf Fragen zu Jumah/Cuma in der AKK
  if (JUMAH_PATTERN.test(clean) && clean.includes("?")) {
    const now = Date.now();
    if (now - state.lastReplyAt < msg.cooldownSec * 1000) {
      return "👆 Siehe oben – ja, in sha Allah (Drei Mal hält besser 😅).";
    }
    state.lastReplyAt = now;
    return state.jumahToday
      ? "Wa alaikum assalam! Ja, in sha Allah."
      : "Heute leider kein Jumah in der AKK.";
  }

  return null;
}
