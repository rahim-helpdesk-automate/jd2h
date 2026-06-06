export type QuestionType = "option" | "text" | "multiselect" | "toggle" | "slider";

export interface Question {
  id: string;
  step: number;
  category: string;
  type: QuestionType;
  question: string;
  empathyPrompt?: string;
  options?: string[];
  placeholder?: string;
  sliderMin?: number;
  sliderMax?: number;
  sliderStep?: number;
  sliderLabels?: string[];
}

export const QUESTIONS: Question[] = [
  // Q1–Q3: Industry & Context
  {
    id: "q1",
    step: 1,
    category: "Industry & Context",
    type: "option",
    question: "What best describes your business?",
    options: ["Technology / SaaS", "Healthcare / Wellness", "E-commerce / Retail", "Professional Services", "Other"],
  },
  {
    id: "q2",
    step: 2,
    category: "Industry & Context",
    type: "option",
    question: "How large is your current team?",
    options: ["Solo / Just me", "2–10 people", "11–50 people", "50+ people"],
  },
  {
    id: "q3",
    step: 3,
    category: "Industry & Context",
    type: "option",
    question: "How would you describe your current operational pace?",
    options: ["Scaling fast 🚀", "Steady growth 📈", "Maintaining ⚖️", "Rebuilding / Pivoting 🔄"],
  },

  // Q4–Q6: The Mess (Pain Points)
  {
    id: "q4",
    step: 4,
    category: "The Mess",
    type: "text",
    question: "What's the biggest operational bottleneck slowing you down?",
    empathyPrompt: "Don't hold back — the more honest you are, the better your blueprint will be.",
    placeholder: "E.g., 'I spend 3 hours a day in my inbox and nothing ever gets done on time...'",
  },
  {
    id: "q5",
    step: 5,
    category: "The Mess",
    type: "text",
    question: "How many hours per week do YOU personally spend on tasks someone else should be doing?",
    empathyPrompt: "This number is usually higher than people expect. Be honest with yourself.",
    placeholder: "E.g., '15+ hours on admin tasks, data entry, scheduling...'",
  },
  {
    id: "q6",
    step: 6,
    category: "The Mess",
    type: "text",
    question: "What would happen to your business if nothing changed in the next 90 days?",
    empathyPrompt: "Visualizing the cost of inaction is the first step to change.",
    placeholder: "E.g., 'We would miss our Q3 targets and I would burn out completely...'",
  },

  // Q7–Q9: Desired Outcomes
  {
    id: "q7",
    step: 7,
    category: "Desired Outcomes",
    type: "option",
    question: "If you could wave a magic wand, what would your ideal operational state look like?",
    options: [
      "Inbox Zero + documented SOPs",
      "Fully automated workflows",
      "Delegated projects running smoothly",
      "Structured reporting & analytics",
    ],
  },
  {
    id: "q8",
    step: 8,
    category: "Desired Outcomes",
    type: "option",
    question: "What's the #1 result that would make this hire a 10/10 success for you?",
    options: [
      "I reclaim 20+ hours/week",
      "Our team ships faster with fewer errors",
      "Clients get a dramatically better experience",
      "We scale revenue without adding chaos",
    ],
  },
  {
    id: "q9",
    step: 9,
    category: "Desired Outcomes",
    type: "option",
    question: "What does 'freedom' look like for you in this business?",
    options: [
      "Working only on strategy & vision",
      "Taking real vacations without checking in",
      "Closing deals, not doing operations",
      "Building the next product or revenue stream",
    ],
  },

  // Q10–Q12: Hard Skills (Needs)
  {
    id: "q10",
    step: 10,
    category: "Hard Skills",
    type: "multiselect",
    question: "Which tools & platforms does your hire need to know?",
    options: [
      "Notion", "Asana / ClickUp", "HubSpot", "Slack",
      "Zapier / Make", "Google Workspace", "Salesforce",
      "QuickBooks / Xero", "Shopify", "Airtable", "Other",
    ],
  },
  {
    id: "q11",
    step: 11,
    category: "Hard Skills",
    type: "multiselect",
    question: "What type of tasks will dominate this role?",
    options: [
      "Admin & Operations", "Technical / Automation",
      "Creative / Content", "Reporting & Analytics",
      "Client Communications", "Research & Strategy",
    ],
  },
  {
    id: "q12",
    step: 12,
    category: "Hard Skills",
    type: "option",
    question: "What level of experience do you need?",
    options: [
      "Entry-level (1–2 yrs, will train)",
      "Mid-level (3–5 yrs, minimal guidance)",
      "Senior (5+ yrs, fully autonomous)",
      "Executive Assistant caliber",
    ],
  },

  // Q13–Q15: Logistics (Wants)
  {
    id: "q13",
    step: 13,
    category: "Logistics",
    type: "option",
    question: "What timezone overlap do you need?",
    options: ["US Eastern (EST/EDT)", "US Pacific (PST/PDT)", "UK / Europe (GMT/CET)", "Fully Flexible"],
  },
  {
    id: "q14",
    step: 14,
    category: "Logistics",
    type: "slider",
    question: "What's your preferred working schedule?",
    sliderMin: 10,
    sliderMax: 40,
    sliderStep: 10,
    sliderLabels: ["10h/wk", "20h/wk", "30h/wk", "Full-time 40h"],
  },
  {
    id: "q15",
    step: 15,
    category: "Logistics",
    type: "option",
    question: "What's your work location preference?",
    options: ["Fully Remote", "Hybrid (some overlap)", "Prefer Onsite (local)"],
  },
];

export const TOTAL_STEPS = QUESTIONS.length;
