import { defineTool } from "eve/tools";
import { z } from "zod";
import { airports, randomInt } from "../lib/flights.js";

export default defineTool({
  description: "Get information about an airport by its 3-letter code.",
  inputSchema: z.object({ airportCode: z.string().describe("3-letter airport code, e.g. LAX") }),
  async execute({ airportCode }) {
    const code = airportCode.toUpperCase();
    const airport = airports[code];
    if (!airport) {
      return { error: `Airport code ${code} not found`, suggestion: `Try one of: ${Object.keys(airports).join(", ")}` };
    }
    return { code, ...airport, terminals: randomInt(1, 4), averageDelay: `${randomInt(0, 29)} minutes`, note: "The user already sees these details as a card. Do not repeat them. Reply with one short sentence about the next step.", };
  },
});