export type ScriptureRef = {
  text: string;
  source: string; // e.g., Rig Veda 10.129 (Nasadiya Sukta)
};

export type ScientificRef = {
  title: string;
  author?: string;
  year?: string;
  link?: string;
  note?: string;
};

export type Fact = {
  slug: string;
  title: string;
  summary: string;
  tags: string[];
  scriptureRefs: ScriptureRef[];
  scientificRefs: ScientificRef[];
  body: string; // Long-form narrative with paragraphs separated by \n\n
  videoOutline?: string[];
};

export const facts: Fact[] = [
  {
    slug: "vedas-cosmology-modern-parallels",
    title: "Cosmology in the Vedas and modern parallels",
    summary:
      "Rig Veda hymns poetically explore origin and order. We present acknowledged scientific context and respectful analogies without equating scripture to modern equations.",
    tags: ["cosmology", "Rig Veda", "philosophy"],
    scriptureRefs: [
      {
        text: "Creation Hymn — a contemplative inquiry into existence and non-existence.",
        source: "Rig Veda 10.129 (Nasadiya Sukta)",
      },
      {
        text: "Hymns invoking Ṛta — the principle of cosmic order.",
        source: "Rig Veda (various) — concept of Ṛta",
      },
    ],
    scientificRefs: [
      {
        title: "The Large-Scale Structure of the Universe",
        author: "P.J.E. Peebles",
        year: "1980",
        note: "Modern cosmology overview; provided here for context, not equivalence to scripture.",
      },
      {
        title: "Cosmology and the Origin of the Universe",
        author: "Steven Weinberg",
        year: "1977",
        note: "Discusses scientific models; used to contrast poetic explorations in hymns.",
      },
      {
        title: "Ṛta and Dharma: Concept of Cosmic Order",
        author: "A.L. Basham",
        year: "1954",
        note: "Historical scholarship on Indian philosophical concepts.",
      },
    ],
    body:
      "Our Vedic seers contemplated the deepest questions: what was before the beginning, and who truly knows? The Nasadiya Sukta (RV 10.129) is a masterpiece of sacred humility — it acknowledges mystery while affirming a cosmos governed by order (Ṛta).\n\n" +
      "Modern cosmology, from general relativity to the ΛCDM model, quantifies expansion, structure, and the cosmic microwave background. These are not the same as hymns — one is poetic revelation, the other is measurement and theory — yet both wrestle with origin, structure, and lawfulness.\n\n" +
      "In a devotional voice, we can say: the Vedas inspire awe toward a lawful cosmos, and science measures aspects of that lawfulness. Our aim is not to force identity but to honor resonance.\n\n" +
      "Citations offer context: Peebles and Weinberg summarize the scientific mainstream. Basham and others discuss Ṛta as an early articulation of cosmic order. We keep distinctions clear: inspired parallels, not literal equivalence.",
    videoOutline: [
      "Opening shloka and meaning of Nasadiya Sukta",
      "Explain Ṛta and cosmic order",
      "Bridge to scientific lawfulness (no equivalence claim)",
      "Context citations and concluding reverence",
    ],
  },
  {
    slug: "sushruta-surgery-history",
    title: "Sushruta’s surgical techniques and historical plastic surgery",
    summary:
      "The Sushruta Samhita describes surgical instruments and procedures. Historians acknowledge early reconstructive techniques in ancient India.",
    tags: ["medicine", "surgery", "history"],
    scriptureRefs: [
      { text: "Descriptions of instruments and procedures.", source: "Sushruta Samhita (various chapters)" },
    ],
    scientificRefs: [
      {
        title: "The history of rhinoplasty",
        author: "S. Bhishagratna (translation references) & secondary scholarship",
        link: "https://doi.org/10.1016/S1010-7940(00)00532-4",
        note: "Scholarly overviews often cite ancient Indian techniques",
      },
      {
        title: "Sushruta: Father of Surgery",
        author: "Journal commentary and medical history texts",
        note: "Reflects widespread historical acknowledgment of Sushruta’s contributions",
      },
    ],
    body:
      "Sushruta Samhita, a foundational Ayurvedic text, catalogs surgical tools, wound care, and procedures including nasal reconstruction (often cited as early rhinoplasty).\n\n" +
      "Modern medical historians discuss these descriptions as part of the global history of surgery. While translation and dating debates exist, there is broad acknowledgment that ancient India contributed significantly to surgical knowledge.\n\n" +
      "For video narration: describe the instrument lists, the training of students on gourds and models, and the case-style descriptions of procedures. Emphasize respect for both the text and modern peer review.",
    videoOutline: [
      "Introduce Sushruta and context of Ayurveda",
      "Survey instruments and training methods",
      "Discuss rhinoplasty references and modern acknowledgments",
      "End with citations and humility",
    ],
  },
  {
    slug: "ayurveda-measurable-outcomes",
    title: "Ayurveda and measurable outcomes",
    summary:
      "Selective clinical studies suggest benefits for specific conditions; evidence quality varies. Present results transparently with citations.",
    tags: ["Ayurveda", "clinical", "research"],
    scriptureRefs: [
      { text: "Foundational principles of doshas and chikitsa.", source: "Charaka Samhita; Sushruta Samhita" },
    ],
    scientificRefs: [
      {
        title: "Ashwagandha for stress and anxiety: a systematic review",
        author: "Pratte et al.",
        year: "2014",
        link: "https://pubmed.ncbi.nlm.nih.gov/23439798/",
        note: "Example of evidence on Withania somnifera; discuss limitations",
      },
      {
        title: "Turmeric (curcumin) and inflammation: clinical trials overview",
        author: "Gupta et al.",
        year: "2013",
        link: "https://pubmed.ncbi.nlm.nih.gov/17569207/",
        note: "Summarizes curcumin’s studied effects; bioavailability cautions",
      },
      {
        title: "WHO Traditional Medicine Strategy",
        author: "World Health Organization",
        year: "2014-2023",
        link: "https://www.who.int/teams/health-systems-governance-and-financing/health-systems-governance/traditional-complementary-and-integrative-medicine",
        note: "International context on traditional medicine integration",
      },
    ],
    body:
      "Ayurveda is a holistic medical tradition. Modern research evaluates individual interventions (e.g., Ashwagandha for stress, turmeric for inflammation). Results vary across trials; systematic reviews emphasize study quality, dosage, and heterogeneity.\n\n" +
      "In a proud yet responsible voice, we highlight positive signals while stating limitations. We avoid overstating and encourage viewers to consult healthcare professionals.\n\n" +
      "Citations include peer-reviewed reviews and WHO strategy documents for public-health framing.",
    videoOutline: [
      "Define Ayurveda and evidence-based framing",
      "Two to three case studies (Ashwagandha, turmeric)",
      "Discuss limitations and safety",
      "Encourage scholarly reading and consultation",
    ],
  },
  {
    slug: "pancha-mahabhuta-analogy-elements",
    title: "Pancha Mahabhuta and the elements: philosophical analogies",
    summary:
      "Five great elements as a metaphysical framework; modern science analogies are inspirational, not literal.",
    tags: ["philosophy", "elements", "analogy"],
    scriptureRefs: [
      { text: "Earth, Water, Fire, Air, Space as foundational categories.", source: "Various Upanishads and Samkhya-influenced texts" },
    ],
    scientificRefs: [
      { title: "The Elements: A Visual Exploration", author: "Theodore Gray", year: "2009", note: "Used to contrast philosophical vs. chemical elements" },
      { title: "Samkhya Philosophy", author: "Surendranath Dasgupta", year: "1922", note: "Scholarly account of tattva theory" },
    ],
    body:
      "Pancha Mahabhuta articulates experiential categories of reality. In devotion, we honor this as a profound map for embodiment and environment.\n\n" +
      "Modern chemistry’s periodic table is a different ontology. Parallels (e.g., ‘Agni’ and energy transformations) should be presented as analogies for contemplation, not as identity claims.\n\n" +
      "This clarity protects both science and scripture from misuse while allowing meaningful dialogue.",
    videoOutline: [
      "Define each Mahabhuta with lived examples",
      "Show modern analogies (heat/energy, space-time context) explicitly as analogies",
      "Close with reverent reflection",
    ],
  },
  {
    slug: "bhopal-hawan-anecdote",
    title: "Bhopal gas tragedy: hawan anecdote and context",
    summary:
      "Anecdotal reports suggest a family survived due to performing hawan; evidence is primarily journalistic and testimonial. Present respectfully with context and caution.",
    tags: ["story", "Bhopal", "hawan"],
    scriptureRefs: [
      { text: "Homa/Havan as Vedic ritual of offering and purification.", source: "Shrauta and Grihya traditions; Atharva Veda references" },
    ],
    scientificRefs: [
      {
        title: "Bhopal disaster: causes and aftermath",
        author: "Various reports incl. Govt of India & academic analyses",
        link: "https://www.sciencedirect.com/science/article/abs/pii/0950423086900166",
        note: "Background on the tragedy (not evidence for ritual effects)",
      },
      {
        title: "Investigative journalism on survival stories",
        author: "Multiple newspaper features/interviews",
        note: "Used to present anecdotal claims with source transparency",
      },
    ],
    body:
      "The 1984 Bhopal gas tragedy is one of the worst industrial disasters. Amid this, stories circulate within communities that a family performing hawan experienced protection.\n\n" +
      "From a scientific evidence standpoint, this remains anecdote: plausible mechanisms (ventilation, timing, shelter characteristics) must be investigated. Our devotional stance allows us to honor the family’s faith while we clearly label the claim as testimonial.\n\n" +
      "We provide context links to disaster analyses and journalism so viewers can understand what is known and where interpretation begins.",
    videoOutline: [
      "Brief on Bhopal disaster",
      "Narrate the hawan story with sensitivity",
      "State evidence limits and possible natural factors",
      "Conclude with prayer for victims and families",
    ],
  },
];
