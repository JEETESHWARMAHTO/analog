export interface GroupMember {
  name: string;
  rollNumber: string;
}

export interface PresenterInfo {
  members: GroupMember[];
  course: string;
  institution: string;
  date: string;
}

export interface SlideDefinition {
  id: number;
  number: string;
  shortTitle: string;
  title: string;
  section: string;
  objective: string;
  speakerNotes: string[];
  hinglishCue: string;
}

export interface VivaQuestion {
  id: string;
  question: string;
  answer: string;
  formula?: string;
  difficulty: 'Core' | 'Applied' | 'Design';
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export const GENERATED_IMAGES = {
  heroPcb: '/src/assets/images/hero_ring_counter_pcb_1796659760474.jpg',
  labOscilloscope: '/src/assets/images/lab_oscilloscope_stepper_1796659762155.jpg',
} as const;

export const DEFAULT_PRESENTER: PresenterInfo = {
  members: [
    { name: 'Jeeteshwar Mahto', rollNumber: '' },
    { name: 'Ronak Kumar Deo', rollNumber: '' },
    { name: 'Harsh Raj', rollNumber: '' },
  ],
  course: 'B.Tech · Digital & Analog Electronics',
  institution: 'Department of Electronics & Communication Engineering',
  date: 'December 2026',
};

export const SLIDES: SlideDefinition[] = [
  {
    id: 1,
    number: '01',
    shortTitle: 'Title Slide',
    title: 'Ring Counter in Digital & Analog Electronics',
    section: 'Cover',
    objective: 'Introduce the group members, subject context, and presentation roadmap.',
    speakerNotes: [
      'Greet the faculty and classmates, and introduce all three team members: Jeeteshwar Mahto, Ronak Kumar Deo, and Harsh Raj.',
      'State the subject (Digital & Analog Electronics) and topic clearly: Ring Counter — a synchronous shift-register-based sequential counter.',
      'Preview who will present which section: architecture, live simulation, truth table & waveforms, Johnson variant, and real-world applications.',
    ],
    hinglishCue:
      'Start confidently: "Good morning everyone, humlog ke group mein Jeeteshwar Mahto, Ronak Kumar Deo aur Harsh Raj hain, aur aaj humlog Digital and Analog Electronics ka topic Ring Counter present kar rahe hain."',
  },
  {
    id: 2,
    number: '02',
    shortTitle: 'Introduction',
    title: 'What is a Ring Counter?',
    section: 'Fundamentals',
    objective: 'Define the ring counter as a circular SISO/SIPO shift register with direct feedback.',
    speakerNotes: [
      'A Ring Counter is a synchronous sequential circuit formed by cascading N flip-flops in a shift register configuration.',
      'The output of the last flip-flop (Qₙ₋₁) is fed directly back to the data input (D₀) of the first flip-flop, forming a closed loop or "ring".',
      'Exactly one flip-flop holds logic HIGH (1) while all others hold logic LOW (0); each clock edge circulates this single bit around the ring.',
    ],
    hinglishCue:
      'Key point to emphasize: Last flip-flop ka output Q3 wapas first flip-flop ke input D0 me connect hota hai — isiliye data circle (ring) me ghoomta hai.',
  },
  {
    id: 3,
    number: '03',
    shortTitle: 'Block Diagram',
    title: '4-Bit Ring Counter Architecture',
    section: 'Circuit Design',
    objective: 'Explain the D-flip-flop cascade, common clock bus, and Overriding Input (ORI).',
    speakerNotes: [
      'Walk through the 4 D-Flip-Flops (FF0 to FF3) sharing a single synchronous rising-edge Clock (CLK) line.',
      'Explain the Overriding Input (ORI): momentarily pulling ORI LOW triggers PRESET on FF0 (setting Q0 = 1) and CLEAR on FF1, FF2, FF3 (setting Q1 = Q2 = Q3 = 0).',
      'Click on any component on the interactive diagram to spotlight its exact function for the audience.',
    ],
    hinglishCue:
      'ORI (Overriding Input) zaroor explain karein: start karne ke liye pehle FF0 ko PRESET = 1 aur baaki FF1–FF3 ko CLEAR = 0 karna padta hai.',
  },
  {
    id: 4,
    number: '04',
    shortTitle: 'Live Simulator',
    title: 'Working Principle & Live Simulation',
    section: 'Interactive Lab',
    objective: 'Demonstrate bit circulation, clock stepping, lock-out failure, and NOR self-correction live.',
    speakerNotes: [
      'Step through 4 clock pulses manually first so the class sees the HIGH bit shift from Q0 → Q1 → Q2 → Q3 → Q0.',
      'Press Play to show continuous operation and adjust frequency to illustrate how output frequency scales with CLK.',
      'Optionally trigger "Inject 0000" to demonstrate the Lock-Out problem, then enable Self-Correcting NOR to show automatic recovery.',
    ],
    hinglishCue:
      'Live demo impression banata hai! Pehle "Step Clock" dabayein aur dikhayein ki har rising edge par 1 ek stage aage shift ho raha hai.',
  },
  {
    id: 5,
    number: '05',
    shortTitle: 'Truth Table',
    title: 'Truth Table & State Transition Diagram',
    section: 'State Analysis',
    objective: 'Connect the binary state sequence with the circular state graph and unused state count.',
    speakerNotes: [
      'A 4-bit ring counter cycles through exactly N = 4 valid states: 1000, 0100, 0010, and 0001.',
      'With 4 flip-flops, there are 2⁴ = 16 total possible states; therefore 2⁴ − 4 = 12 states are unused.',
      'Click any row in the truth table to highlight its node in the circular state diagram.',
    ],
    hinglishCue:
      'Exam favorite formula batayein: N flip-flops ke liye Valid States = N, aur Unused States = 2^N − N (4-bit mein 16 − 4 = 12 unused states).',
  },
  {
    id: 6,
    number: '06',
    shortTitle: 'Timing Diagram',
    title: 'Timing Waveforms & Frequency Division',
    section: 'Signal Timing',
    objective: 'Analyze oscilloscope waveforms, phase shift, duty cycle, and divide-by-N behavior.',
    speakerNotes: [
      'Each output waveform (Q0–Q3) stays HIGH for exactly 1 clock period and LOW for (N − 1) clock periods.',
      'Therefore, the output frequency is f_out = f_clk / N and the duty cycle is 1/N (25% for a 4-bit ring counter).',
      'Toggle to Johnson mode on the oscilloscope to contrast its 50% duty cycle and f_clk / 2N output frequency.',
    ],
    hinglishCue:
      'Waveform par point karein: har output 1 clock cycle HIGH aur 3 clock cycles LOW rehta hai — matlab 25% duty cycle aur frequency f_clk / 4.',
  },
  {
    id: 7,
    number: '07',
    shortTitle: 'Counter Types',
    title: 'Straight Ring vs. Johnson (Twisted) Counter',
    section: 'Variants',
    objective: 'Compare Straight Ring, Twisted Ring (Johnson), and standard Binary Counters.',
    speakerNotes: [
      'In a Straight Ring Counter, Qₙ₋₁ connects to D₀, giving Mod-N operation and requiring no external decoding gates.',
      'In a Johnson (Twisted Ring) Counter, the inverted output Q̄ₙ₋₁ connects to D₀, doubling the modulus to Mod-2N with 50% duty cycle.',
      'Johnson counters need simple 2-input AND/NOR gates to decode states, while Straight Ring outputs are already decoded (one-hot).',
    ],
    hinglishCue:
      'Simple difference: Straight mein Q3 → D0 (Mod-N), Johnson mein Q3-bar → D0 (Mod-2N, double states with same flip-flops).',
  },
  {
    id: 8,
    number: '08',
    shortTitle: 'Digital vs Analog',
    title: 'Digital Ring Counter vs. Analog Ring Oscillator',
    section: 'Digital & Analog Perspective',
    objective: 'Clarify why a Ring Counter is strictly digital and compare it with its analog counterpart, the Ring Oscillator.',
    speakerNotes: [
      'Clarify an essential Digital & Analog Electronics distinction: a Ring Counter is a digital sequential circuit using flip-flops and clock pulses — an "analog ring counter" is not a standard counter.',
      'Its true analog counterpart is the Analog Ring Oscillator: an odd number of inverter stages (e.g. 3 or 5) connected in a loop so the output self-oscillates continuously.',
      'Walk through the 5-row comparison table: Flip-flops vs Inverters, External clock vs Self-oscillating, Discrete digital states vs Continuous-time periodic waveform.',
    ],
    hinglishCue:
      'Yeh point subject ke naam ("Digital & Analog Electronics") se seedha connect hota hai: Ring Counter strictly digital sequential circuit hai, aur analog side mein iska counterpart "Ring Oscillator" hota hai jo odd number of inverters se khud oscillation generate karta hai.',
  },
  {
    id: 9,
    number: '09',
    shortTitle: 'Pros & Cons',
    title: 'Advantages, Disadvantages & Self-Correction',
    section: 'Engineering Trade-offs',
    objective: 'Cover all key advantages, disadvantages, exam takeaways, and NOR-gate self-correcting feedback.',
    speakerNotes: [
      'Summarize the core advantages: simple design, easy one-hot decoding, high-speed operation, low gate complexity, and clean timing/control generation.',
      'Explain the trade-offs: requires more flip-flops (low hardware efficiency, higher cost), limited counting capacity (only N states), needs initialization, and risks entering an invalid Lock-Out state.',
      'Conclude with the self-correcting NOR gate fix D₀ = (Q₀ + Q₁ + Q₂)′ and highlight the Exam Tip: Main Advantage = simple design & easy decoding; Main Disadvantage = more flip-flops & limited counting capacity.',
    ],
    hinglishCue:
      'Exam tip zaroor highlight karein: Main Advantage hai simple design aur easy decoding; Main Disadvantage hai zyada flip-flops lagna aur sirf N states ki limited capacity.',
  },
  {
    id: 10,
    number: '10',
    shortTitle: 'Applications',
    title: 'Applications of Ring Counter & Ring Oscillator',
    section: 'Real-World Use',
    objective: 'Showcase practical uses across digital clocks, traffic lights, sequence generators, stepper motors, analog TDM, and clock oscillators.',
    speakerNotes: [
      'Digital Ring Counter applications: digital clocks, sequence generators, frequency dividers, traffic light controllers, timing & control circuits, and digital system control units.',
      'Digital-Analog hardware interfaces: 4-phase stepper motor coil drivers, analog CMOS switches for Time-Division Multiplexing (TDM), SAR ADC control, and the popular CD4017 IC.',
      'Analog Ring Oscillator applications: on-chip clock generation, frequency synthesis, and integrated circuit delay testing.',
    ],
    hinglishCue:
      'Real-world examples batayein: Digital clocks, Traffic light controllers, Frequency dividers, Sequence generators, Stepper motor driver, aur IC CD4017.',
  },
  {
    id: 11,
    number: '11',
    shortTitle: 'Summary & Q&A',
    title: 'Conclusion, Key Formulas & Viva Readiness',
    section: 'Conclusion',
    objective: 'Summarize essential equations, core conclusion, exam tip, and invite faculty questions.',
    speakerNotes: [
      'Recap the 4 core formulas: Mod = N, Unused States = 2^N − N, f_out = f_clk / N, Duty Cycle = 1/N.',
      'Give the crisp conclusion: a ring counter is a simple, fast digital counter ideal for sequence generation and timing, balancing easy decoding against higher flip-flop count.',
      'Thank the professor and audience on behalf of Jeeteshwar Mahto, Ronak Kumar Deo, and Harsh Raj, and open the floor for viva questions.',
    ],
    hinglishCue:
      'End clearly: "Thank you everyone. Hum teeno — Jeeteshwar, Ronak aur Harsh — aapke questions aur viva queries answer karne ke liye ready hain."',
  },
];

export const DIGITAL_VS_ANALOG_COMPARISON = [
  {
    parameter: 'Core Building Block',
    digital: 'D / JK Flip-Flops in a shift register',
    analog: 'Odd number of Inverter stages (e.g., 3, 5)',
  },
  {
    parameter: 'Clocking Mechanism',
    digital: 'Works synchronously with external clock pulses',
    analog: 'Generates its own continuous oscillation (no external CLK)',
  },
  {
    parameter: 'Output Signal Type',
    digital: 'Produces discrete digital one-hot sequences',
    analog: 'Produces continuous periodic waveforms',
  },
  {
    parameter: 'State Behavior',
    digital: 'Has discrete logic states (1000 → 0100 → …)',
    analog: 'Has continuous-time voltage transitions',
  },
  {
    parameter: 'Primary Domain',
    digital: 'Digital clocks, sequence & control circuits',
    analog: 'Clock/frequency generation & IC oscillator circuits',
  },
];

export const PROS_CONS_SUMMARY = [
  { advantage: 'Simple circuit design', disadvantage: 'Requires more flip-flops' },
  { advantage: 'Easy one-hot output decoding', disadvantage: 'Low hardware efficiency' },
  { advantage: 'High-speed operation', disadvantage: 'Requires initialization (ORI)' },
  { advantage: 'Less additional logic / low complexity', disadvantage: 'Limited counting capacity (N states)' },
  { advantage: 'Ideal for timing & control circuits', disadvantage: 'Higher hardware cost & Lock-Out risk' },
];

export const FOUR_BIT_TRUTH_TABLE = [
  { pulse: 0, ori: 'LOW (Init)', bits: [1, 0, 0, 0], active: 'Q0 = 1', phase: '0°' },
  { pulse: 1, ori: 'HIGH', bits: [0, 1, 0, 0], active: 'Q1 = 1', phase: '90°' },
  { pulse: 2, ori: 'HIGH', bits: [0, 0, 1, 0], active: 'Q2 = 1', phase: '180°' },
  { pulse: 3, ori: 'HIGH', bits: [0, 0, 0, 1], active: 'Q3 = 1', phase: '270°' },
  { pulse: 4, ori: 'HIGH', bits: [1, 0, 0, 0], active: 'Q0 = 1 (Repeats)', phase: '360° / 0°' },
];

export const JOHNSON_TRUTH_TABLE = [
  { pulse: 0, bits: [0, 0, 0, 0] },
  { pulse: 1, bits: [1, 0, 0, 0] },
  { pulse: 2, bits: [1, 1, 0, 0] },
  { pulse: 3, bits: [1, 1, 1, 0] },
  { pulse: 4, bits: [1, 1, 1, 1] },
  { pulse: 5, bits: [0, 1, 1, 1] },
  { pulse: 6, bits: [0, 0, 1, 1] },
  { pulse: 7, bits: [0, 0, 0, 1] },
];

export const COUNTER_COMPARISON = [
  {
    parameter: 'Feedback Connection',
    straight: 'Qₙ₋₁ → D₀ (Direct)',
    johnson: 'Q̄ₙ₋₁ → D₀ (Inverted)',
    binary: 'Toggle / Carry chain',
  },
  {
    parameter: 'Modulus (Valid States)',
    straight: 'N (4 for 4-bit)',
    johnson: '2N (8 for 4-bit)',
    binary: '2^N (16 for 4-bit)',
  },
  {
    parameter: 'Unused States (4-bit)',
    straight: '12 states (2^N − N)',
    johnson: '8 states (2^N − 2N)',
    binary: '0 states',
  },
  {
    parameter: 'Output Frequency',
    straight: 'f_clk / N',
    johnson: 'f_clk / 2N',
    binary: 'f_clk / 2^N (MSB)',
  },
  {
    parameter: 'Output Duty Cycle',
    straight: '1 / N (25% for 4-bit)',
    johnson: '50% (Symmetric)',
    binary: '50% (MSB)',
  },
  {
    parameter: 'Decoding Logic Needed',
    straight: 'None (Self-decoding)',
    johnson: '2-input AND/NOR gates',
    binary: 'Full N-to-2^N decoder',
  },
  {
    parameter: 'Glitch-Free Decoding',
    straight: 'Yes (One-hot output)',
    johnson: 'Yes (1-bit changes/clk)',
    binary: 'No (Multi-bit ripple)',
  },
];

export const VIVA_QUESTIONS: VivaQuestion[] = [
  {
    id: 'v1',
    question: 'Why is a Ring Counter called a self-decoding counter?',
    answer:
      'Because in every valid clock state, exactly one flip-flop output is HIGH (logic 1) while all others are LOW (logic 0). Each individual Q output directly represents a unique count state without requiring any external binary-to-decimal decoder IC.',
    difficulty: 'Core',
  },
  {
    id: 'v2',
    question: 'What is the purpose of the Overriding Input (ORI) in a Ring Counter?',
    answer:
      'On power-up, flip-flops can settle into an all-zero state (0000), where shifting zeros forever produces no output pulse. The Overriding Input asynchronously presets FF0 to 1 and clears FF1–FF3 to 0, loading the initial 1000 seed bit.',
    difficulty: 'Core',
  },
  {
    id: 'v3',
    question: 'How many unused states exist in a 5-bit Straight Ring Counter?',
    answer:
      'A 5-bit register has 2⁵ = 32 total possible states, and a Straight Ring Counter uses only N = 5 valid states. Therefore, there are 32 − 5 = 27 unused states.',
    formula: 'Unused States = 2^N − N = 2⁵ − 5 = 27',
    difficulty: 'Core',
  },
  {
    id: 'v4',
    question: 'If a 4-bit Ring Counter receives a 12 kHz clock, what is the output frequency and duty cycle at Q2?',
    answer:
      'Every flip-flop output divides the clock frequency by N = 4, yielding 3 kHz. Because each stage stays HIGH for 1 out of 4 clock periods, the duty cycle is 25%.',
    formula: 'f_out = 12 kHz / 4 = 3 kHz  |  Duty = 1/4 = 25%',
    difficulty: 'Applied',
  },
  {
    id: 'v5',
    question: 'What is the Lock-Out problem and how do we make a Ring Counter self-correcting?',
    answer:
      'If electrical noise forces a ring counter into an invalid state (like 0000 or 1010), it gets stuck circulating invalid patterns forever — known as Lock-Out. Replacing the direct Q₃ → D₀ wire with a (N−1)-input NOR gate feeding D₀ = NOR(Q0, Q1, Q2) guarantees that whenever the first N−1 stages are 0, a 1 is automatically injected.',
    formula: 'D₀ = (Q₀ + Q₁ + Q₂)′',
    difficulty: 'Design',
  },
  {
    id: 'v6',
    question: 'How does a Johnson Counter differ from a Straight Ring Counter?',
    answer:
      'A Johnson (Twisted Ring) Counter connects the inverted output Q̄ₙ₋₁ instead of Qₙ₋₁ back to D₀. This doubles the number of unique states from N to 2N, produces a symmetric 50% duty cycle, and divides the input clock by 2N.',
    formula: 'Modulus(Johnson) = 2N  vs  Modulus(Straight) = N',
    difficulty: 'Core',
  },
  {
    id: 'v7',
    question: 'Why are Ring Counters preferred over Binary Ripple Counters for high-speed timing sequencing?',
    answer:
      'Ring counters are synchronous (all flip-flops share the same clock edge) and require zero combinational decoder delay. Binary ripple counters suffer from cumulative propagation delay across stages and decoding glitches when multiple bits transition simultaneously.',
    difficulty: 'Design',
  },
  {
    id: 'v8',
    question: 'Name a popular commercial IC based on the ring/Johnson counter principle and its application.',
    answer:
      'The CD4017 CMOS Decade Counter is a 5-stage Johnson counter with built-in decoded 1-of-10 one-hot outputs. It is widely used in frequency division, sequential timers, LED chasers, and analog multiplexer switching.',
    difficulty: 'Applied',
  },
  {
    id: 'v9',
    question: 'What is the difference between a Digital Ring Counter and an Analog Ring Oscillator?',
    answer:
      'A Digital Ring Counter is a clocked sequential circuit built with flip-flops that shifts discrete logic states (one-hot sequence). An Analog Ring Oscillator connects an odd number of inverter stages in a closed loop to generate continuous self-sustaining periodic oscillations without an external clock.',
    formula: 'Ring Oscillator Frequency: f = 1 / (2 · N · t_pd)  (N = odd inverters)',
    difficulty: 'Core',
  },
];

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1',
    question: 'An 8-bit Straight Ring Counter has a clock input of 16 MHz. What is the frequency at output Q5?',
    options: ['2 MHz', '1 MHz', '4 MHz', '8 MHz'],
    correctIndex: 0,
    explanation: 'For an N-bit Straight Ring Counter, every Q output has frequency f_clk / N = 16 MHz / 8 = 2 MHz.',
  },
  {
    id: 'q2',
    question: 'How many flip-flops are required to construct a Mod-6 Straight Ring Counter vs. a Mod-6 Johnson Counter?',
    options: [
      '6 flip-flops (Straight) and 3 flip-flops (Johnson)',
      '3 flip-flops (Straight) and 6 flip-flops (Johnson)',
      '6 flip-flops for both',
      '4 flip-flops (Straight) and 3 flip-flops (Johnson)',
    ],
    correctIndex: 0,
    explanation: 'Straight Ring needs N = 6 flip-flops for Mod-6, whereas Johnson has Mod-2N so it needs only N = 6/2 = 3 flip-flops.',
  },
  {
    id: 'q3',
    question: 'Which logic gate placed on Q0, Q1, and Q2 makes a 4-bit Ring Counter self-correcting?',
    options: ['3-input NOR gate', '3-input AND gate', '3-input XOR gate', '3-input OR gate'],
    correctIndex: 0,
    explanation: 'D0 = NOR(Q0, Q1, Q2) outputs 1 only when Q0=Q1=Q2=0, automatically recovering from both 0000 and multi-bit noise states.',
  },
  {
    id: 'q4',
    question: 'What is the duty cycle of each output pulse in a 5-bit Straight Ring Counter?',
    options: ['20%', '50%', '25%', '10%'],
    correctIndex: 0,
    explanation: 'Duty cycle of a Straight Ring Counter is 1/N = 1/5 = 20%.',
  },
  {
    id: 'q5',
    question: 'Why does a 4-bit Ring Counter connect ORI to PRESET of FF0 and CLEAR of FF1, FF2, FF3?',
    options: [
      'To initialize the register to state 1000 before clocking begins',
      'To invert the clock phase on FF0',
      'To double the counting modulus from 4 to 8',
      'To convert D flip-flops into T flip-flops',
    ],
    correctIndex: 0,
    explanation: 'PRESET sets Q0 = 1 while CLEAR forces Q1 = Q2 = Q3 = 0, loading the starting single-HIGH bit (1000).',
  },
];
