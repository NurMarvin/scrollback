import type {
  APIActionRowComponent,
  APIButtonComponentWithCustomId,
  APICollapsibleComponent,
  APIComponentInCollapsible,
  APIComponentInContainer,
  APIContainerComponent,
  APISeparatorComponent,
  APITextDisplayComponent,
} from "discord-mana";

export const COMPONENTS_V2 = 32_768;

export type ButtonSpec = {
  id: string;
  label: string;
  style: APIButtonComponentWithCustomId["style"];
};

export function textBlock(content: string): APITextDisplayComponent {
  return { type: 10, content };
}

export function divider(): APISeparatorComponent {
  return { type: 14, divider: true, spacing: 1 };
}

export function buttonRow(...specs: ButtonSpec[]): APIActionRowComponent {
  const components = specs.map(({ id, label, style }) => ({
    type: 2 as const,
    custom_id: id,
    label,
    style,
  }));
  return { type: 1, components };
}

export function collapsible(
  label: string,
  components: APIComponentInCollapsible[],
): APICollapsibleComponent {
  return { type: 24, items: [{ label, components }] };
}

export function container(
  accentColor: number | null,
  components: APIComponentInContainer[],
): APIContainerComponent {
  return { type: 17, accent_color: accentColor, components };
}
