import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { redirect } from "next/navigation";

export async function checkRole(requiredRole: string | string[]) {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect("/login");
  }

  const userRoles = (session.user as any).roles || ["student"];
  const requiredRoles = Array.isArray(requiredRole) ? requiredRole : [requiredRole];

  const hasRole = requiredRoles.some(r => userRoles.includes(r));

  if (!hasRole) {
    redirect("/dashboard-selector");
  }

  return session;
}
