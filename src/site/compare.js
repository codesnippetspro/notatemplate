// Comparisons with other tools. Facts come from each tool's own pages and repository, read on the date below.
// House rule: we can make fun of ourselves here, never of them. If a fact is wrong, fix it here and every page follows.
import { SITE } from "../config.js";
import { countDesigns } from "../engine/generate.js";
import { AUDIT_CHECKS } from "../engine/audit.js";
import { LAYOUTS, PAIRINGS, SIGNATURES } from "../engine/data.js";
import { FORMATS } from "../engine/export.js";
import { STYLES } from "../engine/styles.js";
import { MOVES } from "../engine/motion.js";
import { FLOWS } from "../engine/flows.js";
import { PICTURES } from "../engine/pictures.js";
import { EXAMPLES } from "../engine/examples.js";
import { RULE_COUNT } from "../engine/rules.js";
import { SCREENS, BLOCKS } from "../engine/screens.js";
import { STACKS } from "../engine/know.js";
/** How many things check.js looks for on a finished page. */
export const SEEN = 17;

export const CHECKED = "January 1, 2027", CHECKED_ISO = "2027-01-01", FREE = "https://mostlyhuman.ai/services";
const MANY = countDesigns().toLocaleString("en-US"), NS = "They don't say, as far as we could find";

/** The rows every comparison has, with our own answer. Ones we lose are in here on purpose. */
const ROWS = [
  ["price", "Price", "Nothing. Every design, page and check is free, and that's not an introductory offer"],
  ["account", "Account or key", "Neither. We don't know your name"],
  ["license", "License", "MIT, the whole lot"],
  ["gets", "What you walk away with", `A design file, a working page, ${SCREENS.length} other screens, slides, a brand kit, and the colors and type as code for ${Object.keys(FORMATS).length} kinds of project`],
  ["variety", "How much choice", `${MANY} combinations before color, plus ${STYLES.length} with a name for people who like to browse`],
  ["setup", "Setup", "None. Hand your agent the address"],
  ["link", "Works if your agent can only open links", "Yes. Everything we make has an address of its own"],
  ["mcp", "Direct connection (MCP)", "Open to anybody who knocks"],
  ["contrast", "Readable colors", "Calculated for every palette, light and dark, before you see it"],
  ["check", "Checks the code", `${AUDIT_CHECKS} things, and it repairs what it can without guessing`],
  ["browser", "Looks at the finished page", "Yes, in your own browser, from a bookmark or one line of code"],
  ["existing", "Works on a page you already have", "Yes. It reads the design, finds the faults and can try another look on"],
  ["offline", "Works offline", "Yes, with the command line version"],
];

// w: who does better on that row. "us", "them", or nothing when it's a matter of taste.
const INSTALLED = "No, it moves into your coding tool first";
export const TOOLS = [
  {
    slug: "typeui", name: "TypeUI", by: "Bergside", url: "https://www.typeui.sh", art: "drawer", kind: "A drawer full of finished styles",
    sources: [["TypeUI plans", "https://www.typeui.sh/creative"], ["TypeUI on GitHub", "https://github.com/bergside/typeui"], ["Its public design skills", "https://github.com/bergside/awesome-design-skills"], ["TypeUI on AppSumo", "https://appsumo.com/products/typeui-creative/"]],
    answer: `TypeUI is a collection. You choose one of its styles and your agent copies the homework. ${SITE.name} does the homework from scratch for every brief, and doesn't charge for it. Want hundreds of prompts for screens? That's TypeUI. Want something your competitor can't also pick from the same page? Hello.`,
    rows: {
      price: ["$30 a month or $120 a year for everything. Some of it is free", "us"], account: ["Needed for the paid part", "us"], license: ["MIT for the command line tool and 67 public styles. The full collection is paid", "us"],
      gets: ["A finished style file, plus prompts for screens and animations"], variety: ["94 styles, 449 screen prompts and 281 animation prompts"], setup: ["Connect it, or run a command line tool", "us"], link: ["Partly. The 67 public styles can be read on GitHub", "us"],
      mcp: ["Hosted. The lifetime deal on AppSumo lists 500 calls a month", "us"], contrast: ["Its style files ask for it. Your agent does the sums", "us"], check: ["Audits come with the paid plan"], browser: [NS], existing: ["Its paid audits can review one"], offline: ["Yes, once a style file is in your project"],
    },
    extra: [["Animations", `${MOVES.length}, written out and ready to paste`, "281, as prompts for your agent", "us"], ["Ready-made screens", `${SCREENS.length} that work, in all ${STYLES.length} styles, and ${Object.keys(BLOCKS).length} blocks for the one you're missing`, "449, as prompts for your agent", "them"], ["Brand kit", "37 files, a brand guide and an email signature", "Yes, in the paid plan", "us"]],
    diffs: [["Off the shelf, or off the top of our head", "People wrote TypeUI's styles in advance, and everyone shops from the same shelf. Ours don't exist until you ask. Fair's fair: a shelf is lovely to browse, so we built a small one too. It has 96 things on it and no till."], ["The bill", "Theirs is a subscription. Ours is one of the free things we make at mostly human, where other products have jobs and bring money home."], ["Sheer volume", `They have 449 screen prompts and we have ${SCREENS.length} screens. Ours are finished HTML and change clothes with the style, which helps. But if what you need is screen number 212, we can't help you, and we'd feel silly pretending.`]],
    them: ["You want hundreds of screen prompts", "You'd like to see real products in a style before you commit", "A subscription doesn't bother you"], us: ["You want a design that wasn't on a shelf this morning", "Accounts, keys and invoices can stay away", "You need the logo and the page to come from the same place"],
    both: "Let us do the overall look, then borrow a TypeUI screen prompt for the one page we don't have. Tell your agent our file wins if they fall out.",
    learned: "TypeUI is where this began. We saw how much better an agent behaves with a written design in front of it, and that it's possible to simply hand one over. Then we wrote our own, without using any of its files.",
    faq: [["Is there a free alternative to TypeUI?", `There is, and you're reading its website. ${SITE.name} costs nothing and wants no account. It works the other way around, though: you get a new design for your brief, or one of ${STYLES.length} named ones if you'd rather point at something.`], ["Did you copy TypeUI's styles?", "No. Not a file, not a sentence. Every design is put together by our own code from our own parts, some of which are admittedly odd."]],
  },
  {
    slug: "impeccable", name: "Impeccable", by: "Paul Bakaus", url: "https://impeccable.style", art: "loupe", kind: "A very thorough reviewer",
    sources: [["Impeccable on GitHub", "https://github.com/pbakaus/impeccable"], ["Impeccable's documentation", "https://impeccable.style/docs"]],
    answer: `Impeccable takes a page you have and makes it better, with 24 commands and a detector that knows 63 rules. ${SITE.name} starts earlier, when there's no page and no idea. We've caught the checking bug as well, but we don't move in. Both are free, and they get along.`,
    rows: {
      price: ["Free"], account: ["Neither"], license: ["Apache 2.0"], gets: ["24 commands, with names like critique, polish, bolder and quieter"], variety: ["It works with the page you have, so that's up to you"], setup: ["npx impeccable install, per project", "us"],
      link: [INSTALLED, "us"], mcp: ["Not part of its documented setup", "us"], contrast: ["Its audit command looks at accessibility"], check: ["63 rules, in your agent, your terminal or your build"], browser: ["Yes, its detector opens the page in your own Chrome or Edge"],
      existing: ["Yes. By its own account that's where it's strongest", "them"], offline: ["Much of it, since it runs on your computer"],
    },
    extra: [["Try versions on your running site", "Yes, per element or the whole look, and it saves the winner in your code", "Yes, per element, and it writes the winner back into your code"], ["Stops a bad build", "Yes, on GitHub or anywhere with a terminal", "Yes, on GitHub and GitLab"]],
    diffs: [["Before, or after", "We're for the blank page. It's for the page that exists and could do with a word. That's most of the difference, and a decent argument for having both."], ["Who checks harder", `By the count, we do: ${AUDIT_CHECKS} things in the code and ${SEEN} on the finished page, against 63 rules. Counting is a silly way to compare reviewers, though. Theirs works inside your project and changes the code along with your agent. Ours hands over a list and repairs what it can.`], ["Where it lives", "Impeccable moves into your project and learns your coding tool's habits. We stay at our own address. Your agent can visit from a chat window, from a phone, or from wherever agents go."]],
    them: ["There's a page, and it could be better", "Your build should refuse sloppy work in great detail", "Your project already has a style, and only needs some discipline"], us: ["There's nothing yet, except perhaps a deadline", "Your agent isn't allowed to install things", "You'd like colors and type settled before anybody writes a line"],
    both: "Start with our design file, build the page, then let Impeccable be rude about it. It reads a DESIGN.md, and ours happens to be one.",
    learned: "That rules which don't need an AI are worth having, because they give the same answer on Monday as they did on Friday. Theirs sent us back to add checks for boxes inside boxes and for text only an ant would read.",
    faq: [["Should I use Impeccable or Not A Template?", "Ours to decide what a new page looks like, theirs to go over it afterwards. Only got an existing page to fix? Go straight there. We'll be here."], ["Are both free?", "Yes, both. Impeccable is Apache 2.0 and ours is MIT, which are two ways of saying help yourself."]],
  },
  {
    slug: "taste-skill", name: "Taste Skill", by: "Leonxlnx", url: "https://tasteskill.dev", art: "screens", kind: "Designs, writes, builds and checks",
    sources: [["Taste Skill on GitHub", "https://github.com/Leonxlnx/taste-skill"]],
    answer: `Taste Skill walks your agent through the entire job: layout, words, building, and a look at the result in a real browser. ${SITE.name} gives it a design and a working start within a second, then lets it get on with things. Theirs is a guided tour. Ours is a map and a sandwich.`,
    rows: {
      price: ["Free"], account: ["Neither"], license: ["MIT"], gets: ["Instructions and scripts for the whole build, words included"], variety: ["56 directions for websites and 20 for dashboards, matched to your brief"], setup: ["One npx command. The browser checks want Node 22 and Chrome or Edge", "us"],
      link: [INSTALLED, "us"], mcp: ["Not part of its documented setup", "us"], contrast: [NS], check: ["Yes, as part of its browser check"], browser: ["Yes, by itself, at several widths down to 320px"], existing: ["Yes, it studies a page before it touches anything", "them"], offline: ["The skill itself runs on your computer"],
    },
    extra: [["Writes the words", "Yes, from your facts, ten times a day. After that your agent takes over", "Yes, it has a separate writing skill", "them"], ["Dashboards", `${SCREENS.filter((s) => s.group === "dashboards").length} ready ones, in every style, and blocks for the rest`, "One of its main subjects, with 20 directions"]],
    diffs: [["A decision, or company", "We hand over a decision and leave the room. Taste Skill stays for the whole build and has views at every step. You get more help that way. You also get more steps."], ["The words", "It writes them, and there's a skill just for that. Our pages come with gaps marked 'Write this part yourself', which is honest, and slightly bossy."], ["What has to be installed", "It needs a coding tool, and for the checks a recent Node and a browser. We need your agent to be able to open a web page. Most can. It's rather their thing."]],
    them: ["You want one skill from empty folder to finished site", "Writing is the part you dread", "You want company all the way to the end"], us: ["You want to see a dozen directions before lunch", "Nothing may be installed where you work", "You also need slides, a logo or an app theme to match"],
    both: "Ask us for a handful of directions and pick one. Then give it to Taste Skill and let it do the heavy lifting, which it enjoys more than we do.",
    learned: "To look at a page at more than two sizes. Our checklist used to say phone and desktop, as if nothing ever happened in between.",
    faq: [["Does Not A Template replace Taste Skill?", "For choosing a design and getting a working start, yes. It won't hold your agent's hand through the rest, and it won't write your copy. If you'd like that, keep Taste Skill and give it one of our designs."], ["Which one is quicker?", "Ours, because it does less. That's not a boast so much as an explanation."]],
  },
  {
    slug: "ui-ux-pro-max", name: "UI UX Pro Max", by: "nextlevelbuilder", url: "https://uupm.cc", art: "swatches", kind: "A large, searchable box of styles",
    sources: [["UI UX Pro Max on GitHub", "https://github.com/nextlevelbuilder/ui-ux-pro-max-skill"]],
    answer: `UI UX Pro Max looks up what suits your kind of product in a large database and builds a design system from that. ${SITE.name} makes one from your brief and a number, so two dentists in the same street needn't match. Theirs comes as a box you install. Ours comes as an address, with a robot.`,
    rows: {
      price: ["The open source version is free. A premium version exists too", "us"], account: ["Not for the open source version"], license: ["MIT, for the open source version"], gets: ["A design system matched to your type of product"], variety: ["80 styles, 194 palettes and 74 font pairings"], setup: ["An installer and Python 3", "us"],
      link: [INSTALLED, "us"], mcp: ["Not part of its documented setup", "us"], contrast: ["On its checklist, for your agent to do", "us"], check: ["A checklist for your agent to work through", "us"], browser: [NS], existing: ["It has advice for restyling one"], offline: ["Yes, the database sits on your computer"],
    },
    extra: [["Phone apps", `${SCREENS.filter((s) => s.device === "phone").length} phone screens as working React Native code, for iPhone and Android`, "Colors and type, plus rules for your agent"], ["Phone apps in Swift or Kotlin", "The theme. The screens are up to your agent", "Detailed rules for building them by the book", "them"], ["Advice per framework", `Yes, for ${Object.keys(STACKS).length} of them, about five points each`, "Yes, for 22 of them"]],
    diffs: [["Looked up, or made up", "It links kinds of business to styles that suit them, which is sensible. It also means that two dentists may leave with the same outfit. We add a number, so the second dentist gets something else."], ["How far it goes", `We have advice for ${Object.keys(STACKS).length} frameworks and they have it for 22, so call that a draw. With phone apps we part ways. We hand over screens that run, in React Native. They teach your agent to build them in Swift or Kotlin, which takes longer and may well be better.`], ["Getting hold of it", "Theirs installs, with Python. Ours is an address. Both are fine, but only one of them works from the back seat of a car."]],
    them: ["You're building a phone app in Swift or Kotlin", "You want your agent to learn the rules for it", "You like to search"], us: ["You'd rather not look like everyone else in your line of work", "You want colors that have already been checked", "Installing Python to choose a blue feels like a lot"],
    both: "Use theirs for how things should work in your framework and ours for how they look. Let only one of them near the colors. Two right answers make brown.",
    learned: "That people describe their business, never a style. Nobody has ever walked in asking for a neo-grotesque with sharp corners. They have a tea shop. So our briefs start at the tea shop.",
    faq: [["Is UI UX Pro Max free?", "The open source version is, under the MIT license. Its makers also sell a premium one. We don't have one of those, and wouldn't know what to put in it."], ["Can Not A Template do phone apps?", "Partly. It shows the screens as HTML and exports a theme for SwiftUI, Jetpack Compose, React Native and Flutter. Your agent builds the native version from those two. For rules about doing that well, UI UX Pro Max knows more."]],
  },
  {
    slug: "hallmark", name: "Hallmark", by: "Together AI", url: "https://www.usehallmark.com", art: "stamp", kind: "Fifty themes and a strict inspector",
    sources: [["Hallmark on GitHub", "https://github.com/Nutlope/hallmark"], ["Hallmark's themes", "https://www.usehallmark.com"]],
    answer: `Hallmark deals your agent three of its fifty themes, builds the page in one, and has it inspected at eight widths. ${SITE.name} mixes a new design from parts and hands you a page to start from. They bring photographs. We bring Monet, slides, a logo and a mild allergy to sameness, which we share.`,
    rows: {
      price: ["Free"], account: ["Neither"], license: ["MIT"], gets: ["A theme to build in, real photos and a finished page"], variety: ["50 themes, or a custom design from your prompt"], setup: ["One npx command and Node 18. Browser checks also want Chrome", "us"],
      link: [INSTALLED, "us"], mcp: ["Not part of its documented setup", "us"], contrast: ["A page that fails on contrast doesn't ship"], check: ["Yes, with a floor that no page may fall through"], browser: ["Yes, at eight widths, and then a second agent goes over it"], existing: ["Yes, it has commands for redesigning and auditing"], offline: ["The skill itself runs on your computer"],
    },
    extra: [["Photographs", `No modern ones. We have ${PICTURES.length} paintings, prints and old photographs from a museum, matched to your subject and color`, "755 openly licensed photos, credited on the page", "them"]],
    diffs: [["Fifty known quantities, or a surprise", "Every Hallmark theme has a picture, so you know what's coming. We mix parts that suit each other and you find out when the sheet comes off. Some call that exciting."], ["Inspection", "A second agent reads the finished page at the end, with fresh eyes. Ours gets checked by rules first, and then you can ask a model what it thinks. It's usually the same thing your sister would say."], ["What comes with it", "Theirs is a page with photographs. Ours can be a page too, or a deck, or a logo, or the theme for an iPhone app. We got a bit carried away."]],
    them: ["You need modern photographs, of phones and sneakers and so on", "You want the inspection to happen without asking", "You'd like to see the theme first"], us: ["You want a design that isn't on anybody's theme page", "You need more than a web page out of it", "Your tool isn't one Hallmark installs into"],
    both: "Ask Hallmark for a custom page and give it our design file as the direction. You get our mix, their photographs and their inspector. We'd quite like to see that one.",
    learned: "To build the first screen by itself and look at it before doing the rest. It's now step one on our list. We also check for a little label above every heading, a habit we recognized with some discomfort.",
    faq: [["Does Not A Template have themes?", `It has ${STYLES.length} named designs you can point at, and behind those ${LAYOUTS.length} layouts, ${PAIRINGS.length} type pairings and ${SIGNATURES.length} signature details that go together in new ways for every brief.`], ["Which one finds more problems?", "We'd call it a draw. Both look at eight widths and both can get a second opinion from a model. Ours you have to ask for. Theirs turns up anyway."]],
  },
  {
    slug: "emil-kowalski-skills", name: "Emil Kowalski's skills", by: "Emil Kowalski", url: "https://aiforui.dev/skills", art: "curve", kind: "How things should move and feel",
    sources: [["The skills on GitHub", "https://github.com/emilkowalski/skills"], ["An overview of each skill", "https://aiforui.dev/skills"]],
    answer: `Emil Kowalski's skills teach your agent how an interface should move: timing, gestures, the hundred small things. ${SITE.name} decides what it looks like, and has a modest box of animations to paste. Ours will make a button press nicely. His will explain why yours didn't.`,
    rows: {
      price: ["Free"], account: ["Neither"], license: ["MIT"], gets: ["Expert rules for animation, gestures and components"], variety: ["It improves what you build, so that's up to you"], setup: ["One npx command, or a Claude Code plugin", "us"],
      link: [INSTALLED, "us"], mcp: ["Not part of its documented setup", "us"], contrast: ["Not its subject", "us"], check: ["Yes, for animations. A review ends in Block or Approve"], browser: [NS], existing: ["Yes, it reviews and repairs the motion you have", "them"], offline: ["Yes, they're text files on your computer"],
    },
    extra: [["Motion", `${MOVES.length} animations to paste, some rules, and a review that can say no`, "The main subject, in depth", "them"], ["Colors, fonts and layout", "The main subject", "Mostly left to you", "us"]],
    diffs: [["Getting dressed, or learning to walk", "We pick the clothes. He teaches them to walk. It's possible to do one without the other, and you'll have seen websites that did."], ["Where it comes from", "One designer wrote these down after years at companies like Vercel and Linear. Ours are rules and arithmetic. You can tell which of us gets invited to speak."], ["Judgment", "Our box has an animation for a dialog. His skills will ask whether that dialog should move at all, and they're often right to."]],
    them: ["The page is fine but feels stiff", "You're building things people drag and swipe", "You want to know why, and get better at it"], us: ["There's no look yet", "You need something that moves decently by five o'clock", "You want the whole page planned, not just the corners"],
    both: "The easiest pair on the list. Use ours for the design, and run his animation review once it's built.",
    learned: "To be exact about motion. 'Make it smooth' means nothing to an agent, and not much to people. So every animation in our box gives a duration, and says when to leave things alone.",
    faq: [["Do these skills choose colors and fonts?", "Not mainly. They're about movement, components and detail. We do colors, fonts and layout, and move about a bit."], ["Can I use them together?", "Yes, do. They cover different halves of the job and have never been seen arguing."]],
  },
  {
    slug: "frontend-design", name: "Anthropic's frontend-design", by: "Anthropic", url: "https://github.com/anthropics/skills/tree/main/skills/frontend-design", art: "brief", kind: "One page of very good advice",
    sources: [["The skill on GitHub", "https://github.com/anthropics/skills/tree/main/skills/frontend-design"]],
    answer: `Anthropic's frontend-design skill is a single file that tells your agent to think before it designs. ${SITE.name} does some of the thinking and hands over the result: colors that were checked, sizes that were worked out, a page to start with. Advice is lighter to carry. Ours has measurements in it.`,
    rows: {
      price: ["Free"], account: ["Neither, if your tool supports skills"], license: ["Apache 2.0"], gets: ["Advice on how to think about a design"], variety: ["Whatever your agent comes up with"], setup: ["Add one file to your coding tool"],
      link: ["Yes, it's one text file"], mcp: ["No, it's a text file", "us"], contrast: ["Left to your agent", "us"], check: ["No, but it has the agent criticize its own work", "us"], browser: ["Left to your agent", "us"], existing: ["Yes, as advice", "us"], offline: ["Yes"],
    },
    extra: [["The same answer twice", "Yes, same brief and number, same design", "No, and it doesn't claim to", "us"], ["Explains itself", "Yes. Every design says why it chose each part", "Yes, about design in general. Worth reading even if you're not an agent", "them"]],
    diffs: [["Advice, or answers", "The skill tells your agent to choose a typeface on purpose. We say Literata for the headlines and Atkinson Hyperlegible for the rest, in eight sizes, off you go. One builds character. The other gets you home on time."], ["Checked, or hoped for", "We calculate every pair of colors before you see them. With advice, somebody still has to do the sums, and it tends to be nobody."], ["Doing it again", "Ask us twice with the same number and you get the same design. So page two can match page one, even if another agent builds it in March."]],
    them: ["Your agent is good and you trust its taste", "You want the smallest setup there is", "Every decision should stay open"], us: ["You'd like to choose between directions instead of hoping for one", "You want the numbers as well as the philosophy", "Several agents have to end up in the same place"],
    both: "Keep the skill switched on and give your agent one of our designs. It'll have a direction, and the sense to do something decent with it.",
    learned: "It names the habits that give a generated page away. We turned some of those into checks: the cream background with a clay accent, for one, and numbers on things that were never in any order.",
    faq: [["Isn't the built-in skill enough?", "It may well be. It's good advice and a capable agent goes far on it. We're handy when you want to compare directions, repeat one exactly, or have somebody else do the contrast."], ["Does Not A Template only work with Claude?", "No. Anything that can open a link will do. We're not fussy, we're a website."]],
  },
  {
    slug: "google-stitch", name: "Google Stitch", by: "Google Labs", url: "https://stitch.withgoogle.com", art: "needle", kind: "An AI that draws your screens",
    sources: [["Google Stitch", "https://stitch.withgoogle.com"], ["The DESIGN.md format", "https://github.com/google-labs-code/design.md"], ["Stitch skills", "https://github.com/google-labs-code/stitch-skills"]],
    answer: `Google Stitch draws screens on a canvas from what you type, sketch or say out loud. ${SITE.name} gives you a design and a working page to begin with, and leaves the screens to the agent you already have. Stitch is free within a daily limit and wants a Google account. We're free and want nothing, which worries some people.`,
    rows: {
      price: ["Free, with a daily credit limit", "us"], account: ["A Google account, and a key or sign-in to connect it", "us"], license: ["A hosted product. Its DESIGN.md format is open, under Apache 2.0", "us"], gets: ["Finished screens, as pictures and HTML"], variety: ["As many as the day's credits allow"], setup: ["Nothing to install, but you sign in"],
      link: ["No, it needs a sign-in or a key", "us"], mcp: ["Hosted, with a key or a Google sign-in", "us"], contrast: ["Its DESIGN.md checker calculates it"], check: ["Its DESIGN.md checker does, for the design file", "us"], browser: ["You watch every screen appear"], existing: ["Yes, it can start from a website, a picture or code"], offline: ["No, it's a website", "us"],
    },
    extra: [["Start from a sketch, a photo or your voice", "Yes, all three. The sketch may be on a napkin", "Yes, all three"], ["Draws the exact screen you describe", `If it can be made from ${Object.keys(BLOCKS).length} kinds of block, yes. Your agent does the describing`, "Yes, anything you can put into words", "them"]],
    diffs: [["It draws. We deal", `Describe a screen with a map, two sliders and a goose, and Stitch will have a go at it. Ours comes out of ${Object.keys(BLOCKS).length} kinds of block that we know work, so the map and the sliders are fine. The goose would be up to you.`], ["Credits", "Every drawing costs some of the day's credits. Ours don't, because a design is arithmetic in a nice font. Only four small jobs use a model, and those you can have ten times a day."], ["Who does the work", "With Stitch, Google's model designs and your agent takes over. With us, your own agent does all of it, in the tool you're already paying for."]],
    them: ["You want to see a specific screen before there's code", "You like to keep typing until the picture is right", "You already live in Google's tools"], us: ["You'd rather stay in the tool you have open", "Signing in and counting credits isn't your idea of an afternoon", "You want several clearly different directions"],
    both: "Our design files use Google's own open format. Take one over to Stitch and have it draw screens in that style.",
    learned: "The format. Google published DESIGN.md for everybody to use, so ours now start with a block that other tools can read too. We ran Google's checker on them and it found two mistakes on the first go. Ours, not Google's.",
    faq: [["Does Not A Template work with Google Stitch?", "Yes. Every design is a DESIGN.md file in Google's open format, with colors, type, corners and spacing at the top. Stitch can read that."], ["Is there an AI behind Not A Template?", "Hardly any. Designs are put together by rules, from your brief and a number, so the same question gets the same answer twice. A model only helps with reading sketches, listening, writing words and giving a second opinion, and it says so when it does."]],
  },
  {
    slug: "superdesign", name: "Superdesign", by: "Superdesign", url: "https://superdesign.dev", art: "canvas", kind: "A design agent with a big canvas",
    sources: [["Superdesign", "https://superdesign.dev"], ["Superdesign's skill on GitHub", "https://github.com/superdesigndev/superdesign-skill"], ["Its own price comparison", "https://superdesign.dev/blog/v0-vs-superdesign"]],
    answer: `Superdesign is a design agent. It reads your project, draws versions on a canvas and lets you branch off from the good ones. ${SITE.name} is a place your own agent visits for a design, a page or a deck. Theirs does more, and has accounts and plans. Ours has no idea who you are.`,
    rows: {
      price: ["A free tier, then $20 a month according to its site in June 2026", "us"], account: ["Needed. You log in first", "us"], license: ["The skill is MIT. The product behind it is hosted", "us"], gets: ["Drawn screens, slides and graphics you can branch"], variety: ["As many versions as your plan allows"], setup: ["A skill, a command line tool and a login", "us"],
      link: ["No, it needs a login", "us"], mcp: ["Not part of its documented setup", "us"], contrast: [NS], check: [NS], browser: ["You see every version on the canvas"], existing: ["Yes, it reads your code and designs into it", "them"], offline: ["No, it's a hosted product", "us"],
    },
    extra: [["Several versions next to each other", "Yes, on an endless board, with branches", "Yes, on an endless canvas, with branches"], ["Remembers your project", "Only what you keep, and only in your own browser", "Yes, between sessions", "them"]],
    diffs: [["Another agent, or an address", "Superdesign is a colleague: own canvas, own memory, own opinions. We're more of a well-stocked cupboard. Less impressive at parties, and a good deal less to manage."], ["Joining something that exists", "It learns your project and designs to match. We can read the colors and fonts of a live site and write them down for your agent, which is the same idea, in the sense that a postcard is a holiday."], ["Money and memory", "They have plans and a login. We have neither, and don't save your brief. We'd forget your name, but we never asked."]],
    them: ["You're adding to an existing product", "Your whole team wants to look at the same canvas", "A design agent of its own sounds good"], us: ["You're starting something new", "One more account would be one too many", "You want the result as files you can keep"],
    both: "Get a few directions from us for nothing, then put the one you like on their canvas and branch away.",
    learned: "That people choose better with options side by side. So there's a [board](/board) now, where you can lay designs out, branch them and stop trying to remember what the third one looked like.",
    faq: [["Is there a free alternative to Superdesign?", "For a design, a page, slides, a logo and a board to branch them on, yes, this. For a canvas that knows your code, no. Theirs has a free tier, so go and see."], ["Does Not A Template store what I type?", "We don't save it. If it ends up in a web address, it can show up in your browser history and in technical logs, like any address. The privacy page has the details."]],
  },
  {
    slug: "refero", name: "Refero", by: "Refero", url: "https://refero.design", art: "stack", kind: "How real products did it",
    sources: [["Refero's prices", "https://refero.design/pricing"], ["Refero Styles", "https://styles.refero.design"]],
    answer: `Refero shows you and your agent how existing products solved it, with more than 145,000 real screens. ${SITE.name} makes something that doesn't exist yet. Connecting your agent to Refero comes with its paid plans, from $10 a month billed yearly. Ours is free. One is evidence, the other is a fresh start.`,
    rows: {
      price: ["Free for about 3% of the library. Pro is $10 a month, billed yearly", "us"], account: ["Needed beyond the free part", "us"], license: ["A hosted library", "us"], gets: ["Real screens, user journeys and style files to learn from"], variety: ["More than 145,000 screens"], setup: ["Sign up, then connect it", "us"],
      link: ["Partly. Some styles can be read for free", "us"], mcp: ["Hosted, with a paid plan", "us"], contrast: ["Not its subject", "us"], check: ["Not its subject", "us"], browser: ["Not its subject", "us"], existing: ["Useful as a reference for one", "us"], offline: ["No, it's a website", "us"],
    },
    extra: [["Real examples", `${EXAMPLES.length}, all from our own products, with notes`, "The whole point of it", "them"], ["User journeys", `${FLOWS.length}, written out, with what to avoid`, "Recorded from real products", "them"]],
    diffs: [["Found, or invented", "Refero's screens have met customers, which is a strong argument in their favor. Ours were born a moment ago and haven't met anybody."], ["Looking like someone", "Study a famous product for an afternoon and your page starts to look a bit like it. Sometimes that's the plan. We begin with your brief, so there's nobody to resemble."], ["Who gets in", "Their connection is for paying members. Ours answers the door to anyone."]],
    them: ["You want to see how others solved it", "You're designing a checkout and would like proof", "Your client says 'like they do it' a lot"], us: ["You'd prefer not to be mistaken for somebody bigger", "You want colors and type you can paste", "Paying to try feels backwards"],
    both: "Refero for how a journey should go, us for what it looks like on the way. Journeys are worth copying. Faces less so.",
    learned: "That real examples end arguments. We don't have any. What we could do is write down the journeys everybody needs, screen by screen, with the places where people give up.",
    faq: [["Is there a free alternative to Refero's MCP?", "Not for its library of real screens, as far as we know. For a design and the common user journeys in writing, ours is free and needs no key."], ["Does Not A Template copy existing websites?", "No. It makes designs from its own parts. It can read the colors and fonts of a site if you ask, which is meant for your own."]],
  },
  {
    slug: "awesome-design-md", name: "Awesome DESIGN.md", by: "VoltAgent", url: "https://github.com/VoltAgent/awesome-design-md", art: "labels", kind: "Famous websites, written down",
    sources: [["The collection on GitHub", "https://github.com/VoltAgent/awesome-design-md"], ["getdesign.md", "https://getdesign.md"]],
    answer: `Awesome DESIGN.md is a pile of 134 design files describing well-known websites, so your agent can build in the same manner. ${SITE.name} writes one about you. If you'd like to look like a brand you admire, it's all there. If you'd rather people admired yours, this way.`,
    rows: {
      price: ["The collection on GitHub is free"], account: ["Neither, for the files on GitHub"], license: ["MIT. It claims no rights to the brands themselves"], gets: ["A design file describing an existing website", "us"], variety: ["134 files", "us"], setup: ["Copy one file into your project"],
      link: ["Yes, they're files on the web"], mcp: ["Not part of the collection", "us"], contrast: ["Follows the original site", "us"], check: ["No", "us"], browser: ["No", "us"], existing: ["No", "us"], offline: ["Yes, once you've copied the file"],
    },
    extra: [["You know what you'll get", "For the named ones, yes. Otherwise you find out", "Yes, go and look at the original", "them"], ["It's about you", "Yes", "No, it's about somebody well known", "us"]],
    diffs: [["Somebody else's face", "Their files describe brands people already recognize. Marvelous for learning, and for a demo. For your own company, sooner or later somebody will squint and say it reminds them of something."], ["One look each", "A file of theirs is one look and stays that way. Ours changes when you change the number. There are a lot of numbers."], ["Do it for your own site", "The trick itself is a good one, so we built it: give us the address of your own site and you get its design back in writing."]],
    them: ["A demo needs to look familiar", "You're studying how a big brand does it", "You want a file, and for everyone to leave it at that"], us: ["It's for your own name", "You'd like to choose", "Somebody should check the result"],
    both: "Put one of theirs next to one of ours. It's the quickest way to see what belongs in a design file. Then build with the one that's about you.",
    learned: "That a plain text file is enough. No plugin, no special viewer. You can read it, save it and have a disagreement with it.",
    faq: [["Can I legally use a famous brand's style?", "We're not lawyers, so please ask one. The collection itself says it claims no ownership of anyone's visual identity. A design made for your own brief sidesteps the question."], ["Are the files in the same format?", "Yes, both are DESIGN.md files. Ours start with a block in Google's open format, followed by the rules in ordinary sentences."]],
  },
  {
    slug: "web-interface-guidelines", name: "Vercel's Web Interface Guidelines", by: "Vercel", url: "https://github.com/vercel-labs/web-interface-guidelines", art: "list", kind: "About 130 rules, all reasonable",
    sources: [["The guidelines on GitHub", "https://github.com/vercel-labs/web-interface-guidelines"]],
    answer: `Vercel's Web Interface Guidelines are about 130 rules for how an interface should behave, and a command that has your agent check them. ${SITE.name} decides how it looks, and has picked up some manners along the way. Use both. They're free, and nobody has ever complained that a form worked too well.`,
    rows: {
      price: ["Free"], account: ["Neither"], license: ["MIT"], gets: ["Rules for interaction, forms, motion, layout and copy"], variety: ["One set of rules for everyone"], setup: ["A script, or paste the file"],
      link: ["Yes, it's a text file"], mcp: ["No", "us"], contrast: ["Has rules for it. You do the sums", "us"], check: ["Yes, your agent compares the code with the rules"], browser: ["No", "us"], existing: ["Yes, that's what the review is for"], offline: ["Yes, once you have the file"],
    },
    extra: [["Rules for behavior", `${RULE_COUNT}, sorted by subject, and advice for ${Object.keys(STACKS).length} frameworks`, "About 130, in more technical detail", "them"], ["Picks a look", "Yes", "No, and it doesn't try to", "us"]],
    diffs: [["Manners, or looks", "The guidelines see to it that the button works for everyone. We decide what color it is. Visitors notice ours first and miss theirs more."], ["Same for all, different for each", "Their rules are identical for every project, as rules should be. Our designs are different for every project, or we'd have to change the name."], ["Who judges", "Your agent does their review, and can weigh up the circumstances. Our checks are fixed. You can't talk them round, and people have tried. Well, we have."]],
    them: ["You have an interface and want it reviewed properly", "You're building forms, menus or dialogs", "A whole team needs one standard"], us: ["There's no look yet", "You want colors and type you can paste", "You'd like the finished page checked, as well as the code"],
    both: "Build with our design and review with their rules. If one sentence from this page sticks, make it that one.",
    learned: "Two rules we'd missed. Text in a field should be at least 16 pixels, or iPhones lunge at it. And never stop people from pasting. Both are in every design now.",
    faq: [["Do the guidelines pick a style?", "No. They're about how things behave, with a few general design rules. For a look, give your agent one of our designs as well."], ["Does your own site follow them?", "We follow the two rules mentioned on this page, and run our own checks and automated accessibility tests. We haven't done the full review. If you spot something, tell us."]],
  },
];

const byslug = Object.fromEntries(TOOLS.map((t) => [t.slug, t]));
export const tool = (slug) => byslug[slug];
/** Every row of one comparison: [what, NaT, them, who does better]. */
export const rows = (t) => [...ROWS.map(([k, label, ours]) => [label, ours, t.rows[k][0], t.rows[k][1] || ""]), ...t.extra.map(([a, b, c, w]) => [a, b, c, w || ""])];
export const US = Object.fromEntries(ROWS.map(([k, , v]) => [k, v]));
export const SUMMARY = [["price", "Price"], ["account", "Account"], ["gets", "What your agent gets"], ["link", "Nothing to install"], ["browser", "Looks at the page"]];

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

${SITE.name} is free and open source because it's one of the [free services we make](${FREE}) at mostly human. No trial, and no account needed.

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

We have no connection with ${t.by}, and names belong to their owners. Something out of date? [Tell us](/contact) and we'll put it right. All comparisons are at [/compare](/compare).
`;
export const INDEX = {
  title: "Design tools for AI agents, compared", h1: "Design tools for AI agents, compared",
  description: `${SITE.name} next to ${TOOLS.length} other design tools for AI agents, including TypeUI, Impeccable and Google Stitch. Prices, setup, what each does better, and when to use them instead of ours.`,
  answer: `We looked at ${TOOLS.length} other tools, learned something from each, and then did the sporting thing and wrote it all down. Some are collections, some build and inspect, some draw, and a few are simply good advice. ${SITE.name} makes a new design for your brief, for free, with nothing to install. It doesn't win everywhere. The tables say where.`,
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

We read each tool's own website, documentation or source code on ${CHECKED}. There's no ranking and we didn't hold a taste test, since we'd have been the ones tasting. Where we couldn't find something, the table says so. Where somebody else does it better, it says that too, which stung a bit.

${SITE.name} is free because it's one of the [free services we make](${FREE}) at mostly human. Nobody paid to be on this page. Found a mistake? [Tell us](/contact).
`;
export const COMPARE = [{ path: "/compare", title: INDEX.title, nav: "Compare", description: INDEX.description, compare: "index", md: indexMd }, ...TOOLS.map((t) => ({ path: `/compare/${t.slug}`, title: `${SITE.name} vs ${t.name}: what's different?`, description: `${SITE.name} and ${t.name}, side by side: price, setup, features, what each does better, and when to pick which. Facts checked ${CHECKED}.`, compare: t.slug, md: compareMd(t) }))];
