import "dotenv/config";
import makeWASocket, {
  DisconnectReason,
  useMultiFileAuthState,
} from "@whiskeysockets/baileys";
import pino from "pino";
import qrcode from "qrcode-terminal";
import { handleMessage } from "./handler.js";

const GROUP_JID = process.env.GROUP_JID?.trim() || "";
const ADMIN_NUMBERS = new Set(
  (process.env.ADMIN_NUMBERS || "")
    .split(",")
    .map((n) => n.replace(/\D/g, ""))
    .filter(Boolean)
);
const COOLDOWN_SEC = Number(process.env.COOLDOWN_SEC || 1800);

async function startBot() {
  const { state: authState, saveCreds } = await useMultiFileAuthState("auth_info");
  const sock = makeWASocket({
    auth: authState,
    logger: pino({ level: "silent" }),
  });

  sock.ev.on("creds.update", saveCreds);

  sock.ev.on("connection.update", ({ connection, lastDisconnect, qr }) => {
    if (qr) {
      console.log("QR-Code mit WhatsApp scannen (Verknuepfte Geraete):");
      qrcode.generate(qr, { small: true });
    }
    if (connection === "close") {
      const code = (lastDisconnect?.error as any)?.output?.statusCode;
      if (code !== DisconnectReason.loggedOut) {
        startBot();
      } else {
        console.log("Ausgeloggt. Ordner auth_info/ loeschen und neu scannen.");
      }
    } else if (connection === "open") {
      console.log("akk-jumah-bot ist verbunden!");
    }
  });

  sock.ev.on("messages.upsert", async ({ messages, type }) => {
    if (type !== "notify") return;

    for (const m of messages) {
      if (!m.message || m.key.fromMe) continue;
      const jid = m.key.remoteJid || "";
      if (!jid.endsWith("@g.us")) continue;

      const text =
        m.message.conversation ||
        m.message.extendedTextMessage?.text ||
        "";
      if (!text) continue;

      // Hilfsausgabe zum Finden der GROUP_JID beim ersten Start
      if (!GROUP_JID) {
        console.log(`[Gruppe entdeckt] ${jid}: ${text.slice(0, 60)}`);
        continue;
      }
      if (jid !== GROUP_JID) continue;

      const senderJid = m.key.participant || "";
      const senderNumber = senderJid.replace(/\D/g, "");
      const isAdmin = ADMIN_NUMBERS.has(senderNumber);

      const reply = handleMessage({
        text,
        senderNumber,
        isAdmin,
        cooldownSec: COOLDOWN_SEC,
      });

      if (reply) {
        await sock.sendMessage(jid, { text: reply }, { quoted: m });
      }
    }
  });
}

startBot();
