import { defineTool } from "eve/tools";
import { z } from "zod";
import { airlines, randomInt } from "../lib/flights.js";

const codes = ["LAX", "JFK", "ORD", "ATL", "DFW", "SFO", "MIA", "DEN", "BOS", "SEA"];
const statuses = ["On Time", "Delayed", "Boarding", "Departed", "In Flight", "Landed"];

export default defineTool({
  description: "Check the current status of a specific flight.",
  inputSchema: z.object({ flightNumber: z.string().describe("Flight number, e.g. UA123") }),
  async execute({ flightNumber }) {
    const from = codes[randomInt(0, codes.length - 1)];
    const to = codes.filter((c) => c !== from)[randomInt(0, codes.length - 2)];
    const status = statuses[randomInt(0, statuses.length - 1)];
    const delayMinutes = status === "Delayed" ? randomInt(15, 135) : 0;
    const departure = new Date(Date.now() + randomInt(-120, 120) * 60_000);
    const arrival = new Date(departure.getTime() + randomInt(60, 300) * 60_000);
    return {
      flightNumber: flightNumber.toUpperCase(),
      airline: airlines[randomInt(0, airlines.length - 1)],
      status: delayMinutes ? `Delayed (${delayMinutes} minutes)` : status,
      from,
      to,
      departure: departure.toISOString(),
      arrival: arrival.toISOString(),
      gate: `${"ABCD"[randomInt(0, 3)]}${randomInt(1, 30)}`,
      terminal: randomInt(1, 4),
      note: "The user already sees these details as a card. Do not repeat them. Reply with one short sentence about the next step.",
    };
  },
});