export type MentionValue =
  | { type: "user" | "channel" | "role" | "game"; value: bigint | string }
  | { type: "everyone" | "here" }
  | { type: "command"; value: { id: bigint | string; name: string } }
  | { type: "static"; value: { type: "home" | "browse" | "customize" | "guide" | "linked_roles"; value?: bigint | string } };

export type EmojiValue =
  | { type: "unicode"; value: string }
  | { type: "custom"; value: { id: bigint | string; name: string; animated: boolean } };

export type MdNode =
  | { type: "text" | "code"; value: string }
  | { type: "empty" }
  | { type: "paragraph" | "bold" | "italic" | "underline" | "strikethrough"; value: MdNode[] }
  | { type: "quote"; value: MdNode[] }
  | { type: "heading"; value: { level: 1 | 2 | 3; content: MdNode[] } }
  | { type: "subtext"; value: { content: MdNode[] } }
  | { type: "spoiler"; value: { id: number; content: MdNode[] } }
  | { type: "list"; value: { type: "ordered" | "unordered"; start?: number; items: { content: MdNode[] }[] } }
  | { type: "link"; value: { url: string; text?: MdNode[]; title?: string } }
  | { type: "code_block"; value: { language?: string | null; content: string } }
  | { type: "mention"; value: MentionValue }
  | { type: "emoji"; value: EmojiValue }
  | { type: "timestamp"; value: { value: bigint | string; style?: string } };

export function* walk(nodes: MdNode[]): Generator<MdNode> {
  for (const n of nodes) {
    yield n;
    switch (n.type) {
      case "paragraph": case "strikethrough": case "underline": case "italic": case "bold": case "quote":
        yield* walk(n.value); break;
      case "spoiler": case "heading": case "subtext":
        yield* walk(n.value.content); break;
      case "list":
        for (const it of n.value.items) yield* walk(it.content); break;
      case "link":
        if (n.value.text) yield* walk(n.value.text); break;
    }
  }
}

export function isJumboable(ast: MdNode[]): boolean {
  let emoji = 0;
  for (const n of walk(ast)) {
    if (n.type === "emoji") emoji += 1;
    else if (n.type === "paragraph" || n.type === "empty") continue;
    else if (n.type === "text") { if (n.value.trim() !== "") return false; }
    else return false;
  }
  return emoji > 0 && emoji <= 30;
}
