import type { Agent, AgentId } from "./types";

export const AGENTS: Agent[] = [
  {
    id: "michael",
    name: "Michael Anderson",
    initials: "MA",
    role: "Broker / Owner",
    email: "michael@andersonrealty.example",
    phone: "(612) 555-0101",
    color: "#101C31",
    metrics: { assigned: 38, contacted: 14, qualified: 9, upcoming: 2 },
  },
  {
    id: "sarah",
    name: "Sarah Mitchell",
    initials: "SM",
    role: "Senior Agent",
    email: "sarah@andersonrealty.example",
    phone: "(612) 555-0102",
    color: "#3B82F6",
    metrics: { assigned: 62, contacted: 22, qualified: 15, upcoming: 3 },
  },
  {
    id: "james",
    name: "James Carter",
    initials: "JC",
    role: "Buyer's Agent",
    email: "james@andersonrealty.example",
    phone: "(612) 555-0103",
    color: "#0F766E",
    metrics: { assigned: 54, contacted: 19, qualified: 12, upcoming: 3 },
  },
  {
    id: "emily",
    name: "Emily Roberts",
    initials: "ER",
    role: "Listing Agent",
    email: "emily@andersonrealty.example",
    phone: "(612) 555-0104",
    color: "#7C3AED",
    metrics: { assigned: 51, contacted: 17, qualified: 11, upcoming: 2 },
  },
  {
    id: "david",
    name: "David Thompson",
    initials: "DT",
    role: "Agent",
    email: "david@andersonrealty.example",
    phone: "(612) 555-0105",
    color: "#B45309",
    metrics: { assigned: 43, contacted: 14, qualified: 7, upcoming: 2 },
  },
];

export const agentById = (id: AgentId): Agent => AGENTS.find((a) => a.id === id) ?? AGENTS[0];
