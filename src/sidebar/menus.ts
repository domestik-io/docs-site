import { ciMenu } from "../../docs-content/fr/ci/menu";
import { menuSchema, type Menu } from "./menu-schema";

export interface DomainMenu {
  domain: string;
  menu: Menu;
}

/** One menu per domain, each written in docs-content next to its pages. */
export const domainMenus: readonly DomainMenu[] = [
  { domain: "ci", menu: menuSchema.parse(ciMenu) },
];
