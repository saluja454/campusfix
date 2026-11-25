import AppShell from "./AppShell";

const ADMIN_LINKS = [
  { to: "/admin/dashboard", label: "Dashboard" },
  { to: "/admin/pending-verification", label: "Pending Verification" },
  { to: "/admin/complaints", label: "All Complaints" },
  { to: "/admin/assign", label: "Assign Complaints" },
  { to: "/admin/staff", label: "Staff Management" },
  { to: "/admin/students", label: "Student Management" },
  { to: "/admin/analytics", label: "Analytics" },
];

export default function AdminLayout() {
  return (
    <AppShell
      roleLabel="Admin / HOD Portal"
      navbarTitle="Administrator Console"
      links={ADMIN_LINKS}
    />
  );
}
