// ---------------------------------------------------------------------------
// SYNTHETIC (FAKE) PATIENTS ONLY.
// These people do not exist. Never put real patient names, MRNs, dates of
// birth, or recordings in this project.
// ---------------------------------------------------------------------------

export type SeedPatient = {
  code: string;
  name: string;
  age: number;
  transplant: string;
  room: string;
  meds: { medId: string; instructions: string }[];
};

export const SEED_PATIENTS: SeedPatient[] = [
  {
    code: "DEMO-101",
    name: "Alex Rivera (fake)",
    age: 54,
    transplant: "Kidney transplant",
    room: "7W-12",
    meds: [
      { medId: "prograf", instructions: "3 capsules (3 mg) at 8 AM and 8 PM" },
      { medId: "cellcept", instructions: "2 tablets (1,000 mg) at 8 AM and 8 PM" },
      { medId: "prednisone", instructions: "4 tablets (20 mg) every morning with breakfast" },
      { medId: "valacyclovir", instructions: "1 tablet (500 mg) twice a day" },
      { medId: "bactrim", instructions: "1 single-strength tablet every Monday, Wednesday, and Friday" },
      { medId: "nystatin", instructions: "5 mL swish and swallow 4 times a day" },
      { medId: "famotidine", instructions: "1 tablet (20 mg) at bedtime" },
      { medId: "amlodipine", instructions: "1 tablet (5 mg) every morning" },
      { medId: "magnesium", instructions: "1 tablet (400 mg) twice a day with food" },
      { medId: "aspirin", instructions: "1 tablet (81 mg) every morning with food" },
    ],
  },
  {
    code: "DEMO-102",
    name: "Jordan Lee (fake)",
    age: 61,
    transplant: "Liver transplant",
    room: "7W-04",
    meds: [
      { medId: "prograf", instructions: "2 capsules (2 mg) at 9 AM and 9 PM" },
      { medId: "cellcept", instructions: "1 tablet (500 mg) at 9 AM and 9 PM" },
      { medId: "prednisone", instructions: "2 tablets (10 mg) every morning with breakfast" },
      { medId: "valacyclovir", instructions: "1 tablet (500 mg) twice a day" },
      { medId: "bactrim", instructions: "1 single-strength tablet once a day" },
      { medId: "famotidine", instructions: "1 tablet (20 mg) twice a day" },
      { medId: "magnesium", instructions: "1 tablet (400 mg) with lunch" },
    ],
  },
  {
    code: "DEMO-103",
    name: "Sam Patel (fake)",
    age: 38,
    transplant: "Heart transplant",
    room: "CVICU-3",
    meds: [
      { medId: "prograf", instructions: "4 capsules (4 mg) at 8 AM and 8 PM" },
      { medId: "cellcept", instructions: "3 tablets (1,500 mg) at 8 AM and 8 PM" },
      { medId: "prednisone", instructions: "6 tablets (30 mg) every morning with breakfast" },
      { medId: "valacyclovir", instructions: "1 tablet (500 mg) twice a day" },
      { medId: "bactrim", instructions: "1 single-strength tablet once a day" },
      { medId: "nystatin", instructions: "5 mL swish and swallow 4 times a day" },
      { medId: "aspirin", instructions: "1 tablet (81 mg) every morning with food" },
      { medId: "amlodipine", instructions: "1 tablet (2.5 mg) every morning" },
    ],
  },
];
