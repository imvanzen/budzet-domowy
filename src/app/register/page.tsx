import { redirect } from "next/navigation";
import { AuthForm } from "@/components/auth/AuthForm";
import { getUserId } from "@/lib/auth";

export default async function RegisterPage() {
  if (await getUserId()) redirect("/");
  return <AuthForm mode="register" />;
}
