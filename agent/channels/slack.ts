import { cardToBlockKit, cardToFallbackText } from "@chat-adapter/slack";
import { defineSlackRenderer, slackChannel } from "eve/channels/slack";
import { call } from "eve/events";
import { flightCard } from "../lib/cards.js";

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
});

export default slackChannel({ renderers: [flightCards] });