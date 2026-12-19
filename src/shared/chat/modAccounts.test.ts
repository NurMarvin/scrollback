import { expect, test } from "vitest";

import { modPersonFor } from "./modAccounts";

test("credits a post to the mod it names first", () => {
  expect(modPersonFor("A day later the **Revenge** fork of Vendetta starts.")?.name).toBe(
    "Revenge",
  );
  expect(modPersonFor("The **Equicord** repository is created, a Vencord fork.")?.name).toBe(
    "Equicord",
  );
});

test("treats a renamed mod as its current account", () => {
  expect(modPersonFor("The **ArmCord** repository is created.")?.name).toBe("Legcord");
});

test("leaves posts that name no known mod unassigned", () => {
  expect(modPersonFor("Discord changes its Terms of Service.")).toBeUndefined();
});
