import { Prisma, PrismaClient } from "@prisma/client";
import { loadEnvConfig } from "@next/env";
import bcrypt from "bcrypt";

loadEnvConfig(process.cwd());

const prisma = new PrismaClient();

async function main() {
  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD;

  if (!adminEmail || !adminPassword) {
    throw new Error("Set ADMIN_EMAIL and ADMIN_PASSWORD before running the seed.");
  }

  const hashedPassword = await bcrypt.hash(adminPassword, 12);

  await prisma.adminUser.upsert({
    where: { email: adminEmail },
    update: {
      name: "C&G Admin",
      password: hashedPassword,
    },
    create: {
      name: "C&G Admin",
      email: adminEmail,
      password: hashedPassword,
    },
  });

  const settings = [
    { key: "business_name", value: "C&G Classic" },
    { key: "whatsapp_number", value: "233536289911" },
    {
      key: "shop_addresses",
      value: "Madina, Rawlings Circle, Accra",
    },
    { key: "contact_email", value: "concierge@cgclassic.com" },
  ];

  for (const setting of settings) {
    await prisma.setting.upsert({
      where: { key: setting.key },
      update: { value: setting.value },
      create: setting,
    });
  }

  const threePiece = await prisma.category.upsert({
    where: { slug: "three-piece-suits" },
    update: {
      name: "Three-Piece Suits",
      description:
        "Immaculately tailored 3-piece suits featuring jacket, vest, and trousers.",
      image:
        "https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&w=800&q=80",
    },
    create: {
      name: "Three-Piece Suits",
      slug: "three-piece-suits",
      description:
        "Immaculately tailored 3-piece suits featuring jacket, vest, and trousers.",
      image:
        "https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&w=800&q=80",
    },
  });

  await prisma.category.upsert({
    where: { slug: "tuxedos" },
    update: {
      name: "Tuxedos",
      description:
        "Sophisticated black-tie formal wear for galas and elite weddings.",
      image:
        "https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=800&q=80",
    },
    create: {
      name: "Tuxedos",
      slug: "tuxedos",
      description:
        "Sophisticated black-tie formal wear for galas and elite weddings.",
      image:
        "https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=800&q=80",
    },
  });

  const productData = {
    name: "The Executive Royal Three-Piece Suit",
    slug: "the-executive-royal-three-piece-suit",
    garmentType: "Three-Piece Suit",
    description:
      "Handcrafted from Italian wool blend fabric, designed for the discerning gentleman who commands the boardroom.",
    priceGhs: new Prisma.Decimal("2850.00"),
    categoryId: threePiece.id,
    isFeatured: true,
    isNew: true,
  };

  await prisma.product.upsert({
    where: { slug: productData.slug },
    update: productData,
    create: {
      ...productData,
      colors: {
        create: [{ name: "Navy Blue" }, { name: "Charcoal Black" }],
      },
      sizes: {
        create: [
          { name: "38" },
          { name: "40" },
          { name: "42" },
          { name: "44" },
          { name: "46" },
        ],
      },
      images: {
        create: [
          {
            url: "https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&w=1000&q=80",
            isMain: true,
          },
          {
            url: "https://images.unsplash.com/photo-1617137984095-74e4e5e3613f?auto=format&fit=crop&w=1000&q=80",
            isMain: false,
          },
        ],
      },
    },
  });

  console.log("Database seeded successfully.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
