// The opinionated part. Every option carries the temperaments it suits, so a
// seeded pick stays coherent instead of random.

export const TEMPERAMENTS = {
  editorial: { name: "Editorial", gist: "Reads like a well edited magazine. Type does the work, pictures earn their place.", words: ["magazine", "blog", "newsletter", "writer", "journal", "publication", "essay", "news", "story", "book", "author", "podcast", "media"] },
  swiss: { name: "Swiss", gist: "A strict grid, one grotesk, and nothing that cannot explain itself.", words: ["saas", "b2b", "platform", "consult", "architecture", "agency", "software", "startup", "product", "fintech", "analytics"] },
  technical: { name: "Technical", gist: "Looks like it was built by the people who use it. Monospace labels, real data, no stock smiles.", words: ["developer", "api", "cli", "devtool", "open source", "code", "infrastructure", "database", "security", "terminal", "sdk", "plugin", "wordpress", "hosting"] },
  warm: { name: "Warm", gist: "Humanist type, soft edges, colors you could find in a kitchen.", words: ["bakery", "cafe", "coffee", "coach", "wellness", "therapy", "family", "community", "nonprofit", "charity", "school", "local", "food", "restaurant", "yoga", "care", "pet"] },
  luxe: { name: "Luxe", gist: "High contrast serif, a great deal of empty space, and the confidence to say very little.", words: ["fashion", "jewelry", "jewellery", "hotel", "luxury", "wine", "interior", "boutique", "law", "legal", "wealth", "estate", "perfume", "bridal", "private"] },
  brutal: { name: "Brutal", gist: "Heavy type, visible structure, hard edges. Honest to the point of rudeness.", words: ["studio", "music", "festival", "label", "art", "gallery", "collective", "streetwear", "zine", "experimental", "portfolio"] },
  playful: { name: "Playful", gist: "Round, bright and a bit bouncy, without tipping into a children's party.", words: ["kids", "game", "fun", "toy", "party", "learning", "quiz", "social", "creator", "consumer", "app for", "habit", "friends"] },
  industrial: { name: "Industrial", gist: "Condensed type and signage logic. Built to be read from across a warehouse.", words: ["logistics", "construction", "manufacturing", "factory", "engineering", "hardware", "automotive", "energy", "freight", "tools", "machine", "transport", "gym", "fitness"] },
  quiet: { name: "Quiet", gist: "Almost nothing on the page, and every remaining thing placed with care.", words: ["minimal", "calm", "notes", "writing app", "meditation", "research", "docs", "documentation", "personal site", "finance", "bank", "insurance", "health", "clinic", "medical"] },
  retro: { name: "Retro print", gist: "Slab serifs, spot colors and the slight misregistration of something printed in a shed.", words: ["vintage", "retro", "record", "brewery", "barber", "print", "poster", "craft", "diner", "bike", "bookshop", "market", "handmade"] },
  // These borrow their options from two of the above, so they stay coherent without repeating every list.
  botanical: { name: "Botanical", borrows: ["warm", "editorial"], gist: "Pressed flowers and plant labels. Green is allowed, but it has to earn it.", words: ["garden", "florist", "flower", "plant", "farm", "nature", "organic", "tea", "herb", "forest", "seed", "vineyard", "beekeeper", "honey"] },
  nocturne: { name: "Nocturne", borrows: ["luxe", "retro"], gist: "Made for after dark. Low light, one bright thing, and no hurry.", words: ["bar", "cinema", "film", "night", "club", "jazz", "theater", "theatre", "opera", "cocktail", "astronomy", "stargazing", "speakeasy", "concert"] },
  scholarly: { name: "Scholarly", borrows: ["editorial", "swiss"], gist: "Footnotes, figures and good margins. It has read the book.", words: ["university", "library", "archive", "museum", "history", "science", "lab", "academic", "lecture", "institute", "encyclopedia", "philosophy"] },
  carnival: { name: "Carnival", borrows: ["playful", "retro"], gist: "Posters, tickets and far too many colors, held together by a very strict grid.", words: ["wedding", "event", "circus", "holiday", "celebration", "fair", "birthday", "fireworks", "parade", "puppet", "tickets"] },
  civic: { name: "Civic", borrows: ["swiss", "industrial"], gist: "Station signs and public notices. Everybody has to be able to use it, including people in a hurry.", words: ["city", "council", "government", "public", "transit", "train", "bus", "hospital", "municipal", "election", "airport", "ferry", "tram"] },
  future: { name: "Near future", borrows: ["technical", "brutal"], gist: "Next Tuesday, not the year 3000. Instruments and readouts, no glowing brains.", words: ["ai", "robot", "robotics", "space", "satellite", "quantum", "biotech", "climate", "drone", "machine learning", "agent", "simulation"] },
};

/** Does this option suit the temperament, or one it borrows from? */
export const suits = (option, temperament) => [temperament, ...(TEMPERAMENTS[temperament]?.borrows || [])].some((t) => option.t.includes(t));

export const KINDS = {
  landing: { name: "Landing page", words: ["landing", "launch", "waitlist", "marketing", "homepage", "home page", "product page"], sections: ["nav", "hero", "proof", "features", "pricing", "faq", "cta", "footer"] },
  app: { name: "App or dashboard", words: ["dashboard", "admin", "app", "tool", "crm", "analytics", "panel", "saas app", "settings"], sections: ["shell", "table", "form", "empty"] },
  portfolio: { name: "Portfolio", words: ["portfolio", "personal site", "case study", "freelance", "resume", "cv"], sections: ["nav", "hero", "work", "about", "cta", "footer"] },
  shop: { name: "Shop", words: ["shop", "store", "ecommerce", "e-commerce", "product listing", "woocommerce", "checkout"], sections: ["nav", "hero", "grid", "proof", "cta", "footer"] },
  docs: { name: "Docs", words: ["docs", "documentation", "knowledge base", "help center", "manual", "wiki"], sections: ["shell", "article", "footer"] },
  blog: { name: "Blog or publication", words: ["blog", "magazine", "newsletter", "publication", "journal"], sections: ["nav", "hero", "article", "cta", "footer"] },
};

// Fonts are all on Google Fonts and Fontsource. d = display, b = body, m = mono.
export const PAIRINGS = [
  { id: "fraunces-instrument", d: "Fraunces", b: "Instrument Sans", m: "JetBrains Mono", t: ["editorial", "warm"], why: "A soft, slightly wonky serif over a tidy sans. Friendly without being cute." },
  { id: "newsreader-hanken", d: "Newsreader", b: "Hanken Grotesk", m: "IBM Plex Mono", t: ["editorial", "quiet"], why: "Newspaper serif for headlines, a calm grotesk for everything else." },
  { id: "instrument-geist", d: "Instrument Serif", b: "Geist", m: "Geist Mono", t: ["editorial", "luxe", "quiet"], why: "A narrow, elegant serif that looks expensive at large sizes." },
  { id: "gloock-figtree", d: "Gloock", b: "Figtree", m: "Spline Sans Mono", t: ["luxe", "editorial"], why: "High contrast display serif. Use it big or not at all." },
  { id: "cormorant-jost", d: "Cormorant Garamond", b: "Jost", m: "Spline Sans Mono", t: ["luxe"], why: "Hairline serif with a geometric sans. Needs generous sizes and patience." },
  { id: "bodoni-work", d: "Bodoni Moda", b: "Work Sans", m: "IBM Plex Mono", t: ["luxe", "retro"], why: "Fashion masthead contrast, grounded by a plain working sans." },
  { id: "bricolage-public", d: "Bricolage Grotesque", b: "Public Sans", m: "JetBrains Mono", t: ["playful", "warm", "brutal"], why: "A grotesk with odd, likeable details. Sets a tone in two words." },
  { id: "schibsted-source", d: "Schibsted Grotesk", b: "Source Serif 4", m: "IBM Plex Mono", t: ["swiss", "editorial"], why: "Sans headlines with a serif body: the reverse of what everyone expects." },
  { id: "archivo", d: "Archivo", b: "Archivo", m: "Chivo Mono", t: ["swiss", "industrial", "brutal"], why: "One variable family from condensed to wide. Use width as your hierarchy." },
  { id: "familjen-plex", d: "Familjen Grotesk", b: "Familjen Grotesk", m: "IBM Plex Mono", t: ["swiss", "quiet"], why: "A grotesk with just enough character to not be mistaken for a default." },
  { id: "plex", d: "IBM Plex Serif", b: "IBM Plex Sans", m: "IBM Plex Mono", t: ["technical", "swiss"], why: "An engineered superfamily. Serif, sans and mono that clearly share parents." },
  { id: "jetbrains-geist", d: "JetBrains Mono", b: "Geist", m: "JetBrains Mono", t: ["technical"], why: "Monospace headlines say 'made by developers' before anyone reads a word." },
  { id: "martian-hanken", d: "Martian Mono", b: "Hanken Grotesk", m: "Martian Mono", t: ["technical", "brutal"], why: "A wide, loud mono for labels and numbers, with a quiet sans to read." },
  { id: "spacemono-work", d: "Space Mono", b: "Work Sans", m: "Space Mono", t: ["retro", "technical"], why: "Typewriter quirks for headings, kept readable by a plain body." },
  { id: "bigshoulders-barlow", d: "Big Shoulders Display", b: "Barlow", m: "Chivo Mono", t: ["industrial"], why: "Chicago signage type. Set it in capitals, tight, and very large." },
  { id: "barlow", d: "Barlow Condensed", b: "Barlow", m: "Chivo Mono", t: ["industrial", "swiss"], why: "Road sign lineage. Condensed headings buy room for long words." },
  { id: "saira", d: "Saira Condensed", b: "Saira", m: "Martian Mono", t: ["industrial", "technical"], why: "Squared off and mechanical, like a stencil that went to university." },
  { id: "syne-albert", d: "Syne", b: "Albert Sans", m: "Spline Sans Mono", t: ["brutal", "playful"], why: "Syne gets stranger as it gets bolder. Headlines only." },
  { id: "unbounded-onest", d: "Unbounded", b: "Onest", m: "Martian Mono", t: ["playful", "brutal"], why: "Very wide, very round display. Three words per line is plenty." },
  { id: "fredoka-nunito", d: "Fredoka", b: "Nunito Sans", m: "Spline Sans Mono", t: ["playful", "warm"], why: "Rounded and cheerful. Keep the weights heavy so it reads as confident." },
  { id: "dmserif-dmsans", d: "DM Serif Display", b: "DM Sans", m: "DM Mono", t: ["warm", "retro"], why: "A chunky, approachable serif and its matching sans." },
  { id: "young-karla", d: "Young Serif", b: "Karla", m: "Space Mono", t: ["warm", "retro"], why: "Old style warmth with a quirky grotesk. Feels like a good independent shop." },
  { id: "zilla-franklin", d: "Zilla Slab", b: "Libre Franklin", m: "IBM Plex Mono", t: ["retro", "industrial"], why: "Slab serif headings with an American gothic body. Sturdy." },
  { id: "abril-franklin", d: "Abril Fatface", b: "Libre Franklin", m: "Space Mono", t: ["retro"], why: "Poster fat face. One line of it per screen, never a paragraph." },
  { id: "literata-atkinson", d: "Literata", b: "Atkinson Hyperlegible", m: "IBM Plex Mono", t: ["quiet", "warm"], why: "Both were designed for reading comfort. The accessible choice that still looks chosen." },
  { id: "garamond-spline", d: "EB Garamond", b: "EB Garamond", m: "Spline Sans Mono", t: ["quiet", "luxe", "editorial"], why: "One classical serif throughout, with mono labels as the only modern note." },
  { id: "onest", d: "Onest", b: "Onest", m: "Geist Mono", t: ["quiet", "swiss"], why: "A single clean sans. The design has to come from spacing, not from the font." },
  { id: "epilogue", d: "Epilogue", b: "Epilogue", m: "Chivo Mono", t: ["swiss", "brutal"], why: "Tight, slightly condensed and assertive at heavy weights." },
  { id: "chivo", d: "Chivo", b: "Chivo", m: "Chivo Mono", t: ["technical", "industrial", "swiss"], why: "A newspaper grotesk with a mono sibling for data." },
  { id: "anton-hanken", d: "Anton", b: "Hanken Grotesk", m: "Martian Mono", t: ["brutal", "industrial"], why: "Impact's better educated cousin. Capitals, huge, tight." },
];

// Fonts so common in generated UI that using them reads as 'nobody chose this'.
export const DEFAULT_FONTS = ["Inter", "Roboto", "Poppins", "Montserrat", "Open Sans", "Space Grotesk", "Arial", "Helvetica"];

export const LAYOUTS = [
  { id: "ledger", name: "Split ledger", t: ["swiss", "editorial", "technical", "quiet"], rules: ["Twelve column grid. Labels and section titles live in columns 1 to 4, content in 5 to 12.", "Section titles stay small. The left column is a running index, not a billboard.", "Separate sections with a single hairline rule across the full width, never with background color changes."] },
  { id: "column", name: "Single column", t: ["editorial", "quiet", "luxe", "warm"], rules: ["One reading column, 60 to 68 characters wide, left aligned and placed left of center.", "Let pull quotes, images and tables break out to the right by up to 30 percent.", "No cards. Hierarchy comes from type size and vertical space only."] },
  { id: "poster", name: "Poster", t: ["brutal", "luxe", "retro", "industrial", "playful"], rules: ["The headline spans the full viewport width. Size it with viewport units inside a clamp.", "One statement per screen. Supporting text sits in a narrow column at one edge.", "Crop things. Type and images may touch or run off the edge of the viewport."] },
  { id: "index", name: "Index", t: ["swiss", "technical", "brutal", "editorial", "industrial"], rules: ["Present content as a numbered list or table with visible row rules, like a catalog.", "Each row: number, title, one line of description, a right aligned detail. Rows are the navigation.", "Hover and focus invert the whole row. No cards, no icons."] },
  { id: "bento", name: "Uneven bento", t: ["playful", "technical", "warm", "swiss"], rules: ["A grid of cells with deliberately unequal sizes: one cell at least four times the area of the smallest.", "At most half of the cells get a background. The rest are separated by rules or space.", "Every cell holds real content: a number, a chart, a quote, a control. No cell is just an icon and a caption."] },
  { id: "rail", name: "Document with rail", t: ["technical", "quiet", "swiss", "industrial"], rules: ["A sticky left rail, 14 to 16rem wide, holds navigation and stays visible. Content column up to 70 characters.", "Rail text is small and set in the mono or label style. The current item is marked with a bar, not a pill.", "On narrow screens the rail becomes a single 'Contents' disclosure at the top."] },
  { id: "bands", name: "Stacked bands", t: ["industrial", "retro", "playful", "brutal", "warm"], rules: ["Full bleed horizontal bands with hard edges. Alternate between two surface colors and one loud brand band.", "Each band has one job and one alignment. Do not center every band.", "Band height follows content. No band is padded out to fill a viewport."] },
  { id: "offset", name: "Offset grid", t: ["luxe", "editorial", "brutal", "retro"], rules: ["Twelve columns, but nothing starts in column 1 twice in a row. Start blocks at columns 2, 4 or 7.", "Let one element per section overlap its neighbor by a controlled amount (1 to 2 spacing steps).", "Whitespace is asymmetric on purpose: wide on one side, tight on the other."] },
  { id: "console", name: "Console", t: ["technical", "brutal", "retro"], rules: ["Everything aligns to a character grid. Boxes are drawn with 1px borders, no shadows, no radius.", "Section headers look like status lines: a label, a rule, a value on the right.", "Use the mono face for labels, numbers and navigation. Body copy may use the sans for comfort."] },
  { id: "gallery", name: "Gallery wall", t: ["luxe", "warm", "playful", "brutal", "retro"], rules: ["Image led. A masonry or irregular grid with consistent gutters and varied aspect ratios.", "Captions sit under images in small type, left aligned, always present.", "Text sections are narrow and quiet so the images carry the page."] },
  { id: "split", name: "Half and half", t: ["luxe", "warm", "swiss", "editorial", "playful"], rules: ["Two halves, each the full height of the screen. One is a single image or color field, the other holds the words.", "Alternate which side carries the image from section to section, or keep one side fixed while the other scrolls.", "The text half is left aligned and never wider than 34rem. On narrow screens the image goes on top at 60 percent height."] },
  { id: "masthead", name: "Front page", t: ["editorial", "retro", "swiss"], rules: ["The name is set across the full width at the top like a newspaper masthead, with a rule under it carrying the date or an equivalent fact.", "Three columns below: the lead story takes two, short items stack in the third, separated by vertical rules.", "Every item gets a real headline and one paragraph. Nothing says 'read more' without saying about what."] },
  { id: "timeline", name: "Timeline", t: ["warm", "technical", "industrial", "quiet", "retro"], rules: ["One vertical line runs down the page and everything hangs off it in order: steps, hours, dates or versions.", "Each stop has a marker, a time or number, a title and one sentence. Details sit on the other side of the line.", "Only use it when the order means something. If two stops could swap places, they belong in a list."] },
  { id: "ticket", name: "Ticket", t: ["playful", "retro", "brutal", "industrial"], rules: ["The main content sits on one large ticket: a solid color panel with a perforated edge and a stub.", "The stub holds the hard facts: when, where, how much. The big side holds the promise and the button.", "Repeat the perforation for other panels, at smaller sizes. Draw it with a CSS mask, not an image."] },
  { id: "deck", name: "Stacked sheets", t: ["swiss", "playful", "luxe", "technical", "quiet"], rules: ["Sections are full width sheets that stack. Each one sticks to the top and the next slides over it, leaving its title strip visible.", "Every sheet has its own flat background from the tokens and a title strip of the same height.", "Without support for sticky positioning it is simply a list of sections, so it must read well that way too."] },
  { id: "catalog", name: "Catalog", t: ["warm", "luxe", "editorial", "swiss", "retro"], rules: ["A short heading, then rows of items straight away. Each item is a picture, a name, one fact and nothing else.", "Three or four items to a row, all the same width, but pictures may keep their own proportions along a shared baseline.", "Every so often one item takes a double width. Choose it because it matters, not because the pattern said so."] },
  { id: "timetable", name: "Timetable", t: ["industrial", "technical", "brutal", "swiss", "retro"], rules: ["A departures board: a full width dark block with rows of large type and tabular numbers.", "Columns line up exactly: number, name, detail, status. The next thing to happen is always the first row.", "Supporting text stays above the board and short. The board is the page."] },
  { id: "widescreen", name: "Widescreen", t: ["luxe", "playful", "brutal", "editorial", "retro"], rules: ["A wide picture, edge to edge, at roughly 21:9, opens every major section. Text never sits directly on it.", "The headline sits in a solid block that bites into the lower left corner of the picture.", "One line of text and the button run along underneath, like a subtitle."] },
  { id: "letter", name: "Letter", t: ["quiet", "warm", "editorial", "luxe"], rules: ["The page is a letter: one sheet, 38rem wide, on a colored desk. It starts by addressing the reader and ends with a name.", "Everything is said in running text. Links are words in sentences, and the main action is the last line before the signature.", "Prices, dates and lists go in as an enclosure: a second, smaller sheet below."] },
  { id: "floorplan", name: "Floor plan", t: ["brutal", "swiss", "industrial", "playful", "technical"], rules: ["The page is divided into rooms by thick lines in the text color. Rooms share walls, so there are no gaps and no shadows.", "Rooms are different sizes, and one is filled with the brand color. Each has exactly one job.", "The walls continue from section to section, so the whole page reads as one plan."] },
];

export const SHAPES = [
  { id: "square", name: "Square", t: ["brutal", "swiss", "technical", "industrial", "luxe", "editorial"], radius: ["0", "0", "0"], rule: "No rounded corners anywhere, including buttons and inputs." },
  { id: "hair", name: "Barely eased", t: ["swiss", "quiet", "technical", "editorial", "luxe"], radius: ["2px", "3px", "4px"], rule: "Corners eased by 2 to 4px. Enough to feel finished, not enough to notice." },
  { id: "soft", name: "Soft", t: ["warm", "quiet", "playful", "retro"], radius: ["6px", "10px", "16px"], rule: "Moderate radii. Nested elements use a smaller radius than their parent." },
  { id: "round", name: "Round", t: ["playful", "warm"], radius: ["12px", "20px", "28px"], rule: "Generous radii and pill buttons. Keep borders thick so shapes read as solid." },
  { id: "mixed", name: "One round thing", t: ["retro", "brutal", "playful", "industrial", "luxe"], radius: ["0", "0", "999px"], rule: "Everything is square except one element type (buttons or tags) which is fully round." },
];

export const SURFACES = [
  { id: "flat", name: "Flat with rules", t: ["swiss", "editorial", "quiet", "luxe", "technical"], rule: "No shadows. Separation comes from 1px rules and space. Borders use the border token." },
  { id: "ink", name: "Heavy outline", t: ["brutal", "playful", "retro", "industrial"], rule: "2px solid outlines in the text color. Optional hard offset shadow (4px 4px 0) on interactive things only." },
  { id: "paper", name: "Paper", t: ["warm", "retro", "editorial", "luxe"], rule: "Slightly tinted background with a subtle grain (an inline SVG noise filter under 1KB, opacity under 6 percent)." },
  { id: "layer", name: "Quiet layers", t: ["quiet", "warm", "swiss", "playful"], rule: "Two elevation levels only. Shadows are low, wide and tinted with the text color at under 10 percent." },
  { id: "block", name: "Color blocks", t: ["playful", "retro", "industrial", "brutal"], rule: "Large flat fields of brand and accent color with no borders. Text sits directly on color, contrast checked." },
];

export const MOTIONS = [
  { id: "still", name: "Still", t: ["quiet", "luxe", "editorial", "swiss", "technical"], rule: "No decorative motion. State changes use a 120ms opacity or color transition and nothing else." },
  { id: "crisp", name: "Crisp", t: ["swiss", "technical", "industrial", "brutal", "quiet"], rule: "Fast and functional: 120 to 180ms, ease-out, transform and opacity only. Nothing animates on scroll." },
  { id: "gentle", name: "Gentle", t: ["warm", "editorial", "luxe", "retro"], rule: "Content may fade up 8px once on first view, 400ms, staggered by 60ms. Hover states ease over 200ms." },
  { id: "bouncy", name: "Springy", t: ["playful", "brutal", "retro"], rule: "Buttons press down (scale 0.97) and spring back. One hero element may have a looping idle animation under 3 seconds." },
];

export const DENSITIES = [
  { id: "compact", t: ["technical", "industrial", "swiss", "brutal"] },
  { id: "regular", t: ["swiss", "warm", "playful", "retro", "editorial", "technical", "quiet", "brutal", "industrial"] },
  { id: "airy", t: ["luxe", "quiet", "editorial", "warm"] },
];

// What the page sits on. Numbers are odds per temperament; whatever is left over is light.
export const GROUNDS = [
  { id: "light", name: "Light", rule: "The light tokens lead. Offer the dark set through prefers-color-scheme." },
  { id: "dark", name: "Dark first", odds: { nocturne: .85, future: .6, technical: .35, brutal: .2, luxe: .3, industrial: .2, carnival: .1, swiss: .1 }, rule: "The dark tokens are the default for everyone. Offer the light set as a visible choice, and design the dark version first." },
  { id: "color", name: "Full color", odds: { carnival: .5, playful: .45, brutal: .4, industrial: .35, retro: .35, civic: .3, botanical: .3, swiss: .2, warm: .2, luxe: .15, editorial: .12, scholarly: .12, nocturne: .1, future: .15 }, rule: "The page background is the brand token, edge to edge. Text, rules and icons use on-brand, and the main button swaps the two. Put anything longer than three paragraphs on a panel in the bg token." },
];

// The one device that makes a page recognizably itself.
export const SIGNATURES = [
  { id: "marginalia", t: ["editorial", "quiet", "warm", "luxe"], name: "Marginalia", rule: "Short asides sit in the margin beside the text they comment on, in small mono or italic. On narrow screens they indent under the paragraph." },
  { id: "numerals", t: ["swiss", "editorial", "industrial", "luxe", "brutal"], name: "Oversized numerals", rule: "Sections are numbered 01, 02, 03 in the display face at the largest size, partly cropped or tucked behind the heading." },
  { id: "spot", t: ["quiet", "luxe", "swiss", "editorial", "retro"], name: "One spot color", rule: "The brand color is used for exactly one kind of thing (for example, links and the primary button). Everything else is neutral. No exceptions." },
  { id: "labels", t: ["technical", "swiss", "industrial", "quiet"], name: "Mono labels", rule: "Every section, figure and control group gets a small uppercase mono label above it, like part numbers on a drawing." },
  { id: "underline", t: ["editorial", "warm", "retro", "playful", "quiet"], name: "Thick underlines", rule: "Links and key phrases get a thick underline in the accent color, offset 0.15em, that fills to a highlight on hover." },
  { id: "rotated", t: ["brutal", "industrial", "retro", "luxe"], name: "Vertical type", rule: "One label per section runs vertically up the left edge. Purely typographic; keep it out of the tab order if it repeats the heading." },
  { id: "stamp", t: ["retro", "playful", "warm", "industrial"], name: "Stamps", rule: "Key facts (price, date, status) appear as round or rectangular stamps, rotated 3 to 6 degrees, with a visible outline." },
  { id: "ruled", t: ["editorial", "swiss", "quiet", "technical", "luxe"], name: "Ruled baseline", rule: "A visible horizontal rule sits above every heading, full column width, with the label hanging from it." },
  { id: "datatable", t: ["technical", "industrial", "swiss", "brutal"], name: "Everything is a table", rule: "Features, pricing and specs are set as real tables with tabular numerals and row rules rather than cards." },
  { id: "bigquote", t: ["editorial", "luxe", "warm", "brutal"], name: "The one huge sentence", rule: "Each page has exactly one sentence set at display size mid page. It is the thing people will quote." },
  { id: "cursor", t: ["technical", "playful", "retro", "brutal"], name: "Blinking cursor", rule: "Headings end with a block cursor and command style prefixes ($, >, //). The cursor blinks only if motion is allowed." },
  { id: "sticker", t: ["playful", "brutal", "retro", "warm"], name: "Stickers", rule: "Two or three small illustrated or typographic stickers overlap section edges at slight angles. They are decoration, so hide them from assistive tech." },
  { id: "inverse", t: ["brutal", "industrial", "swiss", "luxe"], name: "The inverted section", rule: "Exactly one section flips to the dark palette edge to edge. It holds the most important action on the page." },
  { id: "caption", t: ["luxe", "editorial", "quiet", "warm", "retro"], name: "Captions everywhere", rule: "Every image, chart and code block has a numbered caption (Fig. 1, Fig. 2) in small italic or mono." },
  { id: "edge", t: ["industrial", "brutal", "technical", "playful"], name: "Hazard edge", rule: "A repeating stripe or tick pattern in the brand color marks the top edge of the page and of the primary call to action. CSS gradient only, no image." },
  { id: "halftone", t: ["retro", "playful", "brutal", "warm"], name: "Halftone", rule: "Images are treated as duotone in brand and text colors with a coarse dot or dither. Use CSS blend modes or pre-process the files." },
];

export const VOICES = {
  botanical: "Like a good gardener: practical, patient, and specific about names and seasons.",
  nocturne: "Low voice, short lines. Say when the doors open and leave some of it to the imagination.",
  scholarly: "Careful claims, clear sources, and the occasional dry aside in a footnote.",
  carnival: "Announce things. Big promises are fine if the next line has the date and the price.",
  civic: "Plain language for everybody. Say what to do, where, and by when. Test it on someone in a rush.",
  future: "Describe what it does today, with numbers. Leave the future of humanity out of it.",
  editorial: "Write like a good columnist: full sentences, a point of view, no slogans.",
  swiss: "Plain statements of fact. Say what it does, for whom, and how much it costs.",
  technical: "Precise and unpadded. Show the command, the number, the limit. Jokes only if they are true.",
  warm: "Talk like a person who is glad you came in. Short words, second person, no corporate plural.",
  luxe: "Say less. One short sentence where others would write three. Never an exclamation mark.",
  brutal: "Blunt and specific. Statements, not benefits. It is fine to be a bit rude about the alternatives.",
  playful: "Light and quick, with one joke per screen at most. The joke must be about this product.",
  industrial: "Labels and specifications. Verbs first. Units on every number.",
  quiet: "Calm and exact. No adjectives that a number could replace.",
  retro: "Shopkeeper's confidence: what it is, why it is good, when we are open.",
};

// Section patterns. Each has variants so two sites built from here do not share a skeleton.
export const PATTERNS = {
  nav: { name: "Navigation", note: "Five links at most. The primary action is the only button.", avoid: "A centered logo with a hamburger menu on desktop.", v: [
    ["Plain row", "Wordmark left, text links right, one button. No background until scrolled, then a solid surface with a bottom rule."],
    ["Index nav", "Links are numbered (01 Work, 02 About) in the label style and sit in the same grid columns as the content below."],
    ["Edge nav", "Wordmark top left, primary action top right, remaining links in the footer only. For pages with one job."]] },
  hero: { name: "Hero", note: "State what it is and who it is for in under 12 words. One primary action, at most one secondary. Put proof (a number, a name, a quote) within sight of the button.", avoid: "Centered headline, gradient blob, two buttons, and a floating screenshot with a glow.", v: [
    ["Statement left", "Left aligned headline at the largest size, a two line explanation, the action. The right side shows the real product or stays empty."],
    ["Headline as layout", "The headline fills the width and wraps over three or four lines. Supporting copy and the action sit in a narrow column under the last line."],
    ["Show the thing", "Open with the product itself (an input, a demo, a real screen) and put a one line headline above it. The demo is the pitch."],
    ["Letter", "A short first person note, set like a letter, with the action as the final line. Works when the founder is the credibility."]] },
  proof: { name: "Proof", note: "Specific beats impressive. A named person with a real sentence outperforms a wall of logos.", avoid: "Five gray logos under 'Trusted by teams at'.", v: [
    ["One good quote", "A single long quote at large size with name, role and photo. Nothing else in the section."],
    ["Numbers row", "Three or four real figures with units and a one line source each. Tabular numerals."],
    ["Named list", "A plain text list of customers or users, as a paragraph or table, each linked to their story."]] },
  features: { name: "Features", note: "Order by what the buyer worries about, not by what was hardest to build. Show each feature working.", avoid: "A three column grid of icon, bold title, two gray lines.", v: [
    ["Alternating proof", "Each feature is a claim on one side and the evidence (screenshot, code, number) on the other. Three or four, not nine."],
    ["Spec table", "A real table: feature, what it does, limit or detail. Honest and scannable."],
    ["One big, some small", "One feature gets a whole screen. The rest are a short list underneath."]] },
  pricing: { name: "Pricing", note: "Show the price without a click. Say what happens after the trial and how to cancel. Mark at most one plan.", avoid: "Three identical cards with the middle one scaled up and labeled 'Most popular'.", v: [
    ["Table", "Plans as columns in a real comparison table. Prices at the top, differences only, shared features in one line below."],
    ["One price", "A single price stated in a sentence with what is included. A second line covers teams or volume."],
    ["Slider or calculator", "The visitor sets their usage and sees their own number. Show the working."]] },
  faq: { name: "Questions", note: "Use the questions people actually send to support, in their words. Answer in the first sentence.", avoid: "Accordions that hide answers nobody asked for.", v: [
    ["Open list", "Questions as headings with answers visible. Readable, searchable, and good for search engines."],
    ["Two column", "Question in the left column, answer in the right, separated by rules."]] },
  cta: { name: "Closing action", note: "Repeat the single primary action with the remaining objection answered next to it (price, time, risk).", avoid: "'Ready to get started?' over a gradient.", v: [
    ["Inverted band", "A full width band in the dark palette with one sentence and the button."],
    ["Quiet line", "One sentence and a text link with an arrow, set at heading size. No box."]] },
  footer: { name: "Footer", note: "Legal links, contact, and who is behind this. It is where people look to check you are real.", avoid: "Four columns of links to pages that do not exist.", v: [
    ["Colophon", "A short paragraph about who made this and how, then one row of links."],
    ["Directory", "Every page on the site as a plain list, set small. Useful and honest."]] },
  work: { name: "Work list", note: "Each project needs a result, not just a picture.", avoid: "A grid of thumbnails with titles that only appear on hover.", v: [
    ["Index rows", "A table of projects: year, client, what you did, result. Row hover shows a preview."],
    ["Large and few", "Three projects, full width each, with a two sentence case summary."]] },
  about: { name: "About", note: "A photograph of an actual person and a paragraph that sounds like them.", avoid: "Mission, vision, values in three boxes.", v: [["Portrait and letter", "One photo, one first person paragraph, one way to get in touch."], ["Timeline", "A dated list of what happened, including one thing that did not work."]] },
  grid: { name: "Product grid", note: "Price, name and availability visible without hover. Filters before sort.", avoid: "Hover-only 'quick add' and badges on every product.", v: [["Catalog", "Uniform image ratio, name and price beneath, rules between rows."], ["Featured plus list", "One large featured product, the rest as a compact list."]] },
  article: { name: "Article", note: "60 to 70 characters per line, 1.5 to 1.7 line height, and headings that make sense read alone.", avoid: "Full width paragraphs and a sticky share bar.", v: [["Column with notes", "Reading column with side notes and figures breaking right."], ["Classic", "Centered column, drop cap or large first line, generous paragraph spacing."]] },
  shell: { name: "App shell", note: "Navigation never moves. The page title says where you are. The primary action for the screen is in one consistent place.", avoid: "A sidebar of twelve identical icons and a header with three more.", v: [
    ["Rail and canvas", "Fixed left rail with text labels, content on a plain canvas. No top bar unless it holds search."],
    ["Top tabs", "A single top bar with text tabs for up to six areas. Suits tools with few sections."],
    ["Command first", "A minimal frame with a visible command or search field as the main way around."]] },
  table: { name: "Data table", note: "Numbers right aligned in tabular figures. Row height at least 40px. The most used action is on the row, not in a menu.", avoid: "Every row a card. Status as five different pastel pills.", v: [["Dense ledger", "Compact rows, hairline rules, sticky header, sortable columns marked with a small arrow."], ["Grouped", "Rows grouped under plain subheadings with a count."]] },
  form: { name: "Form", note: "One column. Labels above fields. Errors next to the field, in words, saying how to fix it. Never clear a field on error.", avoid: "Placeholder text as the only label.", v: [["Plain stack", "Fields stacked, grouped by a small label, primary button at the bottom left."], ["One question at a time", "For long forms: one question per step with progress shown as '3 of 7'."]] },
  empty: { name: "Empty and loading states", note: "An empty state says what will appear here and offers the action that fills it. Skeletons match the real layout.", avoid: "A sad illustration and 'Nothing here yet'.", v: [["Instructional", "One sentence on what belongs here and a button to add the first item."], ["Example data", "Show a sample row or card, clearly marked as an example, that can be dismissed."]] },
};

export const SLOP = [
  "No purple to blue or purple to pink gradients, on backgrounds or on text.",
  "No gradient text at all. If a word matters, make it bigger or give it the brand color.",
  "No glass panels (backdrop blur) unless the brief asks for them by name.",
  "No emoji as icons. Use real SVG icons from one set at one stroke width, or no icons.",
  "No three equal cards of icon, title and two lines. Find the actual shape of the content.",
  "No centered everything. Pick a left edge and keep it.",
  "No 'floating' decorative blobs, orbs, sparkles or grid backgrounds behind the hero.",
  "No card inside a card. No shadow plus border plus radius on the same element.",
  "No small label above every heading, no numbers on things that have no order, and no single word of a headline in another color or in italics.",
  "No cream page with a thin serif and a clay accent, unless the brief is about clay.",
  "No copy that could be on any site: elevate, unlock, seamless, supercharge, revolutionize, game changer, next level.",
  "No fake content. No lorem ipsum, invented testimonials, made up logos or placeholder metrics.",
];

export const PERF = [
  "Largest Contentful Paint under 2.5s on a mid range phone over 4G. The hero text must not wait for a font or a script.",
  "Cumulative Layout Shift under 0.1. Every image and embed has width and height or an aspect-ratio.",
  "Interaction to Next Paint under 200ms. No long tasks on load; hydrate only what is interactive.",
  "Ship at most two font families and four font files, as WOFF2, self hosted, with font-display: swap and a metric matched fallback.",
  "Preload the one font used by the hero headline. Subset to the languages you actually serve.",
  "CSS under 50KB and render blocking JavaScript at zero. Scripts are deferred or type=module.",
  "Images in AVIF or WebP with srcset and sizes. Lazy load everything below the first screen; never the hero image.",
  "Animate transform and opacity only. Wrap all motion in prefers-reduced-motion: no-preference.",
];

export const A11Y = [
  "Every text and background pair meets WCAG 2.2 AA (4.5:1, or 3:1 for text 24px and up). The tokens here are already checked; check anything you add.",
  "Visible focus on every interactive element: a 2px outline in the focus token with 2px offset. Never remove outlines without replacing them.",
  "Targets are at least 44 by 44 CSS pixels, or 24 with enough spacing.",
  "One h1 per page. Headings do not skip levels. Landmarks: header, nav, main, footer.",
  "All functionality works with the keyboard alone, in a sensible order.",
  "Form fields use text of 16px or larger, or iOS zooms the page when someone taps one. Never block pasting.",
  "Images have alt text that says what they show; decorative ones have empty alt.",
  "Forms have real labels, and errors are announced and described in text, not color alone.",
  "Honor prefers-reduced-motion and prefers-color-scheme. Text can be zoomed to 200 percent without loss.",
];

export const HUE_WORDS = { red: 25, crimson: 20, coral: 35, terracotta: 45, rust: 45, orange: 55, amber: 75, gold: 85, yellow: 98, lime: 125, green: 150, forest: 155, emerald: 160, mint: 170, teal: 190, cyan: 210, sky: 230, blue: 255, navy: 262, indigo: 278, violet: 295, purple: 305, magenta: 335, pink: 355, rose: 10, coffee: 55, chocolate: 50, ocean: 235, sea: 205, plant: 145, eco: 148, organic: 135, sun: 85, wine: 5, sand: 80, olive: 115 };
// Hues to draw from when nobody asked for one. The 262 to 320 band is left out on purpose.
export const OPEN_HUES = [8, 22, 35, 48, 62, 85, 110, 135, 150, 165, 182, 198, 215, 235, 250, 335, 352];

// Projects for the wall on the front page. src/client/specimen.js has the words for each.
export const PROJECTS = ["A small museum of lighthouses", "A repair shop for old synthesizers", "A night train to the coast", "A bakery that opens at five in the morning", "Server monitoring for tired people", "A community garden with a waiting list", "A jazz bar under a bookshop", "Weather satellites for farmers", "A school for apprentice clockmakers", "Hand printed wedding invitations", "A ferry with four stops", "A magazine about bridges", "A bicycle courier for flowers", "Accounting for people who hate it", "A chess club for beginners"];
