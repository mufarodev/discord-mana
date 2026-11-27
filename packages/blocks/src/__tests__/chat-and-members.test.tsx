import React, { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { ManaProvider } from "@mana/react";
import {
  AppTag,
  GuildTag,
  MemberList,
  MessageComposer,
  MessageDivider,
  MessageEmbed,
  MessageItem,
  MessageList,
} from "../index";

describe("@mana/blocks — Chat & MemberList", () => {
  it("renders MessageList with reply spine, embed, unread NEW divider, reactions, and interactive MessageComposer", () => {
    const onReply = vi.fn();
    const onReact = vi.fn();
    function ChatDemo() {
      const [items, setItems] = useState([
        { id: "1", author: "Nadia", text: "Hello world" },
      ]);
      const [replying, setReplying] = useState<{ author: string } | null>(null);
      return (
        <ManaProvider theme="darker">
          <MessageList>
            <MessageDivider label="Today" />
            <MessageDivider unread />
            {items.map((m) => (
              <MessageItem
                key={m.id}
                author={m.author}
                timestamp="00:10"
                replyTo={{ author: "Mufaro", preview: "Original message" }}
                accessory={<MessageEmbed title="Embed Title" description="Embed body" />}
                reactions={[{ id: "r1", emoji: "🔥", count: 3, active: true, onClick: onReact }]}
                actions={[
                  {
                    id: "reply",
                    label: "Reply",
                    icon: <span>R</span>,
                    onClick: () => {
                      onReply();
                      setReplying({ author: m.author });
                    },
                  },
                ]}
              >
                {m.text}
              </MessageItem>
            ))}
          </MessageList>
          <MessageComposer
            placeholder="Message #general"
            replyingTo={replying ? { author: replying.author, onCancel: () => setReplying(null) } : null}
            onSubmit={(text) => {
              setItems((prev) => [...prev, { id: String(prev.length + 1), author: "You", text }]);
              setReplying(null);
            }}
          />
        </ManaProvider>
      );
    }

    render(<ChatDemo />);
    expect(screen.getByText("Today")).toBeInTheDocument();
    expect(screen.getByText(/^new$/i)).toBeInTheDocument();
    expect(screen.getByText("Embed Title")).toBeInTheDocument();
    expect(screen.getByText("@Mufaro")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /3/ }));
    expect(onReact).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole("button", { name: "Reply" }));
    expect(onReply).toHaveBeenCalledTimes(1);
    expect(screen.getByText(/Replying to/i)).toBeInTheDocument();

    const input = screen.getByLabelText("Message #general");
    fireEvent.change(input, { target: { value: "New message!" } });
    fireEvent.keyDown(input, { key: "Enter" });
    expect(screen.getByText("New message!")).toBeInTheDocument();
    expect(screen.queryByText(/Replying to/i)).toBeNull();
  });

  it("renders grouped MemberList and invokes onSelectMember", () => {
    const onSelect = vi.fn();
    render(
      <ManaProvider theme="darker">
        <MemberList
          onSelectMember={onSelect}
          groups={[
            {
              id: "team",
              label: "Team",
              items: [
                { id: "1", name: "Mufaro", status: "online", subtitle: "Building blocks" },
                { id: "2", name: "Sam", status: "offline" },
              ],
            },
          ]}
        />
      </ManaProvider>,
    );

    expect(screen.getByText("Team — 2")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Mufaro/i }));
    expect(onSelect).toHaveBeenCalledWith(expect.objectContaining({ id: "1", name: "Mufaro" }));
  });

  it("renders AppTag, GuildTag, and Canary-accurate MessageEmbed (accent left border + 12-col inline field packing)", () => {
    const { container } = render(
      <ManaProvider theme="darker">
        <MessageItem
          author="Mana Bot"
          timestamp="00:49"
          badges={
            <>
              <AppTag verified />
              <GuildTag label="FOOD" />
            </>
          }
          accessory={
            <MessageEmbed
              color="#5865f2"
              author={{ name: "Discord" }}
              title="Embed Title"
              description="Body copy"
              fields={[
                { name: "F1", value: "V1", inline: true },
                { name: "F2", value: "V2", inline: true },
                { name: "F3", value: "V3", inline: true },
                { name: "Full", value: "Row", inline: false },
              ]}
              footer="Footer text"
              timestamp={new Date().toISOString()}
            />
          }
        >
          Hello
        </MessageItem>
      </ManaProvider>,
    );

    expect(container.querySelector(".botTag_feVUtO .botText_feVUtO")?.textContent).toBe("APP");
    expect(container.querySelector(".botTagVerified_feVUtO")).not.toBeNull();
    expect(screen.getByText("FOOD")).toBeInTheDocument();

    const embed = container.querySelector(".embedFull_XyW1ZT") as HTMLElement;
    expect(embed).not.toBeNull();
    expect(embed.style.borderLeftColor).toBe("rgb(88, 101, 242)");
    expect(embed.style.borderColor).toBe("");
    expect(embed.querySelector(".gridContainer_XyW1ZT .grid_XyW1ZT")).not.toBeNull();

    const fields = [...embed.querySelectorAll<HTMLElement>(".embedField_XyW1ZT")];
    expect(fields.map((f) => f.style.gridColumn)).toEqual(["1 / 5", "5 / 9", "9 / 13", "1 / 13"]);
    expect(embed.querySelector(".embedFooterSeparator_XyW1ZT")?.textContent).toBe("•");
  });
});
