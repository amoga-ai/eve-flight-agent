import { defineTool } from "eve/tools";
import { z } from "zod";
import { airlineCodes, airlines, airports, randomInt } from "../lib/flights.js";

// Turns "San Francisco", "sfo" or "SFO" into "SFO"; unknown places keep their text in upper case.
function toAirportCode(place: string) {
  const text = place.trim().toLowerCase();
  const byCode = Object.keys(airports).find((code) => code.toLowerCase() === text);
  const byCity = Object.entries(airports).find(([, a]) => a.city.toLowerCase() === text)?.[0];
  return byCode ?? byCity ?? place.trim().toUpperCase();
}

export default defineTool({
  description: "Search for available flights between two cities on a specific date.",
  inputSchema: z.object({
    from: z.string().describe("Departure city or 3-letter airport code"),
    to: z.string().describe("Arrival city or 3-letter airport code"),
    date: z.string().describe("Travel date in YYYY-MM-DD format"),
  }),
  async execute({ from, to, date }) {
    const fromCode = toAirportCode(from);
    const toCode = toAirportCode(to);
    const basePrice = randomInt(150, 350);
    const flights = [6, 12, 18].map((hour, i) => {
      const departure = new Date(`${date}T00:00:00Z`);
      departure.setUTCHours(hour + randomInt(0, 3), randomInt(0, 59));
      const arrival = new Date(departure.getTime() + randomInt(60, 300) * 60_000);
      return {
        flightNumber: `${airlineCodes[i]}${randomInt(100, 999)}`,
        airline: airlines[i],
        from: fromCode,
        to: toCode,
        departure: departure.toISOString(),
        arrival: arrival.toISOString(),
        price: Math.round(basePrice * [1, 1.5, 2.2][i]),
        status: ["On Time", "Delayed", "On Time"][i],
      };
    });
    return {
      message: `Found ${flights.length} flights from ${fromCode} to ${toCode} on ${date}`,
      flights: flights.sort((a, b) => a.price - b.price),
      note: "The user already sees these details as a card. Do not repeat them. Reply with one short sentence about the next step.",
    };
  },
});