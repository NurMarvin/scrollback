import { useEmojiResolvers } from "@discord-mana/emoji";
import {
  type APIMessage,
  type MarkdownInteraction,
  Message,
  renderEmbedMarkdown,
  renderMessageMarkdown,
} from "discord-mana";
import { useNavigate } from "@tanstack/react-router";
import { useMemo } from "react";

import { useBank } from "@/shared/bank/useBank";
import { PEOPLE, RESOLVERS } from "@/shared/chat/people";
import { packOfChannel, resolveChannelIn, SERVER } from "@/shared/chat/server";

type ChannelMessagesProps = {
  messages: readonly APIMessage[];
  onAction?: (action: string) => void;
};

const GROUP_GAP_MS = 7 * 60 * 1000;

function startsGroup(message: APIMessage, previous: APIMessage | undefined): boolean {
  if (previous === undefined || message.message_reference !== undefined) return true;
  if (previous.author.id !== message.author.id || previous.flags !== message.flags) return true;
  return Date.parse(message.timestamp) - Date.parse(previous.timestamp) > GROUP_GAP_MS;
}

export function ChannelMessages({ messages, onAction }: ChannelMessagesProps) {
  const emoji = useEmojiResolvers("twemoji");
  const { packs } = useBank();
  const navigate = useNavigate();
  const resolvers = useMemo(
    () => ({
      ...RESOLVERS,
      ...emoji,
      resolveGuild: (id: string) => (id === SERVER.id ? SERVER : null),
      resolveChannel: (id: string) => resolveChannelIn(packs, id),
    }),
    [emoji, packs],
  );
  const actions = useMemo(
    () => ({
      onMarkdownInteraction: (interaction: MarkdownInteraction) => {
        if (interaction.type !== "channel" || interaction.channelId === null) return;
        const pack = packOfChannel(packs, interaction.channelId);
        if (pack) void navigate({ to: "/packs/$packId", params: { packId: pack.id } });
      },
    }),
    [packs, navigate],
  );
  return messages.map((message, index) => (
    <Message
      key={message.id}
      message={message}
      isGroupStart={startsGroup(message, messages[index - 1])}
      renderMarkdown={renderMessageMarkdown}
      renderEmbedMarkdown={renderEmbedMarkdown}
      resolvers={resolvers}
      actions={actions}
      currentUserId={PEOPLE.you.id}
      onInteraction={onAction && (({ data }) => onAction(data.custom_id))}
    />
  ));
}
