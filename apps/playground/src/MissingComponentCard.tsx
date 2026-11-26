import { Badge, Heading, InlineNotice, Stack } from "@mana/react";

export function MissingComponentCard({
  name,
  sourceChunk,
  note,
}: {
  name: string;
  sourceChunk: string;
  note?: string;
}) {
  return (
    <Stack gap={12}>
      <Stack direction="horizontal" gap={8} align="center">
        <Heading variant="heading-md/semibold">{name}</Heading>
        <Badge type={{ text: "Missing" }} variant="warning" />
      </Stack>
      <InlineNotice
        type="warning"
        title="Not yet ported 1:1 from Discord Canary"
        message={
          note ??
          `This story exists in Discord Canary (${sourceChunk}) and is listed here for 1:1 playground parity, but its component implementation has not been ported yet.`
        }
      />
    </Stack>
  );
}
