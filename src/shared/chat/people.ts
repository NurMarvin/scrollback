import type { MessageResolvers } from "discord-mana";

import type { Poster } from "@/shared/bank/bankTypes";

import { MOD_PEOPLE } from "./modAccounts";
import { tierRole } from "./tierRoles";

export type Person = { id: string; name: string; avatar: string; isBot: boolean };

export const PEOPLE: Record<"flake" | "you" | Poster, Person> = {
  flake: { id: "100", name: "Flake", avatar: "flake", isBot: true },
  you: { id: "101", name: "you", avatar: "you", isBot: false },
  discord: { id: "110", name: "Discord", avatar: "discord", isBot: false },
  datamining: { id: "111", name: "Discord Datamining", avatar: "datamining", isBot: true },
  mods: { id: "112", name: "Client Mods", avatar: "mods", isBot: false },
  dev: { id: "113", name: "Discord Developers", avatar: "discord", isBot: false },
  drama: { id: "114", name: "Drama Desk", avatar: "drama", isBot: false },
  community: { id: "115", name: "Community", avatar: "community", isBot: false },
};

const avatarFiles = import.meta.glob<string>("./avatars/*.{png,jpg,svg}", {
  eager: true,
  import: "default",
});

function avatarFile(avatar: string): string {
  const match = Object.entries(avatarFiles).find(([path]) => path.includes(`/${avatar}.`));
  return match?.[1] ?? "";
}

const avatarById = new Map(
  [...Object.values(PEOPLE), ...MOD_PEOPLE].map((person) => [person.id, avatarFile(person.avatar)]),
);

export function avatarUrl(personId: string): string {
  return avatarById.get(personId) ?? "";
}

export function apiUser(person: Person) {
  return {
    id: person.id,
    username: person.name.toLowerCase().replaceAll(" ", "-"),
    global_name: person.name,
    avatar: null,
    bot: person.isBot,
  };
}

export const RESOLVERS: MessageResolvers = {
  getAvatarURL: (user) => avatarById.get(user.id) ?? null,
  resolveRole: tierRole,
};
