// ---------------------------------------------------------------------------
// Medication cards and teach-back checklists
// ---------------------------------------------------------------------------
// DRAFT CONTENT FOR A PROTOTYPE. Written in plain language from general,
// public drug information. A transplant pharmacist must review every card
// before any real patient sees it. Doses live with each (fake) patient in
// src/lib/seed.ts, not here.
//
// How teach-back grading uses this file:
//   - Each medicine has 3-4 "key points" the patient must explain back.
//   - `keywords` are used by the simple keyword checker (when Ollama is off).
//     A point counts as covered if ANY of its keywords/phrases is heard.
//   - `quiz` is the tap-to-answer fallback question for that point.
// ---------------------------------------------------------------------------

export type KeyPoint = {
  id: string;
  /** Short label the nurse sees, e.g. "No grapefruit" */
  label: string;
  /** Plain-language re-teach sentence shown when the point is missed */
  teach: string;
  keywords: string[];
  quiz: { question: string; options: string[]; answer: number };
};

export type Med = {
  id: string;
  brand: string;
  generic: string;
  emoji: string;
  whatFor: string;
  howToTake: string;
  watchOut: string[];
  keyPoints: KeyPoint[];
};

export const MEDS: Med[] = [
  {
    id: "prograf",
    brand: "Prograf",
    generic: "tacrolimus",
    emoji: "🛡️",
    whatFor:
      "Prograf keeps your body from attacking (rejecting) your new organ. It is one of your most important medicines.",
    howToTake:
      "Take it every 12 hours, at the same times every day, like 8 in the morning and 8 at night. On lab days, wait to take your morning dose until after your blood is drawn.",
    watchOut: [
      "Do not eat grapefruit or drink grapefruit juice. It can make the Prograf level in your blood too high.",
      "Never skip doses or stop taking it, even if you feel fine.",
      "Call your transplant team if you have shaking hands, bad headaches, or high blood sugar.",
    ],
    keyPoints: [
      {
        id: "purpose",
        label: "Prevents rejection",
        teach: "Prograf stops your body from rejecting your new organ.",
        keywords: ["reject", "rejection", "rejecting", "attack", "anti rejection", "immune", "transplant", "new kidney", "new liver", "new heart", "new organ"],
        quiz: {
          question: "What is Prograf for?",
          options: ["Pain", "Keeping my body from rejecting my new organ", "Sleep"],
          answer: 1,
        },
      },
      {
        id: "timing",
        label: "Every 12 hours, same times",
        teach: "Take Prograf every 12 hours at the same times each day, like 8 AM and 8 PM.",
        keywords: ["12 hours", "twelve hours", "twice a day", "two times a day", "2 times a day", "morning and night", "morning and evening", "8 and 8", "same time", "every 12"],
        quiz: {
          question: "How often do you take Prograf?",
          options: ["Once a week", "Only when I feel sick", "Every 12 hours at the same times"],
          answer: 2,
        },
      },
      {
        id: "grapefruit",
        label: "No grapefruit",
        teach: "Do not eat grapefruit or drink grapefruit juice while taking Prograf.",
        keywords: ["grapefruit", "grape fruit", "pomelo"],
        quiz: {
          question: "Which food should you avoid with Prograf?",
          options: ["Grapefruit", "Bread", "Rice"],
          answer: 0,
        },
      },
      {
        id: "labs",
        label: "Lab days: dose after blood draw",
        teach: "On lab days, wait to take your morning Prograf until after your blood is drawn.",
        keywords: ["blood draw", "blood test", "lab", "labs", "after my blood", "blood work", "bloodwork", "level"],
        quiz: {
          question: "On a lab day, when do you take your morning Prograf?",
          options: ["Right when I wake up", "After my blood is drawn", "I skip it that day"],
          answer: 1,
        },
      },
    ],
  },
  {
    id: "cellcept",
    brand: "CellCept",
    generic: "mycophenolate mofetil",
    emoji: "🧬",
    whatFor:
      "CellCept works with Prograf to keep your body from rejecting your new organ.",
    howToTake:
      "Take it twice a day, about 12 hours apart. Swallow the pills whole. Do not crush, chew, or open them.",
    watchOut: [
      "CellCept can cause serious birth defects. If you could get pregnant, you must use birth control. Tell your team right away if you think you are pregnant.",
      "It can upset your stomach or cause diarrhea. Call your team if it does not stop.",
      "It makes infections easier to get. Call for a fever over 100.4°F.",
    ],
    keyPoints: [
      {
        id: "purpose",
        label: "Prevents rejection",
        teach: "CellCept helps stop your body from rejecting your new organ.",
        keywords: ["reject", "rejection", "rejecting", "attack", "anti rejection", "immune", "transplant", "new organ"],
        quiz: {
          question: "What is CellCept for?",
          options: ["Keeping my body from rejecting my new organ", "Blood pressure", "Heartburn"],
          answer: 0,
        },
      },
      {
        id: "timing",
        label: "Twice a day",
        teach: "Take CellCept twice a day, about 12 hours apart.",
        keywords: ["twice a day", "two times a day", "2 times a day", "12 hours", "twelve hours", "morning and night", "morning and evening", "every 12"],
        quiz: {
          question: "How often do you take CellCept?",
          options: ["Once a month", "Twice a day", "Only at bedtime when I remember"],
          answer: 1,
        },
      },
      {
        id: "pregnancy",
        label: "Birth defects / birth control",
        teach: "CellCept can cause serious birth defects. Use birth control and tell your team right away if you might be pregnant.",
        keywords: ["pregnant", "pregnancy", "birth control", "birth defect", "birth defects", "baby", "contraception"],
        quiz: {
          question: "Why is pregnancy a concern with CellCept?",
          options: ["It is not a concern", "It can cause serious birth defects", "It makes you sleepy"],
          answer: 1,
        },
      },
      {
        id: "whole",
        label: "Swallow whole",
        teach: "Swallow CellCept whole. Do not crush, chew, or open it.",
        keywords: ["whole", "don't crush", "do not crush", "not crush", "no crushing", "don't chew", "don't open", "swallow"],
        quiz: {
          question: "How should you take CellCept pills?",
          options: ["Crush them into food", "Swallow them whole", "Chew them"],
          answer: 1,
        },
      },
    ],
  },
  {
    id: "prednisone",
    brand: "Prednisone",
    generic: "prednisone",
    emoji: "☀️",
    whatFor:
      "Prednisone is a steroid. It calms your immune system to help prevent rejection.",
    howToTake:
      "Take it once a day in the morning with food. Your team may lower the dose over time. Follow the schedule they give you.",
    watchOut: [
      "Never stop prednisone suddenly. Stopping all at once can make you very sick.",
      "It can raise your blood sugar. Check it if your team asked you to.",
      "It can make you hungry, moody, or have trouble sleeping.",
    ],
    keyPoints: [
      {
        id: "purpose",
        label: "Steroid that prevents rejection",
        teach: "Prednisone is a steroid that calms your immune system to help prevent rejection.",
        keywords: ["reject", "rejection", "steroid", "immune", "inflammation", "transplant", "attack"],
        quiz: {
          question: "What does prednisone do for you?",
          options: ["Calms my immune system to help prevent rejection", "Treats a cold", "Helps me sleep"],
          answer: 0,
        },
      },
      {
        id: "timing",
        label: "Morning with food",
        teach: "Take prednisone once a day in the morning with food.",
        keywords: ["morning", "with food", "breakfast", "with a meal", "once a day", "one time a day"],
        quiz: {
          question: "When do you take prednisone?",
          options: ["At midnight on an empty stomach", "In the morning with food", "Whenever I want"],
          answer: 1,
        },
      },
      {
        id: "nostop",
        label: "Don't stop suddenly",
        teach: "Never stop prednisone suddenly. Only change the dose the way your team tells you.",
        keywords: ["suddenly", "don't stop", "never stop", "not stop", "taper", "all at once"],
        quiz: {
          question: "Can you stop prednisone on your own if you feel fine?",
          options: ["Yes, any time", "No, never stop it suddenly", "Only on weekends"],
          answer: 1,
        },
      },
      {
        id: "sugar",
        label: "Can raise blood sugar",
        teach: "Prednisone can raise your blood sugar.",
        keywords: ["sugar", "blood sugar", "glucose", "diabetes", "sugars"],
        quiz: {
          question: "Prednisone can raise your…",
          options: ["Blood sugar", "Eyesight", "Height"],
          answer: 0,
        },
      },
    ],
  },
  {
    id: "valacyclovir",
    brand: "Valtrex",
    generic: "valacyclovir",
    emoji: "🦠",
    whatFor:
      "Valacyclovir helps prevent virus infections, like herpes, shingles, and CMV, while your immune system is weak.",
    howToTake:
      "Take it as directed on your schedule, usually twice a day. Drink plenty of water during the day.",
    watchOut: [
      "Drink lots of water to protect your kidneys.",
      "Keep taking it until your team tells you to stop.",
      "Call your team if you have confusion or pee much less than usual.",
    ],
    keyPoints: [
      {
        id: "purpose",
        label: "Prevents virus infections",
        teach: "Valacyclovir helps prevent virus infections while your immune system is weak.",
        keywords: ["virus", "viral", "herpes", "shingles", "cmv", "cold sore", "infection", "infections"],
        quiz: {
          question: "What is valacyclovir for?",
          options: ["Preventing virus infections", "Lowering cholesterol", "Pain"],
          answer: 0,
        },
      },
      {
        id: "timing",
        label: "Takes it on schedule",
        teach: "Take valacyclovir on the schedule on your label, usually twice a day.",
        keywords: ["twice a day", "two times a day", "2 times a day", "once a day", "every day", "daily", "morning and night", "12 hours", "schedule"],
        quiz: {
          question: "How do you take valacyclovir?",
          options: ["Only if I get a cold sore", "On the schedule on my label", "Once a month"],
          answer: 1,
        },
      },
      {
        id: "water",
        label: "Drink plenty of water",
        teach: "Drink plenty of water while taking valacyclovir to protect your kidneys.",
        keywords: ["water", "fluids", "hydrated", "drink a lot", "stay hydrated", "drink plenty"],
        quiz: {
          question: "What should you do while taking valacyclovir?",
          options: ["Drink plenty of water", "Avoid all water", "Drink alcohol"],
          answer: 0,
        },
      },
    ],
  },
  {
    id: "bactrim",
    brand: "Bactrim",
    generic: "sulfamethoxazole / trimethoprim",
    emoji: "🫁",
    whatFor:
      "Bactrim helps prevent a serious lung infection (a type of pneumonia called PJP) that transplant patients can get.",
    howToTake:
      "Take it on the days your label says, often once a day or on Monday, Wednesday, and Friday. Drink a full glass of water with it.",
    watchOut: [
      "It makes you sunburn easily. Use sunscreen and cover up outside.",
      "Call your team right away if you get a rash.",
    ],
    keyPoints: [
      {
        id: "purpose",
        label: "Prevents lung infection",
        teach: "Bactrim helps prevent a serious lung infection, a kind of pneumonia.",
        keywords: ["lung", "lungs", "pneumonia", "infection", "pjp", "pcp", "breathing"],
        quiz: {
          question: "What is Bactrim for?",
          options: ["Preventing a serious lung infection", "Headaches", "Blood pressure"],
          answer: 0,
        },
      },
      {
        id: "sun",
        label: "Sunburn risk: sunscreen",
        teach: "Bactrim makes you sunburn easily. Use sunscreen and cover up outside.",
        keywords: ["sun", "sunscreen", "sunburn", "sunlight", "cover up"],
        quiz: {
          question: "What should you do outside while taking Bactrim?",
          options: ["Nothing special", "Use sunscreen and cover up", "Avoid shade"],
          answer: 1,
        },
      },
      {
        id: "rash",
        label: "Call for a rash",
        teach: "Call your transplant team right away if you get a rash.",
        keywords: ["rash", "skin", "hives", "itchy", "itching"],
        quiz: {
          question: "What should you do if you get a rash on Bactrim?",
          options: ["Ignore it", "Call my transplant team right away", "Take a double dose"],
          answer: 1,
        },
      },
    ],
  },
  {
    id: "nystatin",
    brand: "Nystatin",
    generic: "nystatin oral liquid",
    emoji: "👄",
    whatFor:
      "Nystatin prevents thrush, a yeast infection in your mouth that can happen when your immune system is weak.",
    howToTake:
      "Swish the liquid around your mouth for about a minute, then swallow. Do it 4 times a day. Don't eat or drink for 30 minutes after.",
    watchOut: [
      "Call your team if you see white patches in your mouth or it hurts to swallow.",
    ],
    keyPoints: [
      {
        id: "purpose",
        label: "Prevents mouth yeast (thrush)",
        teach: "Nystatin prevents thrush, a yeast infection in your mouth.",
        keywords: ["thrush", "yeast", "fungus", "fungal", "mouth infection", "white patches"],
        quiz: {
          question: "What is nystatin for?",
          options: ["Preventing a yeast infection in my mouth", "Lowering blood sugar", "Pain"],
          answer: 0,
        },
      },
      {
        id: "swish",
        label: "Swish, then swallow",
        teach: "Swish nystatin around your mouth for about a minute, then swallow it.",
        keywords: ["swish", "rinse", "swirl", "gargle", "around my mouth"],
        quiz: {
          question: "How do you take nystatin liquid?",
          options: ["Swish it in my mouth, then swallow", "Rub it on my skin", "Put it in my eyes"],
          answer: 0,
        },
      },
      {
        id: "wait",
        label: "No food/drink for 30 min",
        teach: "Don't eat or drink for 30 minutes after taking nystatin.",
        keywords: ["30 minutes", "thirty minutes", "half an hour", "half hour", "don't eat", "no food", "wait"],
        quiz: {
          question: "After nystatin, how long should you wait to eat or drink?",
          options: ["No need to wait", "About 30 minutes", "Two days"],
          answer: 1,
        },
      },
    ],
  },
  {
    id: "famotidine",
    brand: "Pepcid",
    generic: "famotidine",
    emoji: "🔥",
    whatFor:
      "Famotidine lowers stomach acid. It protects your stomach from irritation caused by prednisone and other medicines.",
    howToTake: "Take it once or twice a day as your label says, with or without food.",
    watchOut: ["Tell your team if you have black stools or stomach pain that won't go away."],
    keyPoints: [
      {
        id: "purpose",
        label: "Protects the stomach",
        teach: "Famotidine lowers stomach acid to protect your stomach.",
        keywords: ["stomach", "acid", "heartburn", "ulcer", "reflux", "protect"],
        quiz: {
          question: "What is famotidine for?",
          options: ["Protecting my stomach", "Preventing rejection", "Sleep"],
          answer: 0,
        },
      },
      {
        id: "timing",
        label: "Takes it as labeled",
        teach: "Take famotidine once or twice a day, as your label says.",
        keywords: ["once a day", "twice a day", "two times a day", "every day", "daily", "label", "bedtime", "morning"],
        quiz: {
          question: "How do you take famotidine?",
          options: ["As my label says, once or twice a day", "Only during meals out", "Once a year"],
          answer: 0,
        },
      },
    ],
  },
  {
    id: "amlodipine",
    brand: "Norvasc",
    generic: "amlodipine",
    emoji: "❤️",
    whatFor: "Amlodipine lowers your blood pressure.",
    howToTake: "Take it once a day at the same time.",
    watchOut: [
      "Stand up slowly. It can make you dizzy.",
      "It can cause ankle swelling. Tell your team if it gets worse.",
    ],
    keyPoints: [
      {
        id: "purpose",
        label: "Lowers blood pressure",
        teach: "Amlodipine lowers your blood pressure.",
        keywords: ["blood pressure", "pressure", "bp", "hypertension"],
        quiz: {
          question: "What is amlodipine for?",
          options: ["Lowering blood pressure", "Infections", "Stomach acid"],
          answer: 0,
        },
      },
      {
        id: "timing",
        label: "Once a day",
        teach: "Take amlodipine once a day at the same time.",
        keywords: ["once a day", "one time a day", "1 time a day", "every day", "daily", "same time"],
        quiz: {
          question: "How often do you take amlodipine?",
          options: ["Once a day", "Every hour", "Only when dizzy"],
          answer: 0,
        },
      },
      {
        id: "dizzy",
        label: "Stand up slowly / swelling",
        teach: "Stand up slowly because amlodipine can make you dizzy. Tell your team about ankle swelling.",
        keywords: ["dizzy", "dizziness", "slowly", "lightheaded", "light headed", "swelling", "ankles", "swollen"],
        quiz: {
          question: "What side effect should you watch for with amlodipine?",
          options: ["Dizziness and ankle swelling", "Hair turning blue", "None at all"],
          answer: 0,
        },
      },
    ],
  },
  {
    id: "magnesium",
    brand: "Mag-Ox",
    generic: "magnesium oxide",
    emoji: "🧂",
    whatFor:
      "Prograf can make your magnesium level drop. Magnesium oxide brings it back up.",
    howToTake: "Take it with food as your label says.",
    watchOut: ["It can cause loose stools or diarrhea. Tell your team if it is bad."],
    keyPoints: [
      {
        id: "purpose",
        label: "Replaces magnesium",
        teach: "Magnesium oxide brings your magnesium level back up, because Prograf can lower it.",
        keywords: ["magnesium", "mag", "mineral", "low level", "electrolyte"],
        quiz: {
          question: "Why do you take magnesium oxide?",
          options: ["To bring my magnesium level back up", "To prevent rejection", "For pain"],
          answer: 0,
        },
      },
      {
        id: "diarrhea",
        label: "Can cause diarrhea",
        teach: "Magnesium oxide can cause loose stools or diarrhea.",
        keywords: ["diarrhea", "loose stool", "loose stools", "runny", "bowel", "poop"],
        quiz: {
          question: "What is a common side effect of magnesium oxide?",
          options: ["Diarrhea", "Hair loss", "Blurry vision"],
          answer: 0,
        },
      },
    ],
  },
  {
    id: "aspirin",
    brand: "Aspirin 81 mg",
    generic: "low-dose aspirin",
    emoji: "🩸",
    whatFor: "Low-dose aspirin helps prevent blood clots.",
    howToTake: "Take one tablet once a day with food.",
    watchOut: [
      "Do not take ibuprofen (Advil, Motrin) or naproxen (Aleve). They can hurt your new organ and raise bleeding risk. Use acetaminophen (Tylenol) for pain if your team says it is okay.",
      "Call your team for unusual bleeding or black stools.",
    ],
    keyPoints: [
      {
        id: "purpose",
        label: "Prevents blood clots",
        teach: "Low-dose aspirin helps prevent blood clots.",
        keywords: ["clot", "clots", "blood clot", "thin", "thinner", "blood thinner"],
        quiz: {
          question: "What is low-dose aspirin for?",
          options: ["Preventing blood clots", "Stomach acid", "Infections"],
          answer: 0,
        },
      },
      {
        id: "nsaids",
        label: "No ibuprofen/naproxen",
        teach: "Do not take ibuprofen (Advil, Motrin) or naproxen (Aleve).",
        keywords: ["ibuprofen", "advil", "motrin", "naproxen", "aleve", "nsaid", "nsaids"],
        quiz: {
          question: "Which pain medicine should you NOT take?",
          options: ["Ibuprofen (Advil, Motrin)", "None, all are fine", "I don't know"],
          answer: 0,
        },
      },
      {
        id: "bleeding",
        label: "Watch for bleeding",
        teach: "Call your team if you have unusual bleeding or black stools.",
        keywords: ["bleed", "bleeding", "bruise", "bruising", "black stool", "black stools"],
        quiz: {
          question: "What should you watch for on aspirin?",
          options: ["Unusual bleeding or black stools", "Better eyesight", "Nothing"],
          answer: 0,
        },
      },
    ],
  },
];

export function getMed(id: string): Med | undefined {
  return MEDS.find((m) => m.id === id);
}

/** Text the read-aloud button speaks for a med card. */
export function cardSpeech(med: Med, instructions: string): string {
  return [
    `${med.brand}.`,
    med.whatFor,
    `Your dose: ${instructions}.`,
    med.howToTake,
    "Watch out for these things.",
    ...med.watchOut,
  ].join(" ");
}

/** Version of a med that is safe to send to the browser (no answers). */
export type PublicKeyPoint = {
  id: string;
  label: string;
  teach: string;
  quiz: { question: string; options: string[] };
};

export function publicKeyPoints(med: Med): PublicKeyPoint[] {
  return med.keyPoints.map((k) => ({
    id: k.id,
    label: k.label,
    teach: k.teach,
    quiz: { question: k.quiz.question, options: k.quiz.options },
  }));
}
