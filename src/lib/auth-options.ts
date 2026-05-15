import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";
import { PrismaAdapter } from "@next-auth/prisma-adapter";
import { db } from "@/lib/db";
import bcrypt from "bcryptjs";

const isProduction = process.env.NODE_ENV === "production";
const isBuildPhase = process.env.NEXT_PHASE === "phase-production-build";
const googleClientId = process.env.GOOGLE_CLIENT_ID?.trim();
const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim();

const providers = [] as NextAuthOptions["providers"];

if (googleClientId && googleClientSecret) {
  providers.push(
    GoogleProvider({
      clientId: googleClientId,
      clientSecret: googleClientSecret,
      allowDangerousEmailAccountLinking: true,
    })
  );
} else {
  console.warn("[AUTH] Google provider disabled. Missing GOOGLE_CLIENT_ID and/or GOOGLE_CLIENT_SECRET.");
}

providers.push(
  CredentialsProvider({
    name: "credentials",
    credentials: {
      email: { label: "Email", type: "email" },
      password: { label: "Password", type: "password" },
    },
    async authorize(credentials) {
      if (!credentials?.email || !credentials?.password) {
        throw new Error("Invalid credentials");
      }

      try {
        const user = await (db as any).user.findUnique({
          where: { email: credentials.email },
        });

        if (!user || !user.password) {
          throw new Error("Invalid credentials");
        }

        const isCorrectPassword = await bcrypt.compare(credentials.password, user.password);

        if (!isCorrectPassword) {
          throw new Error("Invalid credentials");
        }

        return user;
      } catch (error: any) {
        const message = error?.message || "Unknown error";

        if (message === "Invalid credentials") {
          throw error;
        }

        console.error("[AUTH] Credentials authorize failed:", message);
        throw new Error("Authentication service temporarily unavailable");
      }
    },
  })
);

const authSecret = process.env.NEXTAUTH_SECRET?.trim() || process.env.JWT_SECRET?.trim();

if (isProduction && !isBuildPhase && !authSecret) {
  throw new Error("[AUTH] NEXTAUTH_SECRET (or JWT_SECRET) is required in production.");
}

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(db as any),
  providers,
  pages: {
    signIn: "/login",
  },
  session: {
    strategy: "jwt",
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = (user as any).role;
        token.roles = (user as any).roles || ["student"];
        token.id = user.id;
        token.primaryInstituteId = (user as any).primaryInstituteId;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as any).role = token.role;
        (session.user as any).roles = token.roles;
        (session.user as any).id = token.id;
        (session.user as any).primaryInstituteId = token.primaryInstituteId;
      }
      return session;
    },
  },
  secret: authSecret || "build-time-placeholder-secret",
};
