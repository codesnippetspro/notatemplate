// The same screens as code for a phone app. One file for Expo and React Native, for iPhone and Android at once.
import { buildScreen, SCREENS, BLOCKS } from "./screens.js";
import { FORMATS } from "./export.js";
// What each kind of block looks like in an app. T is the theme, made below.
const PARTS = {
  heading: `function Heading({ text, sub, action }: { text: string; sub?: string; action?: string }) {
  const s = useStyles();
  return (
    <View style={s.gap}>
      <Text style={s.title} accessibilityRole="header">{text}</Text>
      {!!sub && <Text style={s.muted}>{sub}</Text>}
      {!!action && <Button label={action} />}
    </View>
  );
}`,
  text: `function Paragraph({ text }: { text: string }) {
  return <Text style={useStyles().body}>{text}</Text>;
}`,
  buttons: `function Buttons({ items }: { items: string[] }) {
  return <View style={useStyles().gap}>{items.map((label, i) => <Button key={label} label={label} quiet={i > 0} />)}</View>;
}`,
  search: `function Search({ label = "Search" }: { label?: string }) {
  const s = useStyles(), { c } = useTheme(), [value, set] = useState("");
  return <TextInput style={s.input} value={value} onChangeText={set} placeholder={label} placeholderTextColor={c.muted} accessibilityLabel={label} returnKeyType="search" clearButtonMode="while-editing" />;
}`,
  filters: `function Filters({ label, items }: { label?: string; items: string[] }) {
  const s = useStyles(), [at, set] = useState(0);
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.chips} accessibilityRole="radiogroup" accessibilityLabel={label}>
      {items.map((item, i) => (
        <Pressable key={item} onPress={() => set(i)} accessibilityRole="radio" accessibilityState={{ checked: i === at }} style={[s.chip, i === at && s.chipOn]}>
          <Text style={[s.bold, i === at && s.onBrand]}>{item}</Text>
        </Pressable>
      ))}
    </ScrollView>
  );
}`,
  tabs: `function Tabs({ items, at: first = 0 }: { items: string[]; at?: number }) {
  const s = useStyles(), [at, set] = useState(first);
  return (
    <View style={s.tabs} accessibilityRole="tablist">
      {items.map((item, i) => (
        <Pressable key={item} onPress={() => set(i)} accessibilityRole="tab" accessibilityState={{ selected: i === at }} style={[s.tab, i === at && s.tabOn]}>
          <Text style={i === at ? s.bold : s.muted}>{item}</Text>
        </Pressable>
      ))}
    </View>
  );
}`,
  stats: `function Stats({ items }: { items: string[][] }) {
  const s = useStyles();
  return (
    <View style={s.grid}>
      {items.map(([label, value, change]) => (
        <View key={label} style={[s.card, s.half]} accessible accessibilityLabel={[label, value, change].filter(Boolean).join(", ")}>
          <Text style={s.muted}>{label}</Text>
          <Text style={s.number}>{value}</Text>
          {!!change && <Text style={s.small}>{change}</Text>}
        </View>
      ))}
    </View>
  );
}`,
  chart: `function Chart({ title, labels, values, unit = "" }: { title?: string; labels: string[]; values: number[]; unit?: string }) {
  const s = useStyles(), { c, r } = useTheme(), top = Math.max(...values, 1);
  return (
    <View style={s.card} accessible accessibilityRole="image" accessibilityLabel={[title, ...labels.map((label, i) => label + " " + values[i] + unit)].filter(Boolean).join(", ")}>
      {!!title && <Text style={s.bold}>{title}</Text>}
      <View style={{ flexDirection: "row", alignItems: "flex-end", height: 140, gap: 6 }}>
        {values.map((value, i) => (
          <View key={labels[i] ?? i} style={{ flex: 1, height: "100%", justifyContent: "flex-end", gap: 6 }}>
            <View style={{ height: \`\${Math.max(3, (value / top) * 78)}%\`, backgroundColor: value === top ? c.brand : c.borderStrong, borderRadius: Math.min(r.sm, 8) }} />
            <Text style={[s.small, { textAlign: "center" }]} numberOfLines={1}>{labels[i]}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}`,
  table: `/** A wide table doesn't fit a phone, so every row becomes a small card. */
function Table({ columns, rows }: { columns: string[]; rows: string[][] }) {
  const s = useStyles();
  return (
    <View style={s.gap}>
      {rows.map((row) => (
        <View key={row.join("|")} style={s.card}>
          <Text style={s.bold}>{row[0]}</Text>
          {row.slice(1).map((cell, i) => (
            <View key={columns[i + 1] ?? i} style={s.between}>
              <Text style={s.muted}>{columns[i + 1]}</Text>
              <Text style={s.body}>{cell}</Text>
            </View>
          ))}
        </View>
      ))}
    </View>
  );
}`,
  list: `function List({ items }: { items: string[][] }) {
  const s = useStyles();
  return (
    <View>
      {items.map(([title, line, right]) => (
        <Pressable key={title + line} style={({ pressed }) => [s.row, pressed && s.pressed]} accessibilityRole="button" onPress={() => {}}>
          <View style={s.grow}>
            <Text style={s.bold}>{title}</Text>
            {!!line && <Text style={s.muted}>{line}</Text>}
          </View>
          {!!right && <Text style={s.link}>{right}</Text>}
        </Pressable>
      ))}
    </View>
  );
}`,
  cards: `function Cards({ items }: { items: string[][] }) {
  const s = useStyles();
  return (
    <View style={s.grid}>
      {items.map(([title, line, right], i) => (
        <Pressable key={title} style={({ pressed }) => [s.card, s.half, pressed && s.pressed]} accessibilityRole="button" onPress={() => {}}>
          <Shapes seed={i + title.length} height={96} />
          <Text style={s.bold}>{title}</Text>
          {!!line && <Text style={s.muted}>{line}</Text>}
          {!!right && <Text style={s.link}>{right}</Text>}
        </Pressable>
      ))}
    </View>
  );
}`,
  picture: `function Picture({ text }: { text?: string }) {
  const s = useStyles();
  return (
    <View style={s.gap}>
      <Shapes seed={7} height={200} />
      {!!text && <Text style={s.small}>{text}</Text>}
    </View>
  );
}`,
  form: `type Field = [label: string, type?: string, hint?: string, options?: string[]];
function Form({ title, fields, action = "Save", quiet }: { title?: string; fields: Field[]; action?: string; quiet?: string }) {
  const s = useStyles(), { c } = useTheme(), [values, set] = useState<Record<string, string>>({});
  const change = (label: string) => (value: string) => set((old) => ({ ...old, [label]: value }));
  return (
    <View style={s.gap}>
      {!!title && <Text style={s.heading} accessibilityRole="header">{title}</Text>}
      {fields.map(([label, type = "text", hint, options]) => (
        <View key={label} style={{ gap: 6 }}>
          <Text style={s.bold}>{label}</Text>
          {options?.length ? (
            <View style={s.wrap} accessibilityRole="radiogroup" accessibilityLabel={label}>
              {options.map((option) => (
                <Pressable key={option} onPress={() => change(label)(option)} accessibilityRole="radio" accessibilityState={{ checked: values[label] === option }} style={[s.chip, values[label] === option && s.chipOn]}>
                  <Text style={[s.bold, values[label] === option && s.onBrand]}>{option}</Text>
                </Pressable>
              ))}
            </View>
          ) : (
            <TextInput
              style={[s.input, type === "textarea" && { minHeight: 110, textAlignVertical: "top" }]}
              value={values[label] ?? ""}
              onChangeText={change(label)}
              multiline={type === "textarea"}
              secureTextEntry={type === "password"}
              keyboardType={type === "email" ? "email-address" : type === "tel" ? "phone-pad" : type === "number" ? "decimal-pad" : "default"}
              autoCapitalize={type === "email" || type === "password" ? "none" : "sentences"}
              autoComplete={type === "email" ? "email" : type === "tel" ? "tel" : undefined}
              accessibilityLabel={label}
              accessibilityHint={hint || undefined}
              placeholderTextColor={c.muted}
            />
          )}
          {!!hint && <Text style={s.small}>{hint}</Text>}
        </View>
      ))}
      <Button label={action} />
      {!!quiet && <Button label={quiet} quiet />}
    </View>
  );
}`,
  settings: `function Settings({ items }: { items: string[][] }) {
  const s = useStyles(), { c } = useTheme(), [on, set] = useState<Record<string, boolean>>(() => Object.fromEntries(items.map(([label, , state]) => [label, state === "on"])));
  return (
    <View>
      {items.map(([label, line]) => (
        <View key={label} style={s.row}>
          <View style={s.grow}>
            <Text style={s.bold}>{label}</Text>
            {!!line && <Text style={s.muted}>{line}</Text>}
          </View>
          <Switch value={on[label]} onValueChange={(value) => set((old) => ({ ...old, [label]: value }))} accessibilityLabel={label} trackColor={{ true: c.link, false: c.borderStrong }} />
        </View>
      ))}
    </View>
  );
}`,
  steps: `function Steps({ items, at = 0 }: { items: string[]; at?: number }) {
  const s = useStyles(), { c } = useTheme();
  return (
    <View style={{ gap: 8 }} accessible accessibilityLabel={"Step " + (at + 1) + " of " + items.length + ", " + items[at]}>
      <View style={{ flexDirection: "row", gap: 6 }}>{items.map((item, i) => <View key={item} style={{ flex: 1, height: 6, borderRadius: 3, backgroundColor: i <= at ? c.link : c.border }} />)}</View>
      <Text style={s.small}>{"Step " + (at + 1) + " of " + items.length + ". " + items[at]}</Text>
    </View>
  );
}`,
  progress: `function Progress({ label, value }: { label: string; value: number }) {
  const s = useStyles(), { c } = useTheme();
  return (
    <View style={{ gap: 8 }} accessible accessibilityRole="progressbar" accessibilityLabel={label} accessibilityValue={{ min: 0, max: 100, now: value }}>
      <View style={s.between}><Text style={[s.bold, s.grow]}>{label}</Text><Text style={s.muted}>{value}%</Text></View>
      <View style={{ height: 10, borderRadius: 5, backgroundColor: c.border, overflow: "hidden" }}><View style={{ width: \`\${value}%\`, height: "100%", backgroundColor: c.link }} /></View>
    </View>
  );
}`,
  message: `function Message({ tone = "info", title, text, action }: { tone?: "info" | "success" | "warning" | "danger"; title?: string; text?: string; action?: string }) {
  const s = useStyles(), { c } = useTheme();
  return (
    <View style={[s.card, { borderColor: c[tone], borderWidth: 2 }]} accessibilityRole={tone === "danger" ? "alert" : undefined}>
      {!!title && <Text style={[s.bold, { color: c[tone] }]}>{title}</Text>}
      {!!text && <Text style={s.body}>{text}</Text>}
      {!!action && <Button label={action} quiet />}
    </View>
  );
}`,
  empty: `function Empty({ title, text, action }: { title: string; text?: string; action?: string }) {
  const s = useStyles();
  return (
    <View style={[s.gap, { paddingVertical: 32 }]}>
      <Shapes seed={3} height={140} />
      <Text style={s.heading} accessibilityRole="header">{title}</Text>
      {!!text && <Text style={s.muted}>{text}</Text>}
      {!!action && <Button label={action} />}
    </View>
  );
}`,
  chat: `function Chat({ items, me = "You" }: { items: string[][]; me?: string }) {
  const s = useStyles(), { c } = useTheme();
  return (
    <View style={s.gap}>
      {items.map(([who, text], i) => (
        <View key={i} accessible style={[s.card, { maxWidth: "85%", alignSelf: who === me ? "flex-end" : "flex-start" }, who === me && { backgroundColor: c.brand, borderColor: c.brand }]}>
          <Text style={[s.bold, who === me && s.onBrand]}>{who}</Text>
          <Text style={[s.body, who === me && s.onBrand]}>{text}</Text>
        </View>
      ))}
    </View>
  );
}`,
  compose: `function Compose({ label = "Write back", action = "Send" }: { label?: string; action?: string }) {
  const s = useStyles(), { c } = useTheme(), [value, set] = useState("");
  return (
    <View style={{ gap: 8 }}>
      <TextInput style={[s.input, { minHeight: 64 }]} multiline value={value} onChangeText={set} placeholder={label} placeholderTextColor={c.muted} accessibilityLabel={label} />
      <Button label={action} />
    </View>
  );
}`,
  board: `function Board({ columns }: { columns: [string, string[][]][] }) {
  const s = useStyles();
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12 }}>
      {columns.map(([name, items]) => (
        <View key={name} style={{ width: 240, gap: 10 }}>
          <Text style={s.bold} accessibilityRole="header">{name + " (" + items.length + ")"}</Text>
          {items.map(([title, line]) => <View key={title} style={s.card}><Text style={s.bold}>{title}</Text>{!!line && <Text style={s.muted}>{line}</Text>}</View>)}
        </View>
      ))}
    </ScrollView>
  );
}`,
  calendar: `function Calendar({ title, start = 0, days = 30, busy = [], at }: { title: string; start?: number; days?: number; busy?: number[]; at?: number }) {
  const s = useStyles(), [day, set] = useState(at);
  return (
    <View style={s.gap}>
      <Text style={s.heading} accessibilityRole="header">{title}</Text>
      <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
        {["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].map((name) => <Text key={name} style={[s.small, s.day]} accessibilityElementsHidden importantForAccessibility="no">{name}</Text>)}
        {Array.from({ length: start }, (_, i) => <View key={"before" + i} style={s.day} />)}
        {Array.from({ length: days }, (_, i) => i + 1).map((n) => {
          const full = busy.includes(n);
          return (
            <Pressable key={n} disabled={full} onPress={() => set(n)} style={[s.day, n === day && s.chipOn]} accessibilityRole="button" accessibilityLabel={title + " " + n + (full ? ", full" : "")} accessibilityState={{ selected: n === day, disabled: full }}>
              <Text style={[s.body, { textAlign: "center" }, full && s.full, n === day && s.onBrand]}>{n}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}`,
  times: `function Times({ label, items }: { label: string; items: string[] }) {
  const s = useStyles(), [time, set] = useState("");
  return (
    <View style={{ gap: 8 }}>
      <Text style={s.bold}>{label}</Text>
      <View style={s.wrap} accessibilityRole="radiogroup" accessibilityLabel={label}>
        {items.map((item) => (
          <Pressable key={item} onPress={() => set(item)} accessibilityRole="radio" accessibilityState={{ checked: item === time }} style={[s.chip, item === time && s.chipOn]}>
            <Text style={[s.bold, item === time && s.onBrand]}>{item}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}`,
  receipt: `function Receipt({ items, total }: { items: string[][]; total?: string }) {
  const s = useStyles();
  return (
    <View style={s.card}>
      {items.map(([what, amount]) => <View key={what} style={s.between}><Text style={[s.body, s.grow]}>{what}</Text><Text style={s.body}>{amount}</Text></View>)}
      {!!total && <View style={[s.between, s.line]}><Text style={s.bold}>Total</Text><Text style={s.number}>{total}</Text></View>}
    </View>
  );
}`,
  plans: `function Plans({ items, best }: { items: string[][]; best?: number }) {
  const s = useStyles(), { c } = useTheme();
  return (
    <View style={s.gap}>
      {items.map(([name, price, line], i) => (
        <View key={name} style={[s.card, i === best && { borderColor: c.link, borderWidth: 2 }]}>
          <Text style={s.bold}>{name}</Text>
          <Text style={s.number}>{price}</Text>
          {!!line && <Text style={s.muted}>{line}</Text>}
          <Button label={"Choose " + name} quiet={i !== best} />
        </View>
      ))}
    </View>
  );
}`,
  timeline: `function Timeline({ items }: { items: string[][] }) {
  const s = useStyles(), { c } = useTheme();
  return (
    <View>
      {items.map(([when, what, more], i) => (
        <View key={when + what} style={{ flexDirection: "row", gap: 14 }}>
          <View style={{ alignItems: "center" }}>
            <View style={{ width: 14, height: 14, borderRadius: 7, marginTop: 6, backgroundColor: i === items.length - 1 ? c.link : c.borderStrong }} />
            {i < items.length - 1 && <View style={{ width: 2, flex: 1, backgroundColor: c.border }} />}
          </View>
          <View style={[s.grow, { paddingBottom: 20 }]}>
            <Text style={s.small}>{when}</Text>
            <Text style={s.bold}>{what}</Text>
            {!!more && <Text style={s.muted}>{more}</Text>}
          </View>
        </View>
      ))}
    </View>
  );
}`,
  person: `function Person({ name, text, action }: { name: string; text?: string; action?: string }) {
  const s = useStyles(), { c } = useTheme();
  return (
    <View style={s.row}>
      <View style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: c.brand, alignItems: "center", justifyContent: "center" }}><Text style={[s.bold, s.onBrand]}>{name[0]}</Text></View>
      <View style={s.grow}><Text style={s.bold}>{name}</Text>{!!text && <Text style={s.muted}>{text}</Text>}</View>
      {!!action && <Pressable onPress={() => {}} accessibilityRole="button" hitSlop={10} style={s.touch}><Text style={s.link}>{action}</Text></Pressable>}
    </View>
  );
}`,
  quote: `function Quote({ text, name }: { text: string; name?: string }) {
  const s = useStyles();
  return <View style={s.gap}><Text style={s.heading}>{"\\u201c" + text + "\\u201d"}</Text>{!!name && <Text style={s.muted}>{name}</Text>}</View>;
}`,
  code: `function Code({ text }: { text: string }) {
  const s = useStyles();
  return <ScrollView horizontal style={s.card}><Text selectable style={[s.body, { fontFamily: Platform.select({ ios: "Menlo", default: "monospace" }) }]}>{text}</Text></ScrollView>;
}`,
  map: `/** A drawing of a map. For a real one, use react-native-maps. */
function Map({ items }: { items: string[][] }) {
  const s = useStyles(), { c, r } = useTheme();
  return (
    <View accessible accessibilityRole="image" accessibilityLabel={"Map with " + items.map(([name]) => name).join(", ")} style={{ height: 240, borderRadius: r.md, overflow: "hidden", backgroundColor: c.surface, borderWidth: 1, borderColor: c.border }}>
      {[18, 46, 74].map((n) => <View key={"h" + n} style={{ position: "absolute", left: 0, right: 0, top: \`\${n}%\`, height: 8, backgroundColor: c.border }} />)}
      {[22, 58, 84].map((n) => <View key={"v" + n} style={{ position: "absolute", top: 0, bottom: 0, left: \`\${n}%\`, width: 8, backgroundColor: c.border }} />)}
      {items.slice(0, 6).map(([name], i) => <View key={name} style={[s.chip, s.chipOn, { position: "absolute", left: \`\${8 + ((i * 41) % 60)}%\`, top: \`\${12 + ((i * 47) % 66)}%\`, minHeight: 32 }]}><Text style={[s.bold, s.onBrand]}>{name}</Text></View>)}
    </View>
  );
}`,
  player: `function Player({ title, text, value = 0 }: { title: string; text?: string; value?: number }) {
  const s = useStyles(), { c } = useTheme(), [playing, set] = useState(false);
  return (
    <View style={s.card}>
      <Text style={s.bold}>{title}</Text>
      {!!text && <Text style={s.muted}>{text}</Text>}
      <View style={{ height: 6, borderRadius: 3, backgroundColor: c.border, overflow: "hidden" }}><View style={{ width: \`\${value}%\`, height: "100%", backgroundColor: c.link }} /></View>
      <Button label={playing ? "Pause" : "Play"} onPress={() => set(!playing)} />
    </View>
  );
}`,
};
const NAME = { heading: "Heading", text: "Paragraph", ...Object.fromEntries(Object.keys(PARTS).filter((k) => !["heading", "text"].includes(k)).map((k) => [k, k[0].toUpperCase() + k.slice(1)])) };
const BUTTON = `function Button({ label, quiet, onPress = () => {} }: { label: string; quiet?: boolean; onPress?: () => void }) {
  const s = useStyles();
  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={({ pressed }) => [s.button, quiet && s.quiet, pressed && s.pressed]}>
      <Text style={[s.bold, !quiet && s.onBrand, { textAlign: "center" }]}>{label}</Text>
    </Pressable>
  );
}`;
const SHAPES = `/** A few shapes in your colors, until there's a real picture. */
function Shapes({ seed, height }: { seed: number; height: number }) {
  const { c, r } = useTheme(), at = (n: number) => (seed * 37 + n * 53) % 70;
  return (
    <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ height, borderRadius: r.sm, overflow: "hidden", backgroundColor: c.brand }}>
      <View style={{ position: "absolute", left: \`\${at(1)}%\`, top: \`\${at(2) - 20}%\`, width: height, height, borderRadius: height / 2, backgroundColor: c.accent }} />
      <View style={{ position: "absolute", left: \`\${at(3)}%\`, bottom: -height / 4, width: height * 0.7, height: height * 0.7, backgroundColor: c.onBrand }} />
    </View>
  );
}`;
const STYLES = `/** Everything that looks the same everywhere. */
function useStyles() {
  const { c, r } = useTheme();
  return useMemo(() => {
    const body = { fontFamily: fonts.body, color: c.text, fontSize: 17, lineHeight: 25 } as const;
    return StyleSheet.create({
      body, bold: { ...body, fontFamily: fonts.bold }, muted: { ...body, color: c.muted }, small: { ...body, fontSize: 14, lineHeight: 20, color: c.muted }, link: { ...body, fontFamily: fonts.bold, color: c.link }, onBrand: { color: c.onBrand },
      title: { fontFamily: fonts.display, color: c.text, fontSize: 34, lineHeight: 39 }, heading: { fontFamily: fonts.display, color: c.text, fontSize: 24, lineHeight: 30 }, number: { fontFamily: fonts.display, color: c.text, fontSize: 28, lineHeight: 34 },
      gap: { gap: 14 }, grow: { flex: 1, gap: 2 }, wrap: { flexDirection: "row", flexWrap: "wrap", gap: 8 }, grid: { flexDirection: "row", flexWrap: "wrap", gap: 12 }, half: { flexGrow: 1, flexBasis: "46%" },
      between: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 12 }, line: { borderTopWidth: 1, borderTopColor: c.border, paddingTop: 10 },
      card: { backgroundColor: c.surface, borderRadius: r.md, borderWidth: 1, borderColor: c.border, padding: 16, gap: 8 },
      row: { flexDirection: "row", alignItems: "center", gap: 14, minHeight: 60, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: c.border },
      button: { minHeight: 52, justifyContent: "center", paddingHorizontal: 20, paddingVertical: 12, borderRadius: r.button, backgroundColor: c.brand, borderWidth: 2, borderColor: c.brand }, quiet: { backgroundColor: "transparent", borderColor: c.borderStrong }, pressed: { opacity: 0.7 },
      input: { ...body, minHeight: 52, paddingHorizontal: 14, paddingVertical: 12, borderWidth: 1, borderColor: c.borderStrong, borderRadius: r.sm, backgroundColor: c.bg },
      chips: { gap: 8 }, chip: { minHeight: 44, justifyContent: "center", paddingHorizontal: 16, borderRadius: r.button, borderWidth: 1, borderColor: c.borderStrong }, chipOn: { backgroundColor: c.brand, borderColor: c.brand },
      tabs: { flexDirection: "row", borderBottomWidth: 1, borderBottomColor: c.border }, tab: { flex: 1, minHeight: 48, alignItems: "center", justifyContent: "center", borderBottomWidth: 3, borderBottomColor: "transparent" }, tabOn: { borderBottomColor: c.link },
      day: { width: "14.28%", minHeight: 44, justifyContent: "center", textAlign: "center", borderRadius: r.sm }, full: { color: c.muted, textDecorationLine: "line-through" }, touch: { minHeight: 44, justifyContent: "center" },
      bar: { flexDirection: "row", borderTopWidth: 1, borderTopColor: c.border, backgroundColor: c.surface }, page: { padding: 20, gap: 24, paddingBottom: 48 },
    });
  }, [c, r]);
}`;
const slug = (f) => f.toLowerCase().replace(/\s+/g, "-"), file = (f, w) => `https://cdn.jsdelivr.net/fontsource/fonts/${slug(f)}@latest/latin-${w}-normal.ttf`;
/** Which weights a typeface comes in. Ask for one that isn't there and the whole app waits for it. */
export const WEIGHT = { "Instrument Serif": 400, "Abril Fatface": 400, "DM Serif Display": 400, "Alfa Slab One": 400, "Bowlby One": 400, Anton: 400, "Bebas Neue": 400, "Archivo Black": 400, "Rubik Mono One": 400, "Young Serif": 400, "Gloock": 400, "Syne Mono": 400 };
const js = (v, n = 0) => JSON.stringify(v, null, Array.isArray(v) && JSON.stringify(v).length > 110 ? 2 : 0).replace(/\n/g, "\n" + " ".repeat(n));
const PROPS = Object.fromEntries(Object.entries(PARTS).map(([k, c]) => [k, c.match(/function \w+\(\{ ([^}]*?) \}:/)[1].replace(/=\s*(\[\]|"[^"]*"|\d+)/g, "").split(",").map((x) => x.split(":")[0].trim())]));
const tidy = (b) => { const { block, ...p } = b; if (block === "buttons") p.items = (p.items || []).map((x) => String(Array.isArray(x) ? x[0] : x)); if (["filters", "tabs", "steps", "times"].includes(block)) p.items = (p.items || []).map(String); if (["stats", "list", "cards", "settings", "chat", "receipt", "plans", "timeline", "map"].includes(block)) p.items = (p.items || []).map((x) => (Array.isArray(x) ? x : [x]).map((y) => String(y ?? ""))); if (block === "table") p.rows = (p.rows || []).map((r) => r.map(String)); if (block === "chart") p.values = (p.values || []).map(Number); const fits = PROPS[block]; return Object.fromEntries(Object.entries(p).filter(([k, v]) => fits.includes(k) && v !== undefined && v !== null && v !== "")); };

export function nativeScreen(a, base) {
  const web = buildScreen({ ...a, device: "phone" }, base); if (web.error) return web; const d = web.d, ready = SCREENS.find((s) => s.id === a.screen), name = a.name || "", nav = (a.nav || ready?.nav || []).slice(0, 5).map(String), at = a.at ?? ready?.at ?? 0;
  const blocks = (a.blocks || ready.blocks).flatMap((b) => (b.block === "columns" ? [...(b.left || []), ...(b.right || [])] : [b])).filter((b) => PARTS[b.block]).slice(0, 30), used = [...new Set(blocks.map((b) => b.block))], code = used.map((k) => PARTS[k]).join("\n\n"), need = (w) => new RegExp(`<${w}\\b`).test(code);
  const colors = FORMATS["react-native"].make(d).match(/export const colors = ([\s\S]*?) as const;/)[1], px = d.shape.radius.map((r) => Math.min(parseInt(r, 10) || 0, 28)), round = d.shape.id === "round" || d.shape.id === "mixed" ? 26 : px[0], big = WEIGHT[d.pairing.d] || 700;
  const from = ["Platform", "Pressable", "ScrollView", "StyleSheet", "Switch", "Text", "TextInput", "View", "useColorScheme"].filter((w) => ["ScrollView", "StyleSheet", "Text", "View", "Pressable", "useColorScheme"].includes(w) || code.includes(w === "Platform" ? "Platform." : `<${w}`));
  const text = `// ${ready?.name || "Screen"}. Made with Not A Template, seed ${d.seed}.
// Put this in App.tsx of an Expo project, and run: npx expo install expo-font react-native-safe-area-context
// ${a.blocks ? "The buttons don't do anything yet." : "The names and numbers are made up, and the buttons don't do anything yet."} Add what happens while it loads, and when it fails.
import { useMemo${nav.length || code.includes("useState") ? ", useState" : ""} } from "react";
import { ${from.join(", ")} } from "react-native";
import { useFonts } from "expo-font";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";

// ${d.pairing.d} and ${d.pairing.b}, both open source. Put the files in your app before you launch.
const fonts = { display: "Display", body: "Body", bold: "BodyBold" };
const files = {
  Display: "${file(d.pairing.d, big)}",
  Body: "${file(d.pairing.b, 400)}",
  BodyBold: "${file(d.pairing.b, WEIGHT[d.pairing.b] || 700)}",
};
const colors = ${colors};
const radius = { sm: ${px[0]}, md: ${px[1]}, button: ${round} };
type Colors = { [K in keyof typeof colors.light]: string };
const useTheme = (): { c: Colors; r: typeof radius } => ({ c: useColorScheme() === "dark" ? colors.dark : colors.light, r: radius });

export default function App() {
  const [ready, problem] = useFonts(files);
  if (!ready && !problem) return null;
  return (
    <SafeAreaProvider>
      <Screen />
    </SafeAreaProvider>
  );
}

function Screen() {
  const s = useStyles(), { c } = useTheme()${nav.length ? `, [tab, setTab] = useState(${at})` : ""};
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.bg }}>
      <ScrollView contentContainerStyle={s.page} keyboardShouldPersistTaps="handled">
${blocks.map((b) => `        <${NAME[b.block]}${Object.entries(tidy(b)).map(([k, v]) => (typeof v === "string" && !/["\\\n{}<>&]/.test(v) ? ` ${k}="${v}"` : ` ${k}={${js(v, 8)}}`)).join("")} />`).join("\n")}
      </ScrollView>${nav.length ? `
      <View style={s.bar} accessibilityRole="tablist">
        {${js(nav)}.map((label, i) => (
          <Pressable key={label} onPress={() => setTab(i)} accessibilityRole="tab" accessibilityState={{ selected: i === tab }} style={s.tab}>
            <Text style={i === tab ? s.link : s.muted} numberOfLines={1}>{label}</Text>
          </Pressable>
        ))}
      </View>` : ""}
    </SafeAreaView>
  );
}

${[need("Button") ? BUTTON : "", need("Shapes") ? SHAPES : "", code, STYLES].filter(Boolean).join("\n\n")}
`;
  return { code: text.replace("// Screen. ", `// ${name || "A screen"}. `), d, file: "App.tsx" };
}
