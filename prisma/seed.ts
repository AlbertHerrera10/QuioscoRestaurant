import { PrismaClient } from "@/src/generated/prisma/client";
import { categories } from "./data/categories";
import { PrismaPg } from "@prisma/adapter-pg";
import { products } from "./data/products";
import * as bcrypt from 'bcryptjs';


const prisma = new PrismaClient({
    adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL })
});

async function main() {
    try {
        // Seed categories (skip duplicates)
        await prisma.category.createMany({
            data: categories,
            skipDuplicates: true
        })
        
        // Seed products (skip duplicates based on unique constraints if any)
        await prisma.product.createMany({
            data: products,
            skipDuplicates: true
        })
        
        // Seed initial admin user
        // Default credentials: username: admin, password: admin123
        const adminExists = await prisma.admin.findUnique({
            where: { username: 'admin' }
        })
        
        if (!adminExists) {
            const passwordHash = await bcrypt.hash('admin123', 10)
            await prisma.admin.create({
                data: {
                    username: 'admin',
                    passwordHash: passwordHash
                }
            })
            console.log('✓ Initial admin user created')
            console.log('  Username: admin')
            console.log('  Password: admin123')
            console.log('  ⚠️  Please change the password after first login!')
        } else {
            console.log('✓ Admin user already exists')
        }
    } catch (error) {
        console.log(error)
    }
    
}

main()
    .then(async ()=>{
        await prisma.$disconnect();
    })
    .catch(async(e)=>{
        console.log(e)
        await prisma.$disconnect()
        process.exit(1)
    })