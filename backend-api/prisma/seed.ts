import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  // Create Super Admin
  const superAdmin = await prisma.user.upsert({
    where: { email: 'superadmin@biztrack.ai' },
    update: {},
    create: {
      email: 'superadmin@biztrack.ai',
      password: await bcrypt.hash('SuperAdmin123!', 10),
      firstName: 'Super',
      lastName: 'Admin',
      role: 'SUPER_ADMIN',
      isActive: true,
      emailVerified: true,
    },
  });

  // Create Demo Company
  const company = await prisma.company.upsert({
    where: { slug: 'pharmacy-demo' },
    update: {},
    create: {
      name: 'Pharmacie Demo',
      slug: 'pharmacy-demo',
      email: 'contact@pharmacy.demo',
      phone: '+22912345678',
      address: 'Cotonou, Benin',
      country: 'BJ',
      city: 'Cotonou',
      isActive: true,
      primaryColor: '#3B82F6',
      secondaryColor: '#8B5CF6',
      features: {
        create: {
          dashboard: true,
          aiModules: true,
          alerts: true,
          reports: true,
          payments: true,
          export: true,
        },
      },
      subscription: {
        create: {
          status: 'TRIAL',
          planType: 'monthly',
          modules: {
            stock_prediction: true,
            inventory_optimization: true,
            fraud_detection: true,
            ai_chat: true,
          },
          pricePerModule: {
            stock_prediction: 5000,
            inventory_optimization: 5000,
            fraud_detection: 3000,
            ai_chat: 2000,
          },
          trialStartDate: new Date(),
          trialEndDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
          trialDuration: 14,
        },
      },
    },
  });

  // Create Company Owner
  const owner = await prisma.user.upsert({
    where: { email: 'owner@pharmacy.demo' },
    update: {},
    create: {
      email: 'owner@pharmacy.demo',
      password: await bcrypt.hash('Owner123!', 10),
      firstName: 'Company',
      lastName: 'Owner',
      role: 'COMPANY_OWNER',
      companyId: company.id,
      isActive: true,
      emailVerified: true,
    },
  });

  // Create Staff User
  const staff = await prisma.user.upsert({
    where: { email: 'staff@pharmacy.demo' },
    update: {},
    create: {
      email: 'staff@pharmacy.demo',
      password: await bcrypt.hash('Staff123!', 10),
      firstName: 'Staff',
      lastName: 'User',
      role: 'STAFF',
      companyId: company.id,
      isActive: true,
      emailVerified: true,
    },
  });

  // Create Sample Products
  const products = [
    {
      name: 'Paracétamol 500mg',
      code: 'PAR-500',
      category: 'Médicaments',
      purchasePrice: 500,
      sellingPrice: 750,
      currentStock: 100,
      minStock: 20,
      unit: 'boîte',
    },
    {
      name: 'Amoxicilline 500mg',
      code: 'AMO-500',
      category: 'Médicaments',
      purchasePrice: 1200,
      sellingPrice: 1800,
      currentStock: 50,
      minStock: 15,
      unit: 'boîte',
    },
    {
      name: 'Vitamine C',
      code: 'VIT-C',
      category: 'Compléments',
      purchasePrice: 800,
      sellingPrice: 1200,
      currentStock: 30,
      minStock: 10,
      unit: 'boîte',
    },
  ];

  for (const product of products) {
    await prisma.product.create({
      data: {
        ...product,
        companyId: company.id,
      },
    });
  }

  console.log('✅ Seed data created successfully!');
  console.log('Super Admin:', superAdmin.email);
  console.log('Company:', company.name);
  console.log('Owner:', owner.email);
  console.log('Staff:', staff.email);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
