export const airports: Record<string, { name: string; city: string; timezone: string }> = {
  SFO: { name: "San Francisco International Airport", city: "San Francisco", timezone: "PST" },
  LAX: { name: "Los Angeles International Airport", city: "Los Angeles", timezone: "PST" },
  JFK: { name: "John F. Kennedy International Airport", city: "New York", timezone: "EST" },
  MIA: { name: "Miami International Airport", city: "Miami", timezone: "EST" },
  ATL: { name: "Hartsfield-Jackson Atlanta International Airport", city: "Atlanta", timezone: "EST" },
  ORD: { name: "O'Hare International Airport", city: "Chicago", timezone: "CST" },
};

export const airlines = ["United Airlines", "American Airlines", "Delta Airlines", "Southwest Airlines", "JetBlue"];
export const airlineCodes = ["UA", "AA", "DL", "WN", "B6"];

export function randomInt(min: number, max: number) {
  return min + Math.floor(Math.random() * (max - min + 1));
}