"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import {
  GraduationCap,
  Building2,
  Users,
  UserCircle,
  ShieldCheck,
  ArrowRight,
  Loader2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

interface RoleOption {
  id: string;
  icon: any;
  title: string;
  description: string;
  route: string;
  color: string;
}

export default function DashboardSelector() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [selectedRole, setSelectedRole] = useState<string | null>(null);

  const roleOptions: RoleOption[] = [
    {
      id: "student",
      icon: GraduationCap,
      title: "Student Dashboard",
      description: "Take tests, track progress & improve scores.",
      route: "/dashboard/student",
      color: "bg-emerald-500"
    },
    {
      id: "institute_owner",
      icon: Building2,
      title: "Institute Admin",
      description: "Manage batches, students & branding.",
      route: "/dashboard/institute",
      color: "bg-indigo-500"
    },
    {
      id: "teacher",
      icon: Users,
      title: "Teacher Portal",
      description: "Monitor batch performance & mentor students.",
      route: "/dashboard/teacher",
      color: "bg-orange-500"
    },
    {
      id: "parent",
      icon: UserCircle,
      title: "Parent Portal",
      description: "View child's progress & monthly reports.",
      route: "/dashboard/parent",
      color: "bg-rose-500"
    },
    {
      id: "admin",
      icon: ShieldCheck,
      title: "Super Admin",
      description: "Global platform management.",
      route: "/dashboard/admin",
      color: "bg-slate-900"
    }
  ];

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    } else if (status === "authenticated") {
      const userRoles = (session?.user as any)?.roles || ["student"];

      // If user has only one role, auto-redirect
      if (userRoles.length === 1) {
        const role = userRoles[0];
        const option = roleOptions.find(o => o.id === role);
        if (option) {
          router.push(option.route);
        }
      }
    }
  }, [status, session, router]);

  if (status === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const userRoles = (session?.user as any)?.roles || ["student"];
  const availableOptions = roleOptions.filter(o => userRoles.includes(o.id));

  const handleRoleSelect = (route: string) => {
    setSelectedRole(route);
    router.push(route);
  };

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-black text-slate-900 tracking-tight mb-4">
            Welcome back, <span className="text-emerald-600">{session?.user?.name || "User"}</span>!
          </h1>
          <p className="text-lg text-slate-600">
            Select a dashboard to continue your session.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {availableOptions.map((option) => (
            <Card
              key={option.id}
              className={`group hover:shadow-xl transition-all border-2 cursor-pointer ${
                selectedRole === option.route ? "border-emerald-500 ring-2 ring-emerald-500/20" : "border-transparent"
              }`}
              onClick={() => handleRoleSelect(option.route)}
            >
              <CardHeader className="flex flex-row items-center gap-4 space-y-0">
                <div className={`w-12 h-12 ${option.color} rounded-2xl flex items-center justify-center text-white shadow-lg`}>
                  <option.icon className="h-6 w-6" />
                </div>
                <div className="flex-1">
                  <CardTitle className="text-xl font-bold tracking-tight">{option.title}</CardTitle>
                  <CardDescription className="text-slate-500">{option.description}</CardDescription>
                </div>
                <ArrowRight className="h-5 w-5 text-slate-300 group-hover:text-emerald-500 transition-colors" />
              </CardHeader>
            </Card>
          ))}
        </div>

        {userRoles.includes("admin") && (
          <div className="mt-12 p-4 bg-slate-900 rounded-2xl text-white flex items-center justify-center gap-2">
            <ShieldCheck className="h-5 w-5 text-emerald-400" />
            <span className="text-sm font-medium">Super Admin access is enabled for this account.</span>
          </div>
        )}
      </div>
    </div>
  );
}
