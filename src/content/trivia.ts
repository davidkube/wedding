/**
 * Rehearsal only. The server and demo score the same sample answers.
 * Confirm choices and keep any private final key out of the client bundle.
 */
export const edition = "B";

export type Question = {
  prompt: string;
  choices: readonly string[];
  example: string;
  source?: "story" | "day" | "couple";
};

const either = ["Peighton", "David"] as const;
const pick = (
  prompt: string, choices: readonly string[], index: number,
  source?: Question["source"],
): Question => ({ prompt, choices, example: choices[index], source });

export const questions: readonly Question[] = [
  pick("Where did the couple meet?",
    ["At school", "At church", "At a party", "At work"], 1),
  pick("Where did they go on their first date?",
    ["Muizenberg Beach", "Kirstenbosch", "Tokai Forest", "The Waterfront"], 2),
  pick("Who said ‘I love you’ first?", either, 0),
  pick("Who takes longer to get ready?", either, 1),
  pick("Where was the proposal?",
    ["On a boat", "On a beach", "At a restaurant", "On a mountain"], 0, "story"),
  pick("Who is more competitive?", either, 0),
  pick("What is our go-to restaurant?",
    ["Kleinsky’s", "The Hussar Grill", "Col’Cacchio", "The Greek Fisherman"], 0),
  pick("What is their go-to takeout?",
    ["Pizza", "Curry", "Burgers", "Sushi"], 3),
  pick("What suburb did they live in while they were in Joburg?",
    ["Parkhurst", "Melville", "Rosebank", "Bryanston"], 1),
  pick("Who went in for the first kiss?", ["Peighton kissed David", "David kissed Peighton"], 1),
  pick("What date was the couple’s engagement?",
    ["14 February 2025", "27 April 2025", "9 August 2025", "16 December 2025"], 2),
  pick("What time does the ceremony start?",
    ["14:30", "15:00", "15:30", "16:00"], 2, "day"),
  pick("Where was their first international holiday?",
    ["Mauritius", "Thailand", "Namibia", "Portugal"], 2),
  pick("What was their first pet’s name?",
    ["Light", "Shadow", "Luna", "Pepper"], 0),
  pick("What went missing on their first camping trip?",
    ["Car keys", "A torch", "A backpack", "Sunglasses"], 0, "couple"),
  pick("What is the couple’s favourite outdoor activity?",
    ["Cycling", "Walks in the park", "Kayaking", "Camping"], 1, "couple"),
  pick("What is the first birthday gift the groom got for the bride?",
    ["A book", "A necklace", "A group dance class", "A camera"], 2, "couple"),
  pick("What is the first birthday gift the bride got for the groom?",
    ["A record", "A watch", "A surprise visit to Joburg", "A picnic"], 2, "couple"),
  {
    prompt: "Which of these are we not allowed to watch without each other?",
    choices: ["Friends", "Harry Potter", "The Office", "Stranger Things", "Bridgerton", "The Lord of the Rings", "Modern Family", "Gilmore Girls"],
    example: "Harry Potter / Bridgerton",
    source: "couple",
  },
  { prompt: "How many guests are attending the wedding?", choices: [], example: "120", source: "couple" },
  pick("What is the couple’s (local) honeymoon destination?",
    ["Knysna", "Hermanus", "Paternoster", "Franschhoek"], 1),
  pick("What is the couple’s plan for their first holiday as a married couple (international)?",
    ["An island getaway", "A European rail trip", "A safari", "A road trip in New Zealand"], 3),
];
