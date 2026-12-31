export type ModuleNavigationIcon = "rainDrop" | "report";

export interface ModuleNavigationLink {
  label: string;
  href: string;
  icon?: ModuleNavigationIcon;
}

export interface AppModule {
  id: string;
  name: string;
  description: string;
  dashboardPath: string;
  icon: ModuleNavigationIcon;
  links: ModuleNavigationLink[];
}

export const MODULES: AppModule[] = [
  {
    id: "chhath_puja",
    name: "Chhath Puja",
    description:
      "Manage ghats, inspections, and readiness reports for Chhath Puja.",
    dashboardPath: "/modules/chhath-puja/dashboard",
    icon: "rainDrop",
    links: [
      { label: "Dashboard", href: "/modules/chhath-puja/dashboard" },
      { label: "Ghats", href: "/ghats", icon: "rainDrop" },
      {
        label: "Action Taken Report",
        href: "/reports",
        icon: "report",
      },
    ],
  },
  {
    id: "judicial_munsikhana",
    name: "Judicial Munsikhana",
    description:
      "Manage Judicial Munsikhana work in its own service workspace.",
    dashboardPath: "/modules/judicial-munsikhana/dashboard",
    icon: "report",
    links: [
      {
        label: "Dashboard",
        href: "/modules/judicial-munsikhana/dashboard",
      },
    ],
  },
];
