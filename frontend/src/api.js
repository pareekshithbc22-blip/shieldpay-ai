import { savedValue, saveValue } from "./storage.js";

// True on the public website, where many people share one server.
export const ONLINE = import.meta.env.VITE_ONLINE === "1";
const UNREACHABLE = ONLINE ? "The checker is not answering yet. It sleeps when nobody uses it and needs about a minute to wake up. Try again."
  : "The ShieldPay backend is not answering. Check that the ShieldPay window is still open, then try again.";

/** A random number that keeps this browser's checks apart from other visitors' checks. It holds nothing about the person. */
let visitor = "";
function visitorId() {
  visitor ||= savedValue("shieldpay-visitor", "") || [...crypto.getRandomValues(new Uint8Array(16))].map((byte) => byte.toString(16).padStart(2, "0")).join("");
  saveValue("shieldpay-visitor", visitor);
  return visitor;
}


async function readError(response) {
  try {
    const { detail } = await response.json();
    if (typeof detail === "string") return detail;
    if (Array.isArray(detail) && detail.length) return detail.map((item) => `${item.loc?.at(-1)}: ${item.msg}`).join(". ");
  } catch {
    return UNREACHABLE;
  }
  return UNREACHABLE;
}

async function request(path, options) {
  let response;
  try {
    response = await fetch(path, ONLINE ? { ...options, headers: { ...options?.headers, "X-Visitor": visitorId() } } : options);
  } catch (error) {
    if (error.name === "AbortError") throw error;
    throw new Error(UNREACHABLE);
  }
  if (!response.ok) throw new Error(await readError(response));
  return response;
}

const getJson = async (path) => (await request(path)).json();

export const getHealth = () => getJson("/api/health");
export const getStats = () => getJson("/api/stats");

export function getScams(filters, signal) {
  const query = new URLSearchParams(Object.entries(filters).filter(([, value]) => value !== ""));
  return request(`/api/scams?${query}`, { signal }).then((response) => response.json());
}

export async function convertPicture(file) {
  const body = new FormData();
  body.append("picture", file, file.name || "picture");
  return (await request("/api/picture", { method: "POST", body })).blob();
}

export const getPhone = () => getJson("/api/phone");

export async function translateTexts(language, texts) {
  const response = await request("/api/translate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ language, texts }),
  });
  return response.json();
}

export async function reportScam(report) {
  const response = await request("/api/reports", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(report),
  });
  return response.json();
}

export async function checkPayment(payload) {
  const response = await request("/api/payment-check", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ payload }),
  });
  return response.json();
}

/** Reads a streamed reply line by line. finalTypes are the events that may end it. */
async function readEvents(response, onEvent, finalTypes) {
  const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
  let buffer = "";
  let finished = false;
  for (;;) {
    const { done, value } = await reader.read();
    buffer += value ?? "";
    const lines = buffer.split("\n");
    buffer = lines.pop();
    for (const line of lines.filter(Boolean)) {
      const event = JSON.parse(line);
      finished ||= finalTypes.includes(event.type);
      await onEvent(event);
    }
    if (done) break;
  }
  if (!finished) throw new Error("The connection dropped before the answer finished. Try again.");
}

/** Runs a check and calls onEvent for every progress line the backend streams. */
export async function runScan({ message, entity, language, screenshot }, onEvent, signal) {
  const form = new FormData();
  form.set("message", message);
  form.set("entity", entity);
  form.set("language", language);
  if (screenshot) form.set("screenshot", screenshot);
  const response = await request("/api/scan", { method: "POST", body: form, signal });
  await readEvents(response, onEvent, ["result", "error"]);
}

export async function askShieldPay(messages, language, onEvent, signal) {
  const response = await request("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ messages, language }),
    signal,
  });
  await readEvents(response, onEvent, ["reply", "error"]);
}
