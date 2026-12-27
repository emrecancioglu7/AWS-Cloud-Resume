import { describe, expect, it } from "vitest";
import * as en from "./content.en";
import * as tr from "./content.tr";
import { isUsed, skillUses } from "./skillUses";

const usesOf = (skill: string) => {
  const area = en.skillCategories.findIndex(({ skills }) => (skills as readonly string[]).includes(skill));
  return skillUses[area][(en.skillCategories[area].skills as readonly string[]).indexOf(skill)];
};

describe("where a skill was used", () => {
  it("comes from the resume text only", () => {
    expect(usesOf("Kafka").jobs).toEqual([1]);
    expect(usesOf("Predictive Maintenance").jobs).toEqual([0]);
    expect(usesOf("MQTT")).toMatchObject({ jobs: [1], papers: [1], topic: "mqtt" });
    expect(isUsed(usesOf("Grafana"))).toBe(false);
  });

  it("both languages list the same skills in the same order, and feature some of them", () => {
    expect(tr.skillCategories.map((c) => c.skills.length)).toEqual(en.skillCategories.map((c) => c.skills.length));
    for (const { skillCategories } of [en, tr]) {
      for (const area of skillCategories) {
        if (!("featured" in area)) continue;
        for (const i of area.featured) expect(area.skills[i]).toBeTruthy();
      }
    }
    expect(tr.skillCategories.map((c) => ("featured" in c ? c.featured : null))).toEqual(en.skillCategories.map((c) => ("featured" in c ? c.featured : null)));
  });

  it("every figure on an area is in the resume", () => {
    for (const { skillCategories, experience } of [en, tr]) {
      const resume = experience.flatMap((job) => [...job.bullets]).join(" ");
      for (const area of skillCategories) if ("proof" in area && /\d/.test(area.proof.value)) expect(resume).toContain(area.proof.value);
    }
  });
});
