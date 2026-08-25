"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import Card from "@/components/ui/Card";
import Image from "next/image";
import Button from "@/components/ui/Button";
import FormField from "@/components/ui/FormField";
import Input from "@/components/ui/Input";
import Loading from "@/components/ui/Loading";

interface EditProductFormProps {
  product: {
    id: number;
    name: string;
    price: number;
    image: string;
    description: string;
    category: string;
    stock: number;
  };
}

export default function EditProductForm({
  product,
}: EditProductFormProps) {
  const router = useRouter();

  const [name, setName] = useState(product.name);
  const [price, setPrice] = useState(product.price.toString());
  const [image, setImage] = useState(product.image);
  const [description, setDescription] = useState(product.description);
  const [category, setCategory] = useState(product.category);
  const [stock, setStock] = useState(product.stock.toString());

  const [uploading, setUploading] = useState(false);

  async function handleImageUpload(
    e: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = e.target.files?.[0];

    if (!file) return;

    const formData = new FormData();

    formData.append("file", file);

    setUploading(true);

    try {
      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error();
      }

      setImage(data.imageUrl);
    } catch {
      toast.error("Image upload failed.");
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(
    e: React.FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();

    const response = await fetch(
      `/api/products/${product.id}`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name,
          price: Number(price),
          image,
          description,
          category,
          stock: Number(stock),
        }),
      }
    );

    if (!response.ok) {
      toast.error("Failed to update product.");
      return;
    }

    toast.success("Product updated successfully.");

    router.push("/admin/products");
    router.refresh();
  }

  async function handleDelete() {
    const confirmed = window.confirm(
      "Are you sure you want to delete this product?"
    );

    if (!confirmed) return;

    const response = await fetch(
      `/api/products/${product.id}`,
      {
        method: "DELETE",
      }
    );

    if (!response.ok) {
      toast.error("Failed to delete product.");
      return;
    }

    toast.success("Product deleted successfully.");

    router.push("/admin/products");
    router.refresh();
  }

  return (
    <Card>
      <form
        onSubmit={handleSubmit}
        className="space-y-6"
      >
        <FormField label="Product Name">
          <Input
            value={name}
            onChange={(e) =>
              setName(e.target.value)
            }
            required
          />
        </FormField>

        <FormField label="Price">
          <Input
            type="number"
            value={price}
            onChange={(e) =>
              setPrice(e.target.value)
            }
            required
          />
        </FormField>

        <FormField label="Category">
          <Input
            value={category}
            onChange={(e) =>
              setCategory(e.target.value)
            }
            required
          />
        </FormField>

        <FormField label="Stock Quantity">
          <Input
            type="number"
            value={stock}
            onChange={(e) =>
              setStock(e.target.value)
            }
            required
          />
        </FormField>

        <FormField label="Description">
          <textarea
            value={description}
            onChange={(e) =>
              setDescription(e.target.value)
            }
            className="min-h-40 w-full rounded-xl border border-gray-300 p-4 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
        </FormField>

        <FormField label="Upload Image">
          <Input
            type="file"
            accept="image/*"
            onChange={handleImageUpload}
          />
        </FormField>

        {uploading && (
          <Loading message="Uploading image..." />
        )}

        {image && (
          <Card className="space-y-4">
            <div className="relative h-56 w-full rounded-xl overflow-hidden">
              <Image
                src={image}
                alt="Preview"
                fill
                className="object-cover"
                sizes="(max-width: 768px) 100vw, 400px"
              />
            </div>

            <Input
              value={image}
              readOnly
            />
          </Card>
        )}

        <div className="flex flex-wrap gap-4">
          <Button
            type="submit"
            variant="success"
          >
            Update Product
          </Button>

          <Button
            type="button"
            variant="danger"
            onClick={handleDelete}
          >
            Delete Product
          </Button>
        </div>
      </form>
    </Card>
  );
}