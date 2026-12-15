/// <reference types="vite/client" />
import { catalog as examples } from "./catalog.example";

const sample = {
  profile: {
    Name: "Explorer", Age: 0, Birthday: "", Career: "", Competitiveness: 0,
    Background: "", Preferences: "", City: "", Education: "", CGPA: 0,
    Title: "The Ascendant", Timezone: "Asia/Kolkata", Philosophy: "",
    Interests: "", Experience: "", Routine: "", Challenges: "", Motivation: ""
  },
  ambitions: ["Academic target", "Find a role", "Develop analytical skills", "Build a project", "Grow a creator account", "Improve communication", "Practice consistency", "Set an income goal", "Financial independence", "Build strength", "Practice public speaking", "Develop discipline"],
  reviewProjects: ["Research assistant", "Campus tracker", "Video editor", "Engineering project"]
};

// Optional overrides are local files. A clean checkout only loads examples.
const local = import.meta.glob<typeof sample>("./private.ts", {eager: true})["./private.ts"];
const data = import.meta.glob<{catalog: typeof examples}>("./catalog.ts", {eager: true})["./catalog.ts"];
export const {profile, ambitions, reviewProjects} = {...sample, ...local};
export const catalog = data?.catalog ?? examples;
export const noticeName = data ? profile.Name.split(" ")[0] : "{name}";
