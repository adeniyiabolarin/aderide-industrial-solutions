import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import path from "path";
import cloudinary from "../src/lib/cloudinary";

const prisma = new PrismaClient();

async function uploadSeedImage(fileName: string) {
  const filePath = path.join(
    process.cwd(),
    "prisma",
    "seed-images",
    fileName
  );

  const publicId = path.parse(fileName).name;

  const result = await cloudinary.uploader.upload(filePath, {
    folder: "my-store",
    public_id: publicId,
    overwrite: true,
  });

  return result.secure_url;
}

async function main() {
  console.log("🌱 Starting database seed...");

  // ==========================
  // Create Admin
  // ==========================

  const adminEmail = "admin@mystore.com";

  const existingAdmin = await prisma.user.findUnique({
    where: {
      email: adminEmail,
    },
  });

  if (!existingAdmin) {
    const hashedPassword = await bcrypt.hash(
      "Admin123!",
      10
    );

    await prisma.user.create({
      data: {
        name: "Administrator",
        email: adminEmail,
        password: hashedPassword,
        role: "ADMIN",
      },
    });

    console.log("✅ Admin account created.");
  } else {
    console.log("ℹ️ Admin already exists.");
  }

  // ==========================
  // Products
  // ==========================

  const products = [
    {
      name: "MacBook Pro M4",
      price: 2300000,
      imageFile: "macbook-pro.jpg",
      description: "Apple MacBook Pro M4 16-inch",
      category: "Laptops",
      stock: 10,
    },
    {
      name: "MacBook Air M3",
      price: 1250000,
      imageFile: "macbook-air.jpg",
      description: "Apple MacBook Air M3 13-inch",
      category: "Laptops",
      stock: 15,
    },
    {
      name: "Dell XPS 15",
      price: 1850000,
      imageFile: "dell-xps.jpg",
      description: "Dell XPS 15 Intel Core Ultra",
      category: "Laptops",
      stock: 8,
    },
    {
      name: "HP Spectre x360",
      price: 1650000,
      imageFile: "hp-spectre.jpg",
      description: "HP Spectre x360 OLED",
      category: "Laptops",
      stock: 7,
    },
    {
      name: "Lenovo ThinkPad X1 Carbon",
      price: 1750000,
      imageFile: "thinkpad-x1.jpg",
      description: "Lenovo ThinkPad X1 Carbon Gen 13",
      category: "Laptops",
      stock: 6,
    },
    {
      name: "iPhone 17 Pro",
      price: 2100000,
      imageFile: "iphone17pro.jpg",
      description: "Apple iPhone 17 Pro 256GB",
      category: "Phones",
      stock: 20,
    },
    {
      name: "Samsung Galaxy S25 Ultra",
      price: 1850000,
      imageFile: "galaxy-s25.jpg",
      description: "Samsung Galaxy S25 Ultra",
      category: "Phones",
      stock: 18,
    },
    {
      name: "Sony WH-1000XM6",
      price: 480000,
      imageFile: "sony-headphones.jpg",
      description: "Noise Cancelling Headphones",
      category: "Accessories",
      stock: 25,
    },
    {
      name: "Apple AirPods Pro",
      price: 420000,
      imageFile: "airpods-pro.jpg",
      description: "Apple AirPods Pro (2nd Gen)",
      category: "Accessories",
      stock: 30,
    },
    {
      name: "Logitech MX Master 3S",
      price: 150000,
      imageFile: "mx-master.jpg",
      description: "Professional Wireless Mouse",
      category: "Accessories",
      stock: 40,
    },
  ];

  for (const product of products) {
    const existingProduct =
      await prisma.product.findFirst({
        where: {
          name: product.name,
        },
      });

    // ==========================
    // Product does not exist
    // ==========================

    if (!existingProduct) {
      console.log(
        `☁️ Uploading ${product.imageFile} to Cloudinary...`
      );

      const imageUrl = await uploadSeedImage(
        product.imageFile
      );

      await prisma.product.create({
        data: {
          name: product.name,
          price: product.price,
          image: imageUrl,
          description: product.description,
          category: product.category,
          stock: product.stock,
        },
      });

      console.log(
        `✅ ${product.name} added.`
      );

      continue;
    }

    // ==========================
    // Product already has image
    // ==========================

    if (existingProduct.image) {
      console.log(
        `ℹ️ ${product.name} already has an image. Skipping upload.`
      );

      continue;
    }

    // ==========================
    // Product exists without image
    // ==========================

    console.log(
      `☁️ ${product.name} has no image. Uploading...`
    );

    const imageUrl = await uploadSeedImage(
      product.imageFile
    );

    await prisma.product.update({
      where: {
        id: existingProduct.id,
      },
      data: {
        image: imageUrl,
      },
    });

    console.log(
      `🖼️ ${product.name} image added.`
    );
  }

  console.log(
    "🎉 Database seeded successfully."
  );
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });