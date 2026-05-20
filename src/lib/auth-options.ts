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
  if (isProduction && !isBuildPhase) {
    console.warn("[AUTH] Google provider disabled. Missing GOOGLE_CLIENT_ID and/or GOOGLE_CLIENT_SECRET.");
  }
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
        const user = await db.user.findUnique({
          where: { email: credentials.email },
        });

        if (!user || !user.password) {
          console.log("[AUTH] User not found or missing password for:", credentials.email);
          return null;
        }

        const isCorrectPassword = await bcrypt.compare(credentials.password, user.password);

        if (!isCorrectPassword) {
          console.log("[AUTH] Password mismatch for:", credentials.email);
          return null;
        }

        return user;
      } catch (error: any) {
        const message = error?.message || "Unknown error";
        console.error("[AUTH] Credentials authorize failed:", message);
        // Handle the Prisma P2023 error or connection issues gracefully
        if (message.includes("Inconsistent column data") || message.includes("Can't reach database")) {
           throw new Error("AuthServiceUnavailable");
        }
        throw new Error("CredentialsSignin");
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
  events: {
    async signIn({ user, account }) {
      if (user?.id && account?.provider) {
        try {
          await db.user.update({
            where: { id: user.id },
            data: { lastLoginProvider: account.provider },
          });
        } catch (error) {
          console.error("[AUTH] Failed to update lastLoginProvider:", error);
        }
      }
    },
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
