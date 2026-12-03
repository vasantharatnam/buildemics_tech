


import { PrismaPg } from "@prisma/adapter-pg"
import { PrismaClient} from "../generated/prisma/client"


function createPrismaClient() {
    
     const connectionString = process.env.DATABASE_URL;

     if (!connectionString) {
          throw new Error("DATABASE_URL is required to connect to PostgreSQL.");
     }

     const adapter  = new PrismaPg({
          connectionString: connectionString,
     });

     return new PrismaClient({
         adapter: adapter,
    });
}


const globalForPrisma = globalThis as  typeof globalThis & {
    prisma?: PrismaClient;
}

export const prisma  = globalForPrisma.prisma ?? createPrismaClient();


if (process.env.NODE_ENV !== "production") {
    globalForPrisma.prisma = prisma;
}