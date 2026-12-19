import type { Bank, HistoryEvent, Pack, PackFile } from "@/shared/bank/bankTypes";

const packFiles = import.meta.glob<PackFile>("./packs/*.json", { import: "default" });

function channelNameOf(packName: string): string {
  return packName
    .toLowerCase()
    .replaceAll("&", "and")
    .replaceAll(/[^a-z0-9]+/g, "-");
}

function packIdOf(path: string): string {
  return path.replace(/^.*\//, "").replace(/\.json$/, "");
}

export function buildBank(files: ReadonlyArray<[string, PackFile]>): Bank {
  const packs: Pack[] = files
    .map(([path, file]) => {
      const id = packIdOf(path);
      return {
        id,
        name: file.pack,
        channel: channelNameOf(file.pack),
        prompts: file.prompts.map((prompt) => ({
          ...prompt,
          id: `${id}/${prompt.id}`,
          packId: id,
          packName: file.pack,
        })),
      };
    })
    .toSorted((left, right) => left.name.localeCompare(right.name));
  const prompts = new Map(
    packs.flatMap((pack) => pack.prompts.map((prompt) => [prompt.id, prompt])),
  );
  return { packs, prompts };
}

export async function loadBank(): Promise<Bank> {
  const files = await Promise.all(
    Object.entries(packFiles).map(
      async ([path, load]) => [path, await load()] as [string, PackFile],
    ),
  );
  return buildBank(files);
}

export async function loadTimeline(): Promise<HistoryEvent[]> {
  const timeline = await import("./timeline.json");
  return (timeline.default.events as HistoryEvent[]).toSorted((left, right) =>
    left.date.localeCompare(right.date),
  );
}
