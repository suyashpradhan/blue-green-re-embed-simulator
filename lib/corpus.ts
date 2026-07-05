import { CorpusDoc } from './types';

/** ~30 short documents across clusters for the re-embed demo. */
export const CORPUS: CorpusDoc[] = [
  // ── Frontend / Web Dev ──
  { id: 'fe-01', cluster: 'frontend', text: 'React hooks like useState and useEffect let you manage state and side effects in functional components without writing class-based code.' },
  { id: 'fe-02', cluster: 'frontend', text: 'CSS Grid and Flexbox are complementary layout systems. Grid handles two-dimensional layouts while Flexbox excels at distributing space along a single axis.' },
  { id: 'fe-03', cluster: 'frontend', text: 'TypeScript adds static type checking to JavaScript, catching type errors at compile time rather than at runtime. It compiles down to plain JavaScript.' },
  { id: 'fe-04', cluster: 'frontend', text: 'Server-side rendering pre-renders pages on the server, sending HTML to the browser for faster initial loads and better SEO compared to client-side rendering.' },
  { id: 'fe-05', cluster: 'frontend', text: 'Web accessibility means designing sites that everyone can use, including people with disabilities. Semantic HTML, ARIA labels, and keyboard navigation are key practices.' },
  { id: 'fe-06', cluster: 'frontend', text: 'Next.js is a React framework that provides file-based routing, server-side rendering, and static site generation out of the box.' },
  { id: 'fe-07', cluster: 'frontend', text: 'Tailwind CSS is a utility-first framework that lets you style elements directly in markup with small, composable class names instead of writing custom CSS files.' },

  // ── Cooking / Food ──
  { id: 'ck-01', cluster: 'cooking', text: 'Sourdough bread relies on wild yeast fermentation. The starter needs regular feeding with flour and water to maintain the culture of lactobacilli and yeast.' },
  { id: 'ck-02', cluster: 'cooking', text: 'The Maillard reaction is the chemical process that browns food and creates complex flavors. It occurs when amino acids and reducing sugars are heated above 140°C.' },
  { id: 'ck-03', cluster: 'cooking', text: 'Mise en place is the practice of preparing and organizing all ingredients before cooking begins. Professional kitchens rely on it to maintain speed and consistency.' },
  { id: 'ck-04', cluster: 'cooking', text: 'Emulsification combines two immiscible liquids like oil and vinegar into a stable mixture. Mustard and egg yolk act as natural emulsifiers in salad dressings.' },
  { id: 'ck-05', cluster: 'cooking', text: 'Fermented foods like kimchi, sauerkraut, and miso are made by encouraging beneficial bacteria to break down sugars. They are rich in probiotics and umami flavor.' },
  { id: 'ck-06', cluster: 'cooking', text: 'Braising is a slow-cooking method that uses a small amount of liquid in a covered pot. Tough cuts of meat become tender as connective tissue breaks down over hours.' },
  { id: 'ck-07', cluster: 'cooking', text: 'Tempering chocolate involves carefully melting and cooling it to form stable cocoa butter crystals. Properly tempered chocolate has a glossy finish and a clean snap.' },

  // ── Travel / Geography ──
  { id: 'tr-01', cluster: 'travel', text: 'Kyoto in Japan is famous for its thousands of Shinto shrines, Buddhist temples, and traditional wooden machiya houses. Cherry blossom season in spring draws millions of visitors.' },
  { id: 'tr-02', cluster: 'travel', text: 'The Amalfi Coast in southern Italy features dramatic cliffs dropping into turquoise water. Villages like Positano and Ravello cling to the hillsides above the Mediterranean.' },
  { id: 'tr-03', cluster: 'travel', text: 'Iceland offers geothermal hot springs, glaciers, and the Northern Lights. The Golden Circle route covers the most popular natural attractions within a day trip from Reykjavik.' },
  { id: 'tr-04', cluster: 'travel', text: 'Marrakech is known for its bustling souks, riads with tiled courtyards, and the Jemaa el-Fnaa square where musicians and street food vendors gather each evening.' },
  { id: 'tr-05', cluster: 'travel', text: 'Patagonia spans southern Argentina and Chile with vast steppe, glaciers, and the Torres del Paine peaks. Trekking circuits take multiple days through pristine wilderness.' },
  { id: 'tr-06', cluster: 'travel', text: 'Portugal has become a popular destination for digital nomads, offering affordable living, reliable wifi, and cities like Lisbon and Porto with rich history and culture.' },
  { id: 'tr-07', cluster: 'travel', text: 'New Zealand offers dramatic landscapes from fjords to volcanic plateaus. The Milford Track is one of the world\'s great walks through ancient rainforest and alpine terrain.' },

  // ── ML / Embeddings (anchors) ──
  { id: 'ml-01', cluster: 'ml', text: 'Cosine similarity measures the angle between two vectors, ignoring their magnitude. It is the standard metric for comparing text embeddings in semantic search systems.' },
  { id: 'ml-02', cluster: 'ml', text: 'Matryoshka representation learning trains embeddings so that the first N dimensions are themselves a valid, lower-dimensional embedding. You can truncate and renormalize.' },
  { id: 'ml-03', cluster: 'ml', text: 'Vector databases store high-dimensional embeddings and support approximate nearest-neighbor search. Popular options include Pinecone, Weaviate, and Qdrant.' },
  { id: 'ml-04', cluster: 'ml', text: 'Re-embedding a corpus is necessary when switching embedding models or changing dimensionality. Old and new vectors live in incompatible spaces and cannot be compared.' },
  { id: 'ml-05', cluster: 'ml', text: 'Blue-green deployment is a release strategy that runs two identical environments. Traffic is switched atomically from blue to green, with instant rollback capability.' },

  // ── Science ──
  { id: 'sc-01', cluster: 'science', text: 'Photosynthesis converts carbon dioxide and water into glucose and oxygen using sunlight. Chlorophyll in plant cells absorbs light primarily in the red and blue wavelengths.' },
  { id: 'sc-02', cluster: 'science', text: 'CRISPR-Cas9 is a gene-editing tool that allows precise cuts in DNA at targeted locations. It has revolutionized genetics research and holds promise for treating genetic diseases.' },
  { id: 'sc-03', cluster: 'science', text: 'Black holes form when massive stars collapse under their own gravity. Their gravitational pull is so strong that not even light can escape beyond the event horizon.' },
];

/** Extra docs available for dual-write simulation — injected during Phase 2. */
export const DUAL_WRITE_DOCS: CorpusDoc[] = [
  { id: 'dw-01', cluster: 'frontend', text: 'Vite is a modern build tool that uses native ES modules during development for instant hot module replacement, making it significantly faster than webpack-based setups.' },
  { id: 'dw-02', cluster: 'cooking', text: 'Sous vide cooking involves sealing food in vacuum bags and immersing it in a precisely temperature-controlled water bath. It achieves perfectly even doneness throughout.' },
  { id: 'dw-03', cluster: 'travel', text: 'The Camino de Santiago is a network of ancient pilgrimage routes across Spain converging on the cathedral of Santiago de Compostela in Galicia.' },
];
