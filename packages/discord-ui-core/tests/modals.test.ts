import { ComponentType } from "discord-api-types/v10";
import { describe, expect, it } from "vitest";
import { collectModalValues } from "../src";
import { fromDiscordModal } from "../src/discord-api";

const modal = fromDiscordModal({
  custom_id: "confess",
  title: "Se confier",
  components: [
    {
      type: ComponentType.Label,
      label: "Ton message",
      component: { type: ComponentType.TextInput, custom_id: "content", style: 2 },
    },
    {
      type: ComponentType.Label,
      label: "Ce que tu attends",
      component: {
        type: ComponentType.RadioGroup,
        custom_id: "replies",
        options: [
          { label: "Un avis", value: "open", default: true },
          { label: "Rien", value: "closed" },
        ],
      },
    },
    {
      type: ComponentType.Label,
      label: "Sensible",
      description: "Replie ton texte",
      component: { type: ComponentType.Checkbox, custom_id: "sensitive" },
    },
    {
      type: ComponentType.Label,
      label: "Sujet",
      component: {
        type: ComponentType.StringSelect,
        custom_id: "topic",
        options: [
          { label: "A", value: "a", default: true },
        ],
      },
    },
  ],
});

describe("modals", () => {
  it("collects native fields and select defaults", () => {
    const data = new FormData();
    data.append("content", "salut");
    data.append("replies", "closed");
    expect(collectModalValues(modal, data)).toEqual({
      content: ["salut"],
      replies: ["closed"],
      sensitive: [],
      topic: ["a"],
    });
  });
});
