import { redirect } from "next/navigation";
import { AuthForm } from "@/components/auth/AuthForm";
import { getUserId } from "@/lib/auth";

export default async function LoginPage() {
  if (await getUserId()) redirect("/");
  return <AuthForm mode="login" />;
}
