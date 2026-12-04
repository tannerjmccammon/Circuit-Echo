import Anthropic from '@anthropic-ai/sdk';
import { getSamples, getFacts, getPerson } from './db.js';
import { BANNED_PHRASES, CHANNEL_STYLE, cleanDashes, soundsLikeAI } from './rules.js';

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
const MODEL = process.env.ANTHROPIC_MODEL || 'claude-sonnet-5-5';

function buildSystemPrompt({ channel, samples, facts, person }) {
  const examples = samples.length
    ? samples
        .map((s, i) =>
          s.their_message
            ? `Example ${i + 1}\nThey said: ${s.their_message}\nTanner replied: ${s.my_reply}`
            : `Example ${i + 1}\nTanner wrote: ${s.my_reply}`
        )
        .join('\n\n')
    : '(No examples saved yet. Write plainly and briefly.)';

  const factBlock = facts.length
    ? facts.map((f) => `- ${f.title}: ${f.body}`).join('\n')
    : '(none)';

  return `You write reply drafts that Tanner will send as himself. Your only job is to sound exactly like him.

${CHANNEL_STYLE[channel]}

HOW TANNER WRITES (real messages he sent; copy his length, tone, slang, capitalization and punctuation):
${examples}

FACTS YOU CAN USE (only use one if the conversation needs it; never invent prices, dates, or plans that aren't here or in the conversation):
${factBlock}

${person ? `WHO HE'S TALKING TO: ${person.name}. ${person.notes}` : ''}

RULES:
- Sound like a real person typing quickly, not a polished assistant.
- Never use long dashes. Never use these phrases: ${BANNED_PHRASES.join(', ')}.
- No lists, no bullet points, no three-part phrasing.
- If Tanner gave a gist of what he wants to say, follow it exactly and don't add new commitments.
- If something needs info you don't have (a time, a price), leave a short [brackets] placeholder instead of guessing.

Return ONLY JSON in this exact shape, nothing else:
{"drafts": ["option 1", "option 2", "option 3"]}
Make the three options genuinely different (for example: shortest, warmer, more detailed).`;
}

export async function draftReply({ channel, thread, gist, person: personName }) {
  if (!CHANNEL_STYLE[channel]) throw new Error(`Unknown channel: ${channel}`);
  if (!thread || !thread.trim()) throw new Error('No message to reply to');

  // A gist of just "." or "-" means "you decide".
  if (gist && ['.', '-'].includes(gist.trim())) gist = '';

  // Shortcut trick: "mom: yes after 6" picks the person "mom" and uses "yes after 6" as the gist.
  let person = await getPerson(personName);
  if (!person && gist) {
    const m = gist.match(/^\s*([^:]{1,30}):\s*(.*)$/s);
    if (m) {
      const found = await getPerson(m[1]);
      if (found) {
        person = found;
        gist = m[2];
      }
    }
  }

  const [samples, facts] = await Promise.all([getSamples(channel), getFacts(channel)]);

  const userContent = `The conversation so far, oldest first. Lines starting with "Me:" are messages Tanner already sent, so they are also extra examples of exactly how he writes to this person. Reply to the latest messages from the other side, and don't repeat anything Tanner already said:\n"""\n${thread.trim()}\n"""\n${
    gist && gist.trim() ? `\nWhat Tanner wants to say: ${gist.trim()}\n` : ''
  }\nWrite the three drafts now.`;

  const response = await client.messages.create({
    model: MODEL,
    max_tokens: 800,
    system: buildSystemPrompt({ channel, samples, facts, person }),
    messages: [{ role: 'user', content: userContent }],
  });

  const raw = response.content
    .filter((b) => b.type === 'text')
    .map((b) => b.text)
    .join('')
    .trim();

  let drafts;
  try {
    const jsonText = raw.slice(raw.indexOf('{'), raw.lastIndexOf('}') + 1);
    drafts = JSON.parse(jsonText).drafts;
  } catch {
    drafts = [raw];
  }

  drafts = (Array.isArray(drafts) ? drafts : [String(drafts)])
    .map((d) => cleanDashes(String(d)))
    .filter(Boolean);

  // Throw out anything that still sounds like AI, unless that would leave nothing.
  const human = drafts.filter((d) => !soundsLikeAI(d));
  return human.length ? human : drafts;
}
