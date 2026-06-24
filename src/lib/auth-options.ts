import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { PrismaAdapter } from "@next-auth/prisma-adapter";
import { db } from "@/lib/db";
import bcrypt from "bcryptjs";

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(db as any),
  providers: [
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error("Missing credentials. Please enter your email and password.");
        }

        try {
          const user = await db.user.findUnique({
            where: { email: credentials.email }
          });

          if (!user) {
             console.error("[AUTH] No user found with email:", credentials.email);
             throw new Error("No account found with this email. Please register first.");
          }

          if (!user.password) {
             console.error("[AUTH] User has no password (perhaps OAuth only?):", credentials.email);
             throw new Error("This account is registered with Google. Please use Google Sign-in.");
          }

          const isCorrectPassword = await bcrypt.compare(
            credentials.password,
            user.password
          );

          if (!isCorrectPassword) {
            console.error("[AUTH] Incorrect password for:", credentials.email);
            throw new Error("Incorrect password. Please try again.");
          }

          return user;
        } catch (error: any) {
          console.error("[AUTH] Authorize error:", error);
          // If it's one of our thrown errors, propagate it
          if (error instanceof Error && !error.message.includes("database")) {
             throw error;
          }
          throw new Error("Login failed due to a database connection issue. Please try again in a moment.");
        }
      }
    })
  ],
  pages: {
    signIn: "/login",
    error: "/login", // Redirect to login on error
  },
  session: {
    strategy: "jwt",
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = (user as any).role;
        token.id = user.id;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as any).role = token.role;
        (session.user as any).id = token.id;
      }
      return session;
    }
  },
  secret: process.env.NEXTAUTH_SECRET || "development-secret",
};
