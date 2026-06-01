import prisma from "@/lib/prisma"
import { PrismaAdapter } from "@auth/prisma-adapter"
import NextAuth, { AuthOptions } from "next-auth"
import GoogleProvider from "next-auth/providers/google";

export const authOptions = {
  adapter : PrismaAdapter(prisma),
  // Configure one or more authentication providers
  session : {
    strategy : "jwt"
  },
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
  ],

  callbacks : {
    async jwt({ token, user} : {[key : string] : any}){
      if(!user) return token;
      const dbUser = await prisma.user.findFirst({
        where : {
          email : user.email
        }
      })
      if(!dbUser){
        throw new Error("no user with this email")
      }

      return {
        ...user,
        id : dbUser.id
      }
    },

    async session({ token, session} : {[key : string] : any}){
      if(token){
        session.user = {
          ...token,
          id : token.id as string
        }
      }

      return session
    }
  }

} satisfies AuthOptions

const handler = NextAuth(authOptions)

export { handler as GET, handler as POST}

