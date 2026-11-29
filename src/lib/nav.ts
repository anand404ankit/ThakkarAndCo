export type NavItem = { href: string; label: string; description: string };

export const navItems: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", description: "Overview of firm activity" },
  { href: "/clients", label: "Clients", description: "Onboard and manage clients" },
  { href: "/tickets", label: "Tickets", description: "Track client requests and work items" },
  { href: "/itr", label: "ITR", description: "Income Tax Return filings and portal connectivity" },
  { href: "/gst", label: "GST", description: "GST registrations and returns" },
];
