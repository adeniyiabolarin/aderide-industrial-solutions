"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import ImageResources from "@/components/ImageResources";

import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import FormField from "@/components/ui/FormField";
import Input from "@/components/ui/Input";
import Loading from "@/components/ui/Loading";
import SectionTitle from "@/components/ui/SectionTitle";

export default function AddProductPage() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [image, setImage] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [stock, setStock] = useState("");

  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  async function handleImageUpload(
    e: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.warning("Please select a valid image.");
      return;
    }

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
        throw new Error(data.message ?? "Upload failed.");
      }

      if (!data.imageUrl) {
        throw new Error(
          "Cloudinary did not return an image URL."
        );
      }

      setImage(data.imageUrl);
    } catch (error) {
      if (error instanceof Error) {
        toast.error(error.message);
      } else {
        toast.error("Image upload failed.");
      }
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(
    e: React.FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();

    if (uploading) {
      toast.warning(
        "Please wait until the image upload finishes."
      );
      return;
    }

    setSaving(true);

    try {
      const response = await fetch("/api/products", {
        method: "POST",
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
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message ?? "Failed to add product."
        );
      }

      router.push("/admin/products");
      router.refresh();
    } catch (error) {
      if (error instanceof Error) {
        toast.error(error.message);
      } else {
        toast.error("Something went wrong.");
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <SectionTitle
        title="Add Product"
        subtitle="Create a new product for your online store."
        className="text-slate-900"
      />

      <Card className="border-slate-200 bg-white shadow-sm">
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
              placeholder="Product name"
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
              placeholder="Price"
              required
            />
          </FormField>

          <FormField label="Category">
            <Input
              value={category}
              onChange={(e) =>
                setCategory(e.target.value)
              }
              placeholder="Category"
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
              placeholder="Available stock"
              required
            />
          </FormField>

          <FormField label="Description">
            <textarea
              value={description}
              onChange={(e) =>
                setDescription(e.target.value)
              }
              placeholder="Product description"
              required
              className="min-h-40 w-full rounded-xl border border-slate-300 bg-slate-50 p-4 text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
            />
          </FormField>

          <ImageResources />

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
              <div className="relative h-56 w-full">
                <Image
                  src={image}
                  alt="Preview"
                  fill
                  className="rounded-xl object-cover"
                />
              </div>

              <Input
                value={image}
                readOnly
              />
            </Card>
          )}

          {(saving || uploading) && (
            <Loading
              message={
                saving
                  ? "Saving product..."
                  : "Uploading image..."
              }
            />
          )}

          <Button
            type="submit"
            variant="primary"
            className="min-h-12 w-full"
            disabled={uploading || saving}
          >
            {saving ? "Saving..." : "Add Product"}
          </Button>
        </form>
      </Card>
    </main>
  );
}