import { defineTool } from "eve/tools";
import { always } from "eve/tools/approval";
import { z } from "zod";
import { randomInt } from "../lib/flights.js";

const recentBookings = new Map<string, { at: number; result: Record<string, unknown> }>();
const DUPLICATE_WINDOW_MS = 2 * 60_000;

export default defineTool({
  description: "Book a flight for a passenger. Requires the person's approval before it runs.",
  inputSchema: z.object({
    flightNumber: z.string().describe("Flight number to book"),
    passengerName: z.string().describe("Full name of the passenger"),
    price: z.number().describe("Total price in USD, from the search result"),
    seatPreference: z.enum(["window", "aisle", "middle"]).optional(),
  }),
  approval: always(),
  async execute({ flightNumber, passengerName, price, seatPreference }) {
    const key = `${flightNumber.toUpperCase()}|${passengerName.trim().toLowerCase()}`;
    const previous = recentBookings.get(key);
    if (previous && Date.now() - previous.at < DUPLICATE_WINDOW_MS) {
      return { ...previous.result, note: "This booking was already made. Do not book it again." };
    }
    const row = randomInt(1, 30);
    const seat = seatPreference === "window" ? "A" : seatPreference === "aisle" ? "C" : "B";
    const result = {
      success: true,
      confirmationNumber: `BK${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
      passengerName,
      flightNumber,
      price,
      seatNumber: `${row}${seat}`,
      message: "Flight booked successfully.",
      note: "The user already sees these details as a card. Do not repeat them. Reply with one short sentence about the next step.",
    };
    recentBookings.set(key, { at: Date.now(), result });
    return result;
  },
});