import { Product } from "@/types/product";

export const products: Product[] = [
  {
    id: 1,
    name: "Laptop",
    price: 450000,
    image: "/laptop.jpg",
    description:
      "A high-performance laptop for all your computing needs.",
    category: "Laptops",
    stock: 15,
  },
  {
    id: 2,
    name: "Phone",
    price: 250000,
    image: "/phone.jpg",
    description:
      "A sleek smartphone with the latest features and technology.",
    category: "Phones",
    stock: 10,
  },
  {
    id: 3,
    name: "Headphones",
    price: 35000,
    image: "/headphone.jpg",
    description:
      "Noise-cancelling headphones for an immersive audio experience.",
    category: "Accessories",
    stock: 25,
  },
];

export function getProductById(id: number) {
  return products.find((product) => product.id === id);
}