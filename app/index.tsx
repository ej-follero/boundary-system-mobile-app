import { Redirect } from "expo-router";
import { useSelector } from "react-redux";

export default function Index() {
  const { user, loading } = useSelector((s: { auth: { user: unknown; loading: boolean } }) => s.auth);
  if (loading) return null;
  if (!user) return <Redirect href="/(auth)/login" />;
  const role = (user as { role?: string })?.role;
  if (role === "operator") return <Redirect href="/(operator)/fleet" />;
  return <Redirect href="/(driver)" />;
}
