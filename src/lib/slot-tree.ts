import { MAX_ID_LENGTH, MAX_JSON_DEPTH, MAX_PAGE_NODES, MAX_SLOT_DEPTH, SLOT_ONLY, SLOT_RULES, type SlotRule } from "@/config/slots";

const FORBIDDEN = ["__proto__", "constructor", "prototype"];
const NODE_KEYS = ["type", "props", "readOnly"];

type Obj = Record<string, unknown>;
type NodePos = { slotDepth: number; rule?: SlotRule; index?: number; last?: number };
type Item = { value: unknown; depth: number; node?: NodePos };

/** Plain object only (JSON shape): Map, Set, Date and class instances, which a Server Action can receive, are refused. */
const isObj = (v: unknown): v is Obj => {
  if (v === null || typeof v !== "object" || Array.isArray(v)) return false;
  const proto = Object.getPrototypeOf(v);
  return proto === Object.prototype || proto === null;
};
// Echo user input in a message only as a short string: never String() on an unwalked value (deep arrays, null-prototype objects).
const label = (v: unknown) => (typeof v === "string" ? v.slice(0, MAX_ID_LENGTH) : typeof v);

/**
 * Strict gate on a Puck page payload, before any recursive check (unsafeUrl) or persistence.
 * One iterative pass with an explicit stack, fail-fast; throws an Error with a short French message.
 */
export function validateSlotTree(data: unknown, types: readonly string[], rules = SLOT_RULES): void {
  if (!isObj(data)) throw new Error("Page invalide");
  const content = Object.hasOwn(data, "content") ? data.content : undefined;
  if (!Array.isArray(content)) throw new Error("content doit être un tableau");
  const zones = Object.hasOwn(data, "zones") ? data.zones : undefined;
  if (zones !== undefined && (!isObj(zones) || Object.keys(zones).length)) throw new Error("zones doit être vide");

  const ids = new Set<string>();
  let nodes = 0;
  const stack: Item[] = [];
  for (const k of Object.keys(data)) {
    if (FORBIDDEN.includes(k)) throw new Error(`clé interdite : ${k}`);
    if (k !== "content") stack.push({ value: data[k], depth: 1 });
  }
  content.forEach((value, index) => stack.push({ value, depth: 2, node: { slotDepth: 0, index, last: content.length - 1 } }));

  while (stack.length) {
    const { value, depth, node } = stack.pop()!;
    if (depth > MAX_JSON_DEPTH) throw new Error("JSON trop profond");

    if (!node) {
      if (Array.isArray(value)) for (const v of value) stack.push({ value: v, depth: depth + 1 });
      else if (isObj(value))
        for (const k of Object.keys(value)) {
          if (FORBIDDEN.includes(k)) throw new Error(`clé interdite : ${k}`);
          stack.push({ value: value[k], depth: depth + 1 });
        }
      else if (value !== null && typeof value === "object") throw new Error("objet non autorisé");
      continue;
    }

    if (++nodes > MAX_PAGE_NODES) throw new Error("trop de blocs");
    if (!isObj(value)) throw new Error("Bloc invalide");
    for (const k of Object.keys(value)) {
      if (FORBIDDEN.includes(k)) throw new Error(`clé interdite : ${k}`);
      if (!NODE_KEYS.includes(k)) throw new Error(`clé de bloc non autorisée : ${label(k)}`);
    }
    const type = value.type;
    if (typeof type !== "string" || !types.includes(type)) throw new Error(`Type de bloc inconnu : ${label(type)}`);
    if (node.slotDepth > MAX_SLOT_DEPTH) throw new Error("profondeur de slot dépassée");
    if (node.rule) {
      if (!node.rule.allow.includes(type)) throw new Error(`Bloc interdit dans ce slot : ${type}`);
    } else {
      if (SLOT_ONLY.includes(type)) throw new Error(`Bloc réservé aux slots à la racine : ${type}`);
      // Only Band is placed (between a first Navbar and a last Footer): pages without it keep whatever order they were stored with.
      if (type === "Band") {
        const first = content[0], end = content[content.length - 1];
        if (node.index === 0 || node.index === node.last || !isObj(first) || first.type !== "Navbar" || !isObj(end) || end.type !== "Footer") throw new Error("position de Band invalide : entre le premier Navbar et le dernier Footer");
      }
    }

    const props = value.props;
    if (!isObj(props)) throw new Error(`props invalides : ${type}`);
    const id = Object.hasOwn(props, "id") ? props.id : undefined;
    if (typeof id !== "string" || !id || id.length > MAX_ID_LENGTH || ids.has(id)) throw new Error(`id manquant ou dupliqué : ${label(id)}`);
    ids.add(id);
    if (Object.hasOwn(value, "readOnly")) stack.push({ value: value.readOnly, depth: depth + 1 });

    const slots = Object.hasOwn(rules, type) ? rules[type] : {};
    for (const k of Object.keys(props)) {
      if (FORBIDDEN.includes(k)) throw new Error(`clé interdite : ${k}`);
      if (!Object.hasOwn(slots, k)) stack.push({ value: props[k], depth: depth + 2 });
    }
    for (const name of Object.keys(slots)) {
      const rule = slots[name];
      const children = Object.hasOwn(props, name) ? props[name] : [];
      if (!Array.isArray(children) || children.length < rule.min || children.length > rule.max) throw new Error(`slot invalide : ${type}.${name}`);
      for (const child of children) stack.push({ value: child, depth: depth + 3, node: { slotDepth: node.slotDepth + 1, rule } });
    }
  }
}
