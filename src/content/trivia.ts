/**
 * Preview options only. Confirm the choices with Peighton and David before
 * printing. The MC's final answer key stays on the host device.
 * Bump edition whenever the order of questions or choices changes.
 */
export const edition = "A";

export type Question = {
  prompt: string;
  choices: readonly string[];
  example: string;
  source?: "story" | "day";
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
  pick("Who kissed who?", ["Peighton kissed David", "David kissed Peighton"], 1),
  pick("What date was the couple’s engagement?",
    ["14 February 2025", "27 April 2025", "9 August 2025", "16 December 2025"], 2),
  pick("What time does the ceremony start?",
    ["14:30", "15:00", "15:30", "16:00"], 2, "day"),
  pick("Where was their first international holiday?",
    ["Mauritius", "Thailand", "Namibia", "Portugal"], 2),
  pick("What was their first pet’s name?",
    ["Light", "Shadow", "Luna", "Pepper"], 0),
  pick("What went missing on their first camping trip?",
    ["Car keys", "Tent pegs", "A sleeping bag", "A shoe"], 3),
  pick("What is the couple’s favourite outdoor activity?",
    ["Cycling", "Hiking", "Kayaking", "Camping"], 1),
  pick("What is the first birthday gift the groom got for the bride?",
    ["A book", "A necklace", "Concert tickets", "A camera"], 2),
  pick("What is the first birthday gift the bride got for the groom?",
    ["A record", "A watch", "A jersey", "A game"], 0),
  {
    prompt: "Name a series or a movie the couple has watched more than once",
    choices: [],
    example: "Parks and Recreation / The Office",
  },
  pick("How many guests are attending the wedding?",
    ["92", "108", "120", "136"], 2),
  pick("What is the couple’s (local) honeymoon destination?",
    ["Knysna", "Hermanus", "Paternoster", "Franschhoek"], 1),
  pick("What is the couple’s plan for their first holiday as a married couple (international)?",
    ["An island getaway", "A European rail trip", "A safari", "A road trip in New Zealand"], 3),
];
