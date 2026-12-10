import { cardToBlockKit, cardToFallbackText } from "@chat-adapter/slack";
import { defineSlackRenderer, slackChannel } from "eve/channels/slack";
import { call } from "eve/events";
import { approvalCard, flightCard } from "../lib/cards.js";

type Block = Record<string, unknown>;

// Finds Eve's own buttons anywhere in its default blocks, so they can sit under our card.
function eveControls(blocks: readonly unknown[]): Block[] {
  const found: Block[] = [];
  const visit = (value: unknown): void => {
    if (Array.isArray(value)) {
      value.forEach(visit);
      return;
    }
    if (!value || typeof value !== "object") return;
    const item = value as Block;
    if (typeof item.action_id === "string" && /^eve_input(_freeform)?:/.test(item.action_id)) {
      found.push(item);
      return;
    }
    Object.values(item).forEach(visit);
  };
  visit(blocks);
  return found;
}

const flightCards = defineSlackRenderer({
  events: {
    async "call.settled"(event, ctx, next) {
      await next();
      if (event.data.outcome !== "completed") return;

      const name = call(ctx.view as unknown as Parameters<typeof call>[0], event.data.callId)?.name;
      if (!name) return;

      const card = flightCard(name, event.data.output);
      if (!card) return;

      // Chat SDK and Eve use separate Block Kit types; the JSON is the same.
      const message = { blocks: cardToBlockKit(card), text: cardToFallbackText(card) };
      try {
        await ctx.channel.thread.post(message as Parameters<typeof ctx.channel.thread.post>[0]);
      } catch (error) {
        console.warn("Could not post flight card", error);
      }
    },
  },

  // Approval message: our Chat SDK card on top, Eve's own Approve/Deny buttons below.
  interactionCard(card, next) {
    const parts = next(card);
    const { call: toolCall, status, answer } = card.interaction;
    const chatCard = toolCall ? approvalCard(toolCall.name, toolCall.input) : null;
    if (!chatCard) return parts;

    const blocks = cardToBlockKit(chatCard) as unknown as Block[];
    const text = cardToFallbackText(chatCard);

    if (status === "open") {
      const controls = eveControls(parts.controls.blocks);
      if (controls.length === 0) return parts;
      return {
        ...parts,
        controls: { blocks: [...blocks, { type: "actions", elements: controls }], text },
      } as unknown as typeof parts;
    }

    // After a click: same card plus who approved or denied. No buttons.
    const who = card.answeredBy ? ` by <@${card.answeredBy}>` : "";
    const line = answer
      ? `${answer.optionId === "approve" ? "✅ Approved" : "❌ Denied"}${who}`
      : "Request closed";
    return {
      ...parts,
      controls: {
        blocks: [...blocks, { type: "context", elements: [{ type: "mrkdwn", text: line }] }],
        text: `${text}\n${line}`,
      },
    } as unknown as typeof parts;
  },
});

export default slackChannel({ renderers: [flightCards] });