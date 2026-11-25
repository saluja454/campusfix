import AppShell from "./AppShell";

const STAFF_LINKS = [
  { to: "/staff/dashboard", label: "Dashboard" },
  { to: "/staff/complaints", label: "Assigned Complaints" },
  { to: "/staff/resolution", label: "Resolution Update" },
  { to: "/staff/notifications", label: "Notifications" },
];

export default function StaffLayout() {
  return (
    <AppShell
      roleLabel="Staff Portal"
      navbarTitle="Staff Workspace"
      links={STAFF_LINKS}
    />
  );
}
