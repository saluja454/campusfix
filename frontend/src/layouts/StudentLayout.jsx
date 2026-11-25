import AppShell from "./AppShell";

const STUDENT_LINKS = [
  { to: "/student/dashboard", label: "Dashboard" },
  { to: "/student/submit-complaint", label: "Submit Complaint" },
  { to: "/student/complaints", label: "My Complaints" },
  { to: "/student/history", label: "Complaint History" },
  { to: "/student/notifications", label: "Notifications" },
];

export default function StudentLayout() {
  return (
    <AppShell
      roleLabel="Student Portal"
      navbarTitle="Student Dashboard"
      links={STUDENT_LINKS}
    />
  );
}
