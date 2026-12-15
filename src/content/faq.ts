export const faq = {
  eyebrow: "Questions",
  title: "Good to know",
  dressCodeLink: "Dress code",
  gift: {
    title: "Honeymoon fund",
    intro:
      "Your being there is the only gift we need. If you would like to give something, a contribution towards our honeymoon would mean the world.",
    bankingTitle: "Banking details",
    // Confirm these account details before publishing.
    details: [
      { label: "Bank", value: "Investec" },
      { label: "Account name", value: "DJ Kube" },
      { label: "Account number", value: "10013135598" },
      { label: "Branch code", value: "580105" },
      { label: "Account type", value: "Savings" },
      { label: "Reference", value: "PDHM (Full Name)" },
    ],
    referenceNote: "Please put your own (full!) name in the reference so we know who to thank <3",
    copy: "Copy",
    copied: "Copied!",
  },
  items: [
    {
      q: "Is there parking at the farm?",
      a: "Yes, plenty, on the field by the gate. Follow the signs from the R301.",
    },
    {
      q: "What's happening about drinks?",
      a: "Wine, champagne and non-alcoholic juice will be on the tables all night. There's also a cash bar for anything else.",
    },
    {
      q: "Can we take photos?",
      a: "Phones away for the ceremony, please. After that, snap away and send us the good ones.",
    },
    {
      q: "Can I bring a plus one?",
      a: "Unfortunately there is a limit on the guests we can invite and cannot accommodate a plus one for everyone.",
    },
    {
      q: "Are children allowed?",
      a: "Although we'd love to have all of our friends and family there, due to numbers we can only accommodate children over the age of 11.",
    },
  ],
} as const;
