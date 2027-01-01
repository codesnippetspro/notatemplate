// Comparisons with other tools. Facts come from each tool's own pages and repository, read on the date below.
// House rule: we can make fun of ourselves here, never of them. If a fact is wrong, fix it here and every page follows.
import { SITE } from "../config.js";
import { countDesigns } from "../engine/generate.js";
import { AUDIT_CHECKS } from "../engine/audit.js";
import { LAYOUTS, PAIRINGS, SIGNATURES } from "../engine/data.js";

export const CHECKED = "January 1, 2027", CHECKED_ISO = "2027-01-01", FREE = "https://mostlyhuman.ai/services";
const MANY = countDesigns().toLocaleString("en-US"), NS = "Not stated in what we read";

/** The rows every comparison has, with our own answer. Ones we lose are in here on purpose. */
const ROWS = [
  ["price", "Price", "Free. There's no paid version"],
  ["account", "Account or key", "Neither"],
  ["license", "License", "MIT, all of it"],
  ["gets", "What your agent gets", "A written design for your brief: colors, type, layout, page sections and one memorable detail"],
  ["variety", "How much choice", `${MANY} combinations before color, and a new one for every seed`],
  ["setup", "Setup", "Nothing to install. Give your agent the address"],
  ["link", "Works for an agent that can only open links", "Yes, every design has its own web address"],
  ["mcp", "MCP server", "Hosted, open to everyone"],
  ["contrast", "Color contrast", "Calculated for every palette, light and dark, before you get it"],
  ["check", "Checks the code", `${AUDIT_CHECKS} checks on the HTML and CSS you send`],
  ["browser", "Looks at the finished page", "No. It tells your agent which screenshots to take and what to look for"],
  ["existing", "Works on a page you already have", "It checks it and says what's wrong. It won't rewrite it"],
  ["offline", "Works offline", "No, it's a website"],
];

// w: who does better on that row. "us", "them", or nothing when it's a matter of taste.
export const TOOLS = [
  {
    slug: "typeui", name: "TypeUI", by: "Bergside", url: "https://www.typeui.sh", art: "drawer", kind: "A library of ready-made styles",
    sources: [["TypeUI plans", "https://www.typeui.sh/creative"], ["TypeUI on GitHub", "https://github.com/bergside/typeui"], ["Its public design skills", "https://github.com/bergside/awesome-design-skills"], ["TypeUI on AppSumo", "https://appsumo.com/products/typeui-creative/"]],
    answer: `TypeUI is a library: you pick one of its finished styles and your agent follows it. ${SITE.name} works out a new design for your brief each time, and it's free. Choose TypeUI if you want to browse finished styles, animation prompts and brand kits. Choose NaT if you want something nobody picked before you.`,
    rows: {
      price: ["$30 a month or $120 a year for the full collection. Part of it is free", "us"], account: ["Needed for the paid collection", "us"], license: ["The command line tool and 67 public styles are MIT. The full collection is paid", "us"],
      gets: ["A finished style file, plus prompts for screens and animations"], variety: ["94 styles, 449 screen prompts and 281 animation prompts"], setup: ["Connect its MCP server, or run a command line tool", "us"], link: ["Partly, the 67 public styles can be read on GitHub"],
      mcp: ["Hosted. The lifetime plan on AppSumo lists 500 calls a month", "us"], contrast: ["Its style files ask for it, and your agent works it out", "us"], check: ["UI and UX audits are part of the paid plan"], browser: [NS], existing: ["Its paid audits can review one"], offline: ["Yes, once a style file is in your project", "them"],
    },
    extra: [["Animation prompts", "None. Each design has one rule for how things move", "281", "them"], ["Brand kit maker", "No. You can pass your brand color", "Yes, in the paid plan", "them"]],
    diffs: [["Picked or worked out", "TypeUI's styles are written in advance by people, and everyone picks from the same shelf. Ours are worked out on the spot from your brief and a number. A shelf is easier to browse. Ours is harder to bump into on someone else's site."], ["What it costs", "TypeUI's full collection is a subscription. NaT costs nothing, because it's one of the free things we make at mostly human. We have other products that pay for lunch."], ["What's in the box", "TypeUI has far more in it: animations, small interactions, brand kits and a separate analytics product. We have one job and a robot."]],
    them: ["You want to see a finished style before you commit to it", "You need animation prompts or a brand kit", "You don't mind a subscription"], us: ["You want a design that wasn't on a shelf", "You don't want an account, a key or an invoice", "Your agent can only open links"],
    both: "Take a design from NaT for the overall look, then use a TypeUI animation prompt for the one thing that should move. Tell your agent that the NaT file wins when they disagree.",
    learned: "TypeUI is where this started. It showed us that an agent does much better with a written design in front of it, and that MCP is a sensible way to hand one over. We wrote ours from scratch and used none of its files.",
    faq: [["Is there a free alternative to TypeUI?", `Yes, ${SITE.name} is free and open source, with no account. It works differently though: you get a new design for your brief instead of choosing one from a collection.`], ["Does NaT include TypeUI's styles?", "No. None of TypeUI's files or text are in it. Every design is put together by our own code from our own parts."]],
  },
  {
    slug: "impeccable", name: "Impeccable", by: "Paul Bakaus", url: "https://impeccable.style", art: "loupe", kind: "A design reviewer inside your coding tool",
    sources: [["Impeccable on GitHub", "https://github.com/pbakaus/impeccable"], ["Impeccable's documentation", "https://impeccable.style/docs"]],
    answer: `Impeccable improves a page you already have. It gives your coding agent 24 commands to review, fix and polish, and a detector with 63 rules. ${SITE.name} comes earlier: it decides what a new page should look like. Both are free and open source, and they work well together.`,
    rows: {
      price: ["Free"], account: ["Neither"], license: ["Apache 2.0"], gets: ["24 commands, such as critique, polish, bolder and quieter"], variety: ["It steers the page you have, so that depends on you"], setup: ["npx impeccable install, per project", "us"],
      link: ["No, it's installed into a coding tool", "us"], mcp: ["Not part of its documented setup", "us"], contrast: ["Its audit command looks at accessibility"], check: ["63 rules, in your agent, your terminal or your build", "them"], browser: ["Yes, its detector can open a page in your own Chrome or Edge", "them"],
      existing: ["Yes. By its own account that's where it's strongest", "them"], offline: ["Much of it, since it runs on your computer", "them"],
    },
    extra: [["Try variations in the browser", "No", "Yes, pick an element on your running site and flip through versions", "them"], ["Runs in your build pipeline", "No. You could call our API, but nobody has written the nice version", "Yes, for GitHub and GitLab", "them"]],
    diffs: [["Before or after", "NaT is for the blank page. Impeccable is for the page that exists and could be better. That's most of the difference, and the reason you may want both."], ["How deep the checks go", "Impeccable has 63 rules and can look at a rendered page. We have " + AUDIT_CHECKS + " and read the source. If checking is what you're after, use theirs. We're not going to pretend otherwise on a page with a table on it."], ["Where it runs", "Impeccable installs into your project and works with the coding tools it supports. NaT is a web address, so it also works for an agent in a chat window that can't install anything."]],
    them: ["You have a page and want it better", "You want checks in your build", "You like trying versions live in the browser"], us: ["You're starting from nothing", "Your agent can't install things", "You want the colors and type decided before the first line of code"],
    both: "Start with NaT's design file, build the page, then let Impeccable critique and polish it. It reads a DESIGN.md, and ours is one.",
    learned: "That rules which don't need an AI model are worth having, because they give the same answer twice. After reading theirs we added checks of our own for cards inside cards and for text too small to read.",
    faq: [["Should I use Impeccable or Not A Template?", "Use NaT to decide what a new page should look like, and Impeccable to review and improve it afterwards. If you only have an existing page to fix, go straight to Impeccable."], ["Are both free?", "Yes. Impeccable is Apache 2.0 and NaT is MIT. Neither asks for an account."]],
  },
  {
    slug: "taste-skill", name: "Taste Skill", by: "Leonxlnx", url: "https://tasteskill.dev", art: "screens", kind: "A skill that designs, builds and checks a website",
    sources: [["Taste Skill on GitHub", "https://github.com/Leonxlnx/taste-skill"]],
    answer: `Taste Skill takes your agent through the whole job: it picks a layout, writes the copy, builds the site and checks it in a real browser. ${SITE.name} does only the first part, in seconds and without installing anything, and leaves the building to your agent. Both are free and MIT licensed.`,
    rows: {
      price: ["Free"], account: ["Neither"], license: ["MIT"], gets: ["Instructions and scripts for the whole build, from layout to copy"], variety: ["56 directions for websites and 20 for dashboards, matched to your brief"], setup: ["One npx command. The browser checks need Node 22 and Chrome or Edge", "us"],
      link: ["No, it's installed into a coding tool", "us"], mcp: ["Not part of its documented setup", "us"], contrast: [NS], check: ["Yes, as part of its browser check"], browser: ["Yes, at several widths down to 320px", "them"], existing: ["Yes, it audits a page in a browser before changing it", "them"], offline: ["The skill itself runs on your computer", "them"],
    },
    extra: [["Writes the copy", "No. It sets a tone and your agent writes", "Yes, there's a separate writing skill", "them"], ["Dashboards and portfolios", "Six kinds of site, each with its own sections", "Yes, those are two of its main uses"]],
    diffs: [["A decision or a process", "NaT hands over a decision and gets out of the way. Taste Skill stays for the whole build and has an opinion at every step. You get more help, and it takes longer."], ["Seeing the result", "Taste Skill opens the page and looks at it. NaT can't. It tells your agent to take screenshots and what to look for, which works as long as your agent does as it's told."], ["What you need", "Taste Skill needs a coding tool, and a recent Node and a browser for its checks. NaT needs an agent that can open a web page."]],
    them: ["You want one skill for the whole website", "You want the result checked in a browser", "You'd like help with the writing too"], us: ["You want a design in seconds", "You want to compare a dozen directions first", "You can't install anything where you work"],
    both: "Ask NaT for three to twelve directions, pick one, and give it to Taste Skill as the direction to build. You choose, it does the heavy lifting.",
    learned: "To look at more widths than two. Our checklist now asks your agent for pictures at 320, 390, 768 and 1440 pixels instead of just a phone and a desktop.",
    faq: [["Is Not A Template a replacement for Taste Skill?", "Only for the part where the design is chosen. Taste Skill also builds and checks the page. If you want that, keep it and give it a NaT design to work from."], ["Which one is faster?", "NaT answers in one request, because it only decides. Taste Skill does far more, so it takes longer. They aren't really racing."]],
  },
  {
    slug: "ui-ux-pro-max", name: "UI UX Pro Max", by: "nextlevelbuilder", url: "https://uupm.cc", art: "swatches", kind: "A searchable database of styles",
    sources: [["UI UX Pro Max on GitHub", "https://github.com/nextlevelbuilder/ui-ux-pro-max-skill"]],
    answer: `UI UX Pro Max searches a large database by type of product and puts together a design system from what fits. ${SITE.name} builds one from a brief and a seed, so the same bakery can get a thousand different answers. Choose theirs for apps across many platforms, and ours for websites that shouldn't look like the others in their industry.`,
    rows: {
      price: ["The open source version is free. There's also a paid premium version", "us"], account: ["Not for the open source version"], license: ["MIT, for the open source version"], gets: ["A design system matched to your type of product"], variety: ["80 styles, 194 palettes and 74 font pairings"], setup: ["A command line installer and Python 3", "us"],
      link: ["No, it's installed into a coding tool", "us"], mcp: ["Not part of its documented setup", "us"], contrast: ["On its checklist, for your agent to do", "us"], check: ["A checklist for your agent to go through"], browser: [NS], existing: [NS], offline: ["Yes, the database is on your computer", "them"],
    },
    extra: [["Mobile apps", "No, websites only", "Yes, including iOS and Android", "them"], ["Guidance per framework", "No. You get plain CSS variables", "Yes, for 22 of them", "them"]],
    diffs: [["Matched or made", "UI UX Pro Max links kinds of products to palettes and styles that suit them, which is sensible. It also means two dentists may get similar answers. NaT adds a seed, so the second dentist gets something else."], ["Reach", "They cover 22 frameworks and mobile apps. We do websites, and hand over CSS variables that work anywhere CSS does."], ["Getting it", "Theirs installs into your coding tool and searches locally. Ours is a web address. Neither is wrong, but one of them works from a phone."]],
    them: ["You're building a mobile app", "You want advice for a specific framework", "You need it to work offline"], us: ["You want to stand out from your own industry", "You want contrast worked out for you", "You don't want to install Python for a color"],
    both: "Use UI UX Pro Max for its framework and usability guidance, and NaT for the look. Let one of them decide on colors, or you'll have two right answers and a brown website.",
    learned: "That people describe a business, not a style. Nobody asks for 'neo-grotesque with sharp corners'. They say they have a tea shop, so our briefs start there too.",
    faq: [["Is UI UX Pro Max free?", "The open source version is free under the MIT license. Its makers also sell a premium version with brand, logo and image features. NaT has no paid version."], ["Can Not A Template design mobile apps?", "No, it's made for websites. For iOS or Android, UI UX Pro Max is the better choice."]],
  },
  {
    slug: "hallmark", name: "Hallmark", by: "Together AI", url: "https://www.usehallmark.com", art: "stamp", kind: "A build skill with fifty themes",
    sources: [["Hallmark on GitHub", "https://github.com/Nutlope/hallmark"], ["Hallmark's themes", "https://www.usehallmark.com"]],
    answer: `Hallmark deals your agent three of its fifty themes, builds the page and checks it in a browser at eight widths. ${SITE.name} has no themes: it combines layout, type, color and detail into a new design each time. Both are free, open source and allergic to pages that look generated.`,
    rows: {
      price: ["Free"], account: ["Neither"], license: ["MIT"], gets: ["A theme to build in, real photos and a finished page"], variety: ["50 themes, or a custom design from your prompt"], setup: ["One npx command and Node 18. Browser checks also need Chrome", "us"],
      link: ["No, it's installed into a coding tool", "us"], mcp: ["Not part of its documented setup", "us"], contrast: ["A page that fails contrast doesn't ship"], check: ["Yes, its linter has a floor that no page may fall through", "them"], browser: ["Yes, at eight widths, then a second agent reviews it", "them"], existing: ["Yes, redesign and audit commands", "them"], offline: ["The skill itself runs on your computer", "them"],
    },
    extra: [["Photographs", "None. It tells your agent what kind of image belongs where", "755 openly licensed photos, credited on the page", "them"]],
    diffs: [["Themes or parts", "Hallmark's fifty themes are finished materials with a picture of each, so you know what you're getting. NaT mixes parts that suit each other. You find out by tearing off a sheet, which is either a feature or a gamble."], ["Who builds the page", "Hallmark takes your agent from photos to finished HTML and then inspects it. NaT stops at the plan."], ["Where you can use it", "Hallmark installs into a handful of coding tools. NaT works with anything that can open a link or use MCP."]],
    them: ["You want the page built and inspected", "You need photographs", "You'd like to see the theme first"], us: ["You want a design you haven't seen on a theme page", "You want the tokens before the code", "You use a tool Hallmark doesn't support"],
    both: "Ask for a custom page in Hallmark and give it NaT's design file as the direction. Its checks still apply, so you get our mix and their inspection.",
    learned: "To build the first screen alone and look at it before doing the rest. That's now step one in our checklist. We also added checks for a small label above every heading and for one odd word in a headline.",
    faq: [["Does Not A Template have themes?", `No. It has ${LAYOUTS.length} layouts, ${PAIRINGS.length} type pairings and ${SIGNATURES.length} signature details that are combined for each brief. Hallmark is the one with themes, fifty of them.`], ["Which one finds more problems?", "Hallmark, because it opens the page in a browser. NaT reads the source code only, and says so in every report."]],
  },
  {
    slug: "emil-kowalski-skills", name: "Emil Kowalski's skills", by: "Emil Kowalski", url: "https://aiforui.dev/skills", art: "curve", kind: "Skills for motion and fine detail",
    sources: [["The skills on GitHub", "https://github.com/emilkowalski/skills"], ["An overview of each skill", "https://aiforui.dev/skills"]],
    answer: `Emil Kowalski's skills teach your agent how an interface should move and feel: timing, easing, gestures and the small details. ${SITE.name} decides how a website looks: colors, type, layout and sections. They barely overlap, both are free, and a good website could use the two together.`,
    rows: {
      price: ["Free"], account: ["Neither"], license: ["MIT"], gets: ["Expert rules for animation, gestures and components"], variety: ["It improves what you build, so that depends on you"], setup: ["One npx command, or a Claude Code plugin", "us"],
      link: ["No, it's installed into a coding tool", "us"], mcp: ["Not part of its documented setup", "us"], contrast: ["Not its subject", "us"], check: ["Yes, for animations. A review ends in Block or Approve", "them"], browser: [NS], existing: ["Yes, it reviews and repairs the motion you have", "them"], offline: ["Yes, they're text files on your computer", "them"],
    },
    extra: [["Motion", "One short rule per design, with durations", "The main subject, in depth", "them"], ["Colors, fonts and layout", "The main subject", "Mostly left to you", "us"]],
    diffs: [["Look or feel", "NaT picks the clothes. These skills teach it to walk. Ours will tell your agent that hover states ease over 200 milliseconds, and theirs will explain why that should have been ease-out."], ["Where it comes from", "These are one designer's working habits from Vercel and Linear, written down. Ours are rules and arithmetic. You can tell which of us has been to more meetings."], ["Scope", "They also cover React Native, gestures and choosing a component library. We only do websites, and only what they look like."]],
    them: ["Your page is fine but feels stiff", "You're building sheets, drags or gestures", "You work in React Native"], us: ["You don't have a look yet", "You want colors and type that are already checked", "You need a whole page planned, section by section"],
    both: "This is the easiest pair on the list. Use NaT for the design, then run the animation review when the page is built.",
    learned: "To be exact about motion. 'Make it smooth' means nothing to an agent. Our motion rules give a duration and say when not to move at all, and theirs are still better.",
    faq: [["Do these skills choose colors and fonts?", "Not mainly. They're about motion, components and detail. Use NaT for colors, fonts and layout."], ["Can I use them together?", "Yes, and it's a good idea. They cover different parts of the work and don't contradict each other."]],
  },
  {
    slug: "frontend-design", name: "Anthropic's frontend-design", by: "Anthropic", url: "https://github.com/anthropics/skills/tree/main/skills/frontend-design", art: "brief", kind: "One page of very good advice",
    sources: [["The skill on GitHub", "https://github.com/anthropics/skills/tree/main/skills/frontend-design"]],
    answer: `Anthropic's frontend-design skill is a single file of advice that asks your agent to make deliberate choices. ${SITE.name} makes the choices and hands them over as checked colors, type sizes and layout rules. The skill relies on your agent's judgment, and NaT gives it something to follow.`,
    rows: {
      price: ["Free"], account: ["Neither, if your tool supports skills"], license: ["Apache 2.0"], gets: ["Advice on how to think about a design"], variety: ["Whatever your agent comes up with"], setup: ["Add one file to your coding tool", "us"],
      link: ["Yes, it's one text file"], mcp: ["No, it's a text file", "us"], contrast: ["Left to your agent", "us"], check: ["No, but it asks the agent to critique its own work", "us"], browser: ["Left to your agent"], existing: ["Yes, as advice"], offline: ["Yes", "them"],
    },
    extra: [["Same answer twice", "Yes, the same brief and seed always match", "No, and it doesn't claim to", "us"], ["Explains its reasoning", "Briefly", "Very well. It's worth reading even if you're not an agent", "them"]],
    diffs: [["Advice or answers", "The skill says to choose a typeface deliberately. NaT says Literata for headlines and Atkinson Hyperlegible for text, at these eight sizes. One makes your agent think. The other saves it the trouble."], ["Checked or hoped for", "NaT calculates the contrast of every color pair before you see it. With advice, somebody still has to check."], ["Repeatable", "Ask NaT twice with the same seed and you get the same design, so a second page can match the first."]],
    them: ["Your agent is good and you trust its taste", "You want the smallest possible setup", "You want to keep every decision open"], us: ["You want to choose between directions", "You want the numbers, not the philosophy", "More than one agent has to end up with the same look"],
    both: "They don't get in each other's way. Keep the skill switched on and give your agent a NaT design. It then has a direction, and the sense to carry it out properly.",
    learned: "It names the habits that give a generated page away. We turned some of them into checks: a cream background with a clay accent, and numbers on things that have no order.",
    faq: [["Isn't the built-in skill enough?", "It may be. It's good advice, and a capable agent does a lot with it. NaT helps when you want to compare directions, reuse one exactly, or have the contrast worked out."], ["Does NaT only work with Claude?", "No. It works with any agent that can open a link, call an HTTP API or use MCP."]],
  },
  {
    slug: "google-stitch", name: "Google Stitch", by: "Google Labs", url: "https://stitch.withgoogle.com", art: "needle", kind: "An AI canvas that draws screens",
    sources: [["Google Stitch", "https://stitch.withgoogle.com"], ["The DESIGN.md format", "https://github.com/google-labs-code/design.md"], ["Stitch skills", "https://github.com/google-labs-code/stitch-skills"]],
    answer: `Google Stitch draws screens for you on a canvas, from text, sketches or your voice. ${SITE.name} doesn't draw your screens. It gives the agent you already use a design to build from. Stitch is free within a daily credit limit and needs a Google account. NaT needs neither.`,
    rows: {
      price: ["Free, with a daily credit limit", "us"], account: ["A Google account, and a key or sign-in for MCP", "us"], license: ["A hosted product. Its DESIGN.md format is open, under Apache 2.0", "us"], gets: ["Finished screens, as pictures and HTML", "them"], variety: ["As many as your daily credits allow"], setup: ["Nothing to install, but you sign in"],
      link: ["No, it needs a sign-in or a key", "us"], mcp: ["Hosted, with an API key or Google sign-in", "us"], contrast: ["Its DESIGN.md checker calculates it"], check: ["Its DESIGN.md checker does, for the design file"], browser: ["You see every screen as it's drawn", "them"], existing: ["Yes, it can start from a website, an image or code", "them"], offline: ["No, it's a website"],
    },
    extra: [["Start from a sketch or photo", "No, text only", "Yes, and from your voice", "them"], ["App screens", "No, websites only", "Yes, mobile and web", "them"]],
    diffs: [["Pictures or a plan", "Stitch shows you the screen. NaT gives your agent the plan and a small sketch of what it has in mind. If you think in pictures, Stitch is the more satisfying of the two."], ["Credits", "Every drawing in Stitch uses some of the day's credits. NaT has no credits, because there's no AI model behind it. It's arithmetic in a nice font."], ["Who does the work", "With Stitch, Google's model designs and your agent takes over. With NaT, your own agent does all of it, in the tool you already pay for."]],
    them: ["You want to see screens before any code", "You have a sketch on a napkin", "You're designing a mobile app"], us: ["You want to stay in your own tool", "You don't want to sign in or count credits", "You want several clearly different directions"],
    both: "NaT's design files follow Google's open DESIGN.md format. Import one into Stitch and draw screens in that style.",
    learned: "The format. Google published DESIGN.md as an open standard, so every NaT design now starts with a block of tokens that other tools can read. We run Google's own checker on it, and it found two mistakes on the first try. Ours, not theirs.",
    faq: [["Does Not A Template work with Google Stitch?", "Yes. Each design is a DESIGN.md file in Google's open format, with colors, type, corners and spacing at the top."], ["Does NaT use an AI model?", "No. It combines parts by rules, from your brief and a seed. That's why it's free, fast, and gives the same answer twice."]],
  },
  {
    slug: "superdesign", name: "Superdesign", by: "Superdesign", url: "https://superdesign.dev", art: "canvas", kind: "A design agent with a canvas",
    sources: [["Superdesign", "https://superdesign.dev"], ["Superdesign's skill on GitHub", "https://github.com/superdesigndev/superdesign-skill"], ["Its own price comparison", "https://superdesign.dev/blog/v0-vs-superdesign"]],
    answer: `Superdesign is a design agent: it reads your project, draws versions on a canvas and lets you branch them. ${SITE.name} is a free source of design direction for the agent you already have. Superdesign does much more, needs an account and has a paid plan. NaT does one thing and doesn't know who you are.`,
    rows: {
      price: ["A free tier, then $20 a month according to its site in June 2026", "us"], account: ["Needed, you log in first", "us"], license: ["The skill is MIT. The product behind it is hosted", "us"], gets: ["Drawn screens, slides and graphics you can branch", "them"], variety: ["As many versions as your plan allows"], setup: ["A skill, a command line tool and a login", "us"],
      link: ["No, it needs a login", "us"], mcp: ["Not part of its documented setup", "us"], contrast: [NS], check: [NS], browser: ["You see every version on the canvas", "them"], existing: ["Yes, it reads your code and designs into it", "them"], offline: ["No, it's a hosted product"],
    },
    extra: [["Slides and graphics", "No", "Yes", "them"], ["Remembers your project", "No, we don't keep your briefs", "Yes, between sessions", "them"]],
    diffs: [["An agent or an address", "Superdesign is another agent to work with, with its own canvas and memory. NaT is something your current agent reads. Less impressive, and a good deal less to manage."], ["Your existing design", "Superdesign learns your project and designs to match it. NaT starts fresh. If you have a product that should stay itself, theirs is the better fit."], ["Money and data", "Superdesign has accounts and plans. NaT has neither, and doesn't keep your brief. We'd forget your name, except we never asked."]],
    them: ["You want to see and branch versions", "You're adding to an existing product", "You also need slides or graphics"], us: ["You're starting a new website", "You don't want another account", "You want the design as text your agent can follow"],
    both: "Get a few directions from NaT for nothing, then put the one you like into Superdesign to draw and branch it.",
    learned: "That people choose better when they can see options side by side. Our front page is a wall of sheets and agents can ask for twelve directions at once, on the same principle.",
    faq: [["Is there a free alternative to Superdesign?", "For design direction, yes, NaT is free. It doesn't draw screens on a canvas, so for that part Superdesign's own free tier is worth trying."], ["Does NaT store what I type?", "We don't save your brief. If your agent puts it in a link, it can show up in browser history and technical logs, like any web address. The details are on our privacy page."]],
  },
  {
    slug: "refero", name: "Refero", by: "Refero", url: "https://refero.design", art: "stack", kind: "A library of real screens",
    sources: [["Refero's prices", "https://refero.design/pricing"], ["Refero Styles", "https://styles.refero.design"]],
    answer: `Refero shows you and your agent how real products did it, with more than 145,000 screens. ${SITE.name} gives you something that doesn't exist yet. Refero's MCP server comes with its paid plans, from $10 a month billed yearly. NaT's is free and open. One is for research, the other for a fresh start.`,
    rows: {
      price: ["Free for about 3% of the library. Pro is $10 a month, billed yearly", "us"], account: ["Needed for anything beyond the free part", "us"], license: ["A hosted library", "us"], gets: ["Real screens, user flows and style files to learn from", "them"], variety: ["More than 145,000 screens"], setup: ["Sign up, then connect its MCP server or plugin", "us"],
      link: ["Partly, some styles can be read for free"], mcp: ["Hosted, with a paid plan", "us"], contrast: ["Not its subject", "us"], check: ["Not its subject", "us"], browser: ["Not its subject"], existing: ["Useful as reference for one"], offline: ["No, it's a website"],
    },
    extra: [["Real examples", "None. Everything is made up on the spot", "The whole point of it", "them"], ["User flows", "No", "Yes", "them"]],
    diffs: [["Found or invented", "Refero's screens exist, which is a strong argument in their favor. They've met real customers. NaT's designs haven't met anyone yet."], ["Looking like someone", "Learning from a known product tends to end up looking a bit like it. Sometimes that's what you want. NaT starts from your brief, so there's nobody to resemble."], ["What the agent can reach", "Refero's MCP server is for paying members. Ours answers anyone who knocks."]],
    them: ["You want to see how others solved a screen", "You're designing a checkout, settings or onboarding flow", "Your client asks for proof that it works"], us: ["You don't want to look like a known product", "You want colors and type ready to paste", "You don't want to pay to try"],
    both: "Use Refero for how a flow should work and NaT for how it should look. Flows are worth copying. Faces less so.",
    learned: "That real examples settle arguments. We don't have any yet. A gallery of real sites built from NaT designs would help, and for that we first need more real sites built from NaT designs.",
    faq: [["Is there a free alternative to Refero's MCP?", "Not for its library of real screens, as far as we know. For a design your agent can follow straight away, NaT's MCP server is free and needs no key."], ["Does NaT copy existing websites?", "No. It puts designs together from its own parts and has no library of other people's sites."]],
  },
  {
    slug: "awesome-design-md", name: "Awesome DESIGN.md", by: "VoltAgent", url: "https://github.com/VoltAgent/awesome-design-md", art: "labels", kind: "Design files taken from famous websites",
    sources: [["The collection on GitHub", "https://github.com/VoltAgent/awesome-design-md"], ["getdesign.md", "https://getdesign.md"]],
    answer: `Awesome DESIGN.md is a collection of 134 design files written from well-known websites, so your agent can build something in the same style. ${SITE.name} writes a new design for your brief. Choose theirs if you want to look like a brand you admire, and ours if you'd rather not.`,
    rows: {
      price: ["The collection on GitHub is free"], account: ["Neither, for the files on GitHub"], license: ["MIT. It claims no rights to the brands themselves"], gets: ["A design file describing an existing website"], variety: ["134 files", "us"], setup: ["Copy one file into your project"],
      link: ["Yes, they're files on the web"], mcp: ["Not part of the collection", "us"], contrast: ["Follows the original site"], check: ["No", "us"], browser: ["No"], existing: ["No", "us"], offline: ["Yes, once you've copied the file", "them"],
    },
    extra: [["You know what it'll look like", "Not until you tear off the sheet", "Yes, you can visit the original", "them"], ["Made for your brief", "Yes", "No, it's made from someone else's site", "us"]],
    diffs: [["Somebody else's or yours", "Their files describe the look of brands people already know. That's a fine way to learn or to build a demo. For your own company, sooner or later somebody will mention the resemblance."], ["Fixed or fresh", "Each of their files is one look. NaT gives you another every time you change the number."], ["Just a file", "Both of us end up handing your agent a markdown file. Theirs proved that it's enough, and we find that very reassuring."]],
    them: ["You want a familiar look for a demo", "You're studying how a brand does it", "You want a file and nothing else"], us: ["It's for your own brand", "You want more than one option", "You want to check the result afterwards"],
    both: "Read one of theirs next to one of ours. It's the quickest way to see what a good design file contains. Then build with the one that's about you.",
    learned: "That a plain markdown file is enough. No plugin, no export, no special viewer. Every NaT design is one file you can read, save and argue with.",
    faq: [["Can I legally use a famous brand's style?", "We're not lawyers, so ask one. The collection itself says it doesn't claim ownership of any site's visual identity. A design made for your own brief avoids the question."], ["Are NaT's files the same format?", "Yes. Both are DESIGN.md files. Ours start with tokens in Google's open format, followed by the rules in plain English."]],
  },
  {
    slug: "web-interface-guidelines", name: "Vercel's Web Interface Guidelines", by: "Vercel", url: "https://github.com/vercel-labs/web-interface-guidelines", art: "list", kind: "A thorough list of interface rules",
    sources: [["The guidelines on GitHub", "https://github.com/vercel-labs/web-interface-guidelines"]],
    answer: `Vercel's Web Interface Guidelines are about 130 rules for how an interface should behave, plus a command that reviews your code against them. ${SITE.name} decides how a website looks. The guidelines don't pick colors or layouts, and we don't explain focus traps. Use both, they're free.`,
    rows: {
      price: ["Free"], account: ["Neither"], license: ["MIT"], gets: ["Rules for interaction, forms, motion, layout and copy"], variety: ["One set of rules for everyone"], setup: ["A script, or paste the file", "us"],
      link: ["Yes, it's a text file"], mcp: ["No", "us"], contrast: ["Has rules for it. You do the sums"], check: ["Yes, your agent reviews the code against the rules", "them"], browser: ["No"], existing: ["Yes, that's what the review is for", "them"], offline: ["Yes, once you have the file", "them"],
    },
    extra: [["Keyboard, focus and forms", "The basics, as a checklist", "In depth", "them"], ["Picks a look", "Yes", "No, and it doesn't try to", "us"]],
    diffs: [["Behavior or looks", "The guidelines make sure the button works for everyone. NaT decides what color it is. Visitors tend to notice ours first and miss theirs more."], ["Rules or decisions", "Theirs are the same for every project, as they should be. Ours are different for every project, which is the idea."], ["Judged by", "Their review is done by your agent, which can weigh up context. Our checks are fixed rules, which can't be talked out of it."]],
    them: ["You have an interface to review", "You're building forms, menus or dialogs", "You want one standard for a whole team"], us: ["You need a look first", "You want tokens you can paste", "You want to compare directions"],
    both: "Build with a NaT design and review with the guidelines. If you only remember one sentence from this page, that's a decent one.",
    learned: "Two rules we'd missed: text in form fields should be at least 16 pixels, or iPhones zoom in on you, and never block pasting. Both are in every NaT design now.",
    faq: [["Do the guidelines tell my agent what style to use?", "No. They cover how things behave and a few general design rules. For a specific look, give your agent a NaT design as well."], ["Is NaT's own site checked against them?", "Partly. We follow the two rules mentioned on this page, and run our own checks and automated accessibility tests. We haven't done the full review. If you find something, tell us."]],
  },
];

const byslug = Object.fromEntries(TOOLS.map((t) => [t.slug, t]));
export const tool = (slug) => byslug[slug];
/** Every row of one comparison: [what, NaT, them, who does better]. */
export const rows = (t) => [...ROWS.map(([k, label, ours]) => [label, ours, t.rows[k][0], t.rows[k][1] || ""]), ...t.extra.map(([a, b, c, w]) => [a, b, c, w || ""])];
export const US = Object.fromEntries(ROWS.map(([k, , v]) => [k, v]));
export const SUMMARY = [["price", "Price"], ["account", "Account"], ["gets", "What your agent gets"], ["link", "Needs no install"], ["browser", "Looks at the page"]];

/** Questions on the index page. Each answer gives points to tools. Honest ones: we don't always win. */
export const PICKER = [
  { id: "have", q: "What do you have?", a: [["Nothing yet", { nat: 5, hallmark: 3, "taste-skill": 3, typeui: 2, "google-stitch": 2, "ui-ux-pro-max": 2, "frontend-design": 2, superdesign: 1 }], ["A page that could be better", { impeccable: 6, hallmark: 3, "taste-skill": 3, "web-interface-guidelines": 3, superdesign: 3 }], ["A page that looks fine but feels stiff", { "emil-kowalski-skills": 8, impeccable: 2 }]] },
  { id: "want", q: "What would help most?", a: [["A direction for my agent", { nat: 5, "frontend-design": 2, "ui-ux-pro-max": 2, typeui: 2 }], ["Pictures of screens", { "google-stitch": 9, superdesign: 8 }], ["Real examples", { refero: 11, "awesome-design-md": 9 }], ["Somebody to check it", { impeccable: 5, hallmark: 3, "web-interface-guidelines": 4, nat: 1 }]] },
  { id: "setup", q: "How much setup is fine?", a: [["None at all", { nat: 5, "google-stitch": 2, refero: 1, "awesome-design-md": 2, "web-interface-guidelines": 1 }], ["I can install things", { impeccable: 2, hallmark: 2, "taste-skill": 2, "emil-kowalski-skills": 2, "ui-ux-pro-max": 2 }], ["I'll pay if it's good", { typeui: 4, refero: 3, superdesign: 3 }]] },
];

// ---------- markdown, for agents and anyone who prefers it ----------
const cell = (s) => s.replace(/\|/g, "/"), won = { us: "NaT", them: null, "": "Depends" };
export const compareMd = (t) => `# ${SITE.name} vs ${t.name}

${t.answer}

Facts checked on ${CHECKED}. NaT is short for ${SITE.name}.

## ${SITE.name} and ${t.name} side by side

| | ${SITE.name} | ${t.name} | Better here |
| --- | --- | --- | --- |
${rows(t).map(([a, b, c, w]) => `| ${cell(a)} | ${cell(b)} | ${cell(c)} | ${w === "them" ? t.name : won[w]} |`).join("\n")}

## The differences that matter

${t.diffs.map(([h, p]) => `### ${h}\n\n${p}`).join("\n\n")}

## Ours is completely free

${SITE.name} is free and open source because it's one of the [free services we make](${FREE}) at mostly human. There's no paid version, no trial and no account.

## Which one to choose

Choose ${t.name} if:

${t.them.map((x) => `- ${x}`).join("\n")}

Choose ${SITE.name} if:

${t.us.map((x) => `- ${x}`).join("\n")}

## Using both

${t.both}

## What we learned from it

${t.learned}

## Questions

${t.faq.map(([q, a]) => `### ${q}\n\n${a}`).join("\n\n")}

## Where this comes from

${t.sources.map(([n, u]) => `- [${n}](${u})`).join("\n")}
- [${SITE.name} on GitHub](${SITE.repo})

We have no connection with ${t.by}. Names belong to their owners. Something out of date? [Tell us](/contact) and we'll fix it. All comparisons are at [/compare](/compare).
`;
export const INDEX = {
  title: "Design tools for AI agents, compared", h1: "Design tools for AI agents, compared",
  description: `${SITE.name} next to ${TOOLS.length} other design tools for AI agents, including TypeUI, Impeccable and Google Stitch. Prices, setup, what each does better, and when to use them instead of ours.`,
  answer: `There are ${TOOLS.length} tools here besides our own, and we learned something from every one. Most fall into four groups: libraries of styles, skills that build and check, canvases that draw screens, and written rules. ${SITE.name} is a fifth thing: it works out a new design for your brief, free, with nothing to install.`,
};
export const indexMd = `# ${INDEX.h1}

${INDEX.answer}

Facts checked on ${CHECKED}, on each tool's own pages.

## At a glance

| Tool | What it is | Price | Account | Compared with ours |
| --- | --- | --- | --- | --- |
| ${SITE.name} | A new design for every brief | ${US.price} | ${US.account} | This is us |
${TOOLS.map((t) => `| [${t.name}](${t.url}) | ${t.kind} | ${cell(t.rows.price[0])} | ${cell(t.rows.account[0])} | [Compare](/compare/${t.slug}) |`).join("\n")}

## What we learned, and from whom

${TOOLS.map((t) => `- **[${t.name}](/compare/${t.slug}):** ${t.learned}`).join("\n")}

## How we compared them

We read each tool's own website, documentation or source code on ${CHECKED}. We didn't rank the results or run a taste test, because we'd be the ones tasting. Where we couldn't find something, the table says so. When another tool does something better, the table says that too.

${SITE.name} is free because it's one of the [free services we make](${FREE}) at mostly human. Nobody paid to be on this page. Found a mistake? [Tell us](/contact).
`;
export const COMPARE = [{ path: "/compare", title: INDEX.title, nav: "Compare", description: INDEX.description, compare: "index", md: indexMd }, ...TOOLS.map((t) => ({ path: `/compare/${t.slug}`, title: `${SITE.name} vs ${t.name}: what's different?`, description: `${SITE.name} and ${t.name}, side by side: price, setup, features, what each does better, and when to pick which. Facts checked ${CHECKED}.`, compare: t.slug, md: compareMd(t) }))];
