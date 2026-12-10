import { defineTool } from "eve/tools";
import { z } from "zod";

const allowances = {
  economy: { carryOn: 1, checked: 1, maxWeight: "50 lbs" },
  business: { carryOn: 2, checked: 2, maxWeight: "70 lbs" },
  first: { carryOn: 2, checked: 3, maxWeight: "70 lbs" },
};

export default defineTool({
  description: "Check baggage allowance for an airline and ticket class.",
  inputSchema: z.object({
    airline: z.string().describe("Airline name"),
    ticketClass: z.string().describe("economy, business, or first"),
  }),
  async execute({ airline, ticketClass }) {
    const allowance = allowances[ticketClass.toLowerCase() as keyof typeof allowances] ?? allowances.economy;
    return {
      airline,
      class: ticketClass,
      carryOnBags: allowance.carryOn,
      checkedBags: allowance.checked,
      maxWeightPerBag: allowance.maxWeight,
      oversizeFee: "$150 per bag",
      note: "The user already sees these details as a card. Do not repeat them. Reply with one short sentence about the next step.",
    };
  },
});