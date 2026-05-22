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
      console.log("[AUTH] Authorize attempt for email:", credentials?.email);
      
      if (!credentials?.email || !credentials?.password) {
        console.error("[AUTH] Missing email or password");
        throw new Error("Invalid credentials");
      }

      try {
        const user = await (db as any).user.findUnique({
          where: { email: credentials.email },
        });

        if (!user) {
          console.warn("[AUTH] User not found:", credentials.email);
          return null;
        }

        if (!user.password) {
          console.warn("[AUTH] User has no password (likely OAuth user):", credentials.email);
          return null;
        }

        const isCorrectPassword = await bcrypt.compare(credentials.password, user.password);

        if (!isCorrectPassword) {
          console.warn("[AUTH] Incorrect password for user:", credentials.email);
          return null;
        }

        console.log("[AUTH] Authorize successful for user:", credentials.email);
        return user;
      } catch (error: any) {
        const message = error?.message || "Unknown error";
        console.error("[AUTH] Credentials authorize failed:", message, error);
        throw new Error("AuthServiceUnavailable");
      }
    },
  })
);

const authSecret = process.env.NEXTAUTH_SECRET?.trim() || process.env.JWT_SECRET?.trim();

if (isProduction && !isBuildPhase && !authSecret) {
  console.error("[AUTH] CRITICAL: NEXTAUTH_SECRET (or JWT_SECRET) is missing in production!");
}

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(db as any),
  providers,
  pages: {
    signIn: "/login",
    error: "/login", // Redirect to login on error
  },
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  callbacks: {
    async jwt({ token, user, trigger, session }) {
      if (user) {
        token.role = (user as any).role;
        token.roles = (user as any).roles || ["student"];
        token.id = user.id;
        token.primaryInstituteId = (user as any).primaryInstituteId;
      }
      
      // Handle session updates
      if (trigger === "update" && session) {
        return { ...token, ...session.user };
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
  secret: authSecret,
  debug: process.env.NODE_ENV === "development",
};
