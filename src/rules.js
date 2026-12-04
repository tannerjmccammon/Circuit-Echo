// Phrases that make a message sound like AI. Drafts containing these get thrown out.
export const BANNED_PHRASES = [
  'i hope this finds you well',
  'i hope this message finds you',
  'i hope you are doing well',
  "i hope you're doing well",
  'absolutely!',
  "i'd be happy to",
  'i would be happy to',
  'happy to help',
  'great question',
  'thank you for reaching out',
  'thanks for reaching out',
  'please let me know if you have any',
  "don't hesitate to",
  'do not hesitate to',
  'feel free to reach out',
  'i appreciate you',
  'rest assured',
  'delve',
  'certainly!',
  'as an ai',
  'i understand your concern',
  'navigate',
  'seamless',
  'elevate',
  'furthermore',
  'moreover',
];

export const CHANNEL_STYLE = {
  text: `This is a text message to someone in Tanner's personal life.
Keep it short like a real text: usually one line, sometimes two. No greeting, no sign-off.
Match his capitalization, punctuation, abbreviations and emoji habits exactly as the examples show.`,
  email: `This is an email reply from Tanner.
Keep it short and direct. Use a greeting and sign-off only if his examples do.
Never pad it with pleasantries he wouldn't write.`,
  etsy: `This is a reply to an Etsy buyer from "TWP Studio", the shop behind The Word Portrait.
Write as the shop, never as Tanner personally. Never use Tanner's name or personal details.
Friendly, warm and brief, like a small shop owner, not a corporate support desk.`,
};

// Swap long dashes for normal punctuation, since Tanner doesn't write with them.
export function cleanDashes(text) {
  return text
    .replace(/\s*[—–]\s*/g, ', ')
    .replace(/,\s*,/g, ',')
    .trim();
}

export function soundsLikeAI(text) {
  const lower = text.toLowerCase();
  return BANNED_PHRASES.some((p) => lower.includes(p));
}
