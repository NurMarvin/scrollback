import { EmojiProvider } from "@discord-mana/emoji";
import { AppRoot } from "discord-mana";
import { RouterProvider } from "@tanstack/react-router";

import { router } from "@/routing/router";

export function App() {
  return (
    <AppRoot theme="darker">
      <EmojiProvider set="twemoji">
        <RouterProvider router={router} />
      </EmojiProvider>
    </AppRoot>
  );
}
