// The club details the page shows. On thefableclub.com these come from the CMS release;
// this site stands alone, so they live here. Change them here.
export type Social = { label: string; href: string };
export type Club = { name: string; office: string; institution: string; contactEmail: string; socials: Social[] };

const club: Club = {
  name: "The Fable Club",
  office: "Office of Students’ Welfare",
  institution: "VIT Chennai",
  contactEmail: "contact@thefableclub.com",
  socials: [
    { label: "Instagram", href: "https://www.instagram.com/thefableclub.vitc" },
    { label: "LinkedIn", href: "https://www.linkedin.com/company/the-fable-club" },
    { label: "GitHub", href: "https://github.com/The-Fable-Club" },
  ],
};

/** Where teams register (VIT Chennai's EventHub). Used by the page and the 404. */
export const REGISTER_URL = "https://eventhubcc.vit.ac.in/EventHub/";

export async function getContent(): Promise<{ club: Club }> {
  return { club };
}
