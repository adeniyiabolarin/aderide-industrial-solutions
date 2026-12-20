"use client";

import Image from "next/image";
import { useState } from "react";

import QuantitySelector from "./QuantitySelector";

import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";

import { useCart } from "@/context/CartContext";

import { Product } from "@/types/product";

import { formatCurrency } from "@/lib/formatCurrency";
import { SITE } from "@/lib/site";

interface ProductDetailsClientProps {
  product: Product;
}

export default function ProductDetailsClient({ product }: ProductDetailsClientProps) {
  const [quantity, setQuantity] = useState(1);
  const [statusMessage, setStatusMessage] = useState("");

  const { addToCart } = useCart();

  const inStock = product.stock > 0;
  const imageSrc = product.image || "/placeholder-product.png";

  function handleAddToCart() {
    if (!inStock) return;

    addToCart({
      id: product.id,
      name: product.name,
      price: product.price,
      quantity,
    });
  }

  async function handleCopyStatusLink() {
    const productStatusUrl = `${SITE.siteUrl}/products/${product.id}?source=whatsapp-status`;

    try {
      await navigator.clipboard.writeText(productStatusUrl);
      setStatusMessage("WhatsApp Status link copied.");
    } catch {
      setStatusMessage("Unable to copy link. Please copy the product URL manually.");
    }
  }

  function handleAskOnWhatsApp() {
    const productUrl = `${SITE.siteUrl}/products/${product.id}`;
    const supportNumber = (SITE.whatsappSupportNumber || "").replace(/\D/g, "");

    if (!supportNumber) {
      setStatusMessage(`WhatsApp support number is not configured. Please contact ${SITE.name} another way.`);
      return;
    }

    const message = [
      `Hello ${SITE.name},`,
      "",
      "I'm interested in:",
      "",
      product.name,
      `Price: ${formatCurrency(product.price)}`,
      "Product:",
      productUrl,
    ].join("\n");

    const whatsappWindow = window.open("about:blank", "_blank");
    if (!whatsappWindow) {
      setStatusMessage("Please allow pop-ups to open WhatsApp.");
      return;
    }

    const url = `https://wa.me/${supportNumber}?text=${encodeURIComponent(message)}`;
    whatsappWindow.location.href = url;
    setStatusMessage("WhatsApp prepared. Please press Send in WhatsApp.");
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
      <div className="mx-auto max-w-7xl">
        <Card className="overflow-hidden border-slate-200 p-0 shadow-sm">
          <div className="grid gap-8 p-4 sm:p-6 lg:grid-cols-2 lg:gap-10 lg:p-8">
            <div className="flex items-center justify-center rounded-2xl border border-slate-200 bg-slate-100 p-4 sm:p-6">
              <div className="relative h-[340px] w-full overflow-hidden rounded-2xl bg-white sm:h-[420px]">
                <Image
                  src={imageSrc}
                  alt={product.name}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-contain p-5 transition duration-300 hover:scale-[1.02]"
                />
              </div>
            </div>

            <div className="flex flex-col justify-center">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="primary">{product.category}</Badge>
                {inStock ? (
                  <Badge variant="success">In Stock ({product.stock})</Badge>
                ) : (
                  <Badge variant="danger">Out of Stock</Badge>
                )}
              </div>

              <h1 className="mt-5 text-3xl font-black tracking-tight text-slate-900 sm:text-4xl">{product.name}</h1>

              <p className="mt-5 text-3xl font-extrabold tracking-tight text-blue-700 sm:text-4xl">
                {formatCurrency(product.price)}
              </p>

              <div className="mt-7 border-t border-slate-200 pt-6">
                <h2 className="mb-3 text-lg font-semibold text-slate-900">Product Description</h2>
                <p className="text-base leading-7 text-slate-600">{product.description}</p>
              </div>

              {inStock && (
                <div className="mt-8">
                  <p className="mb-3 text-sm font-semibold uppercase tracking-[0.12em] text-slate-600">Quantity</p>
                  <QuantitySelector quantity={quantity} onQuantityChange={setQuantity} />
                </div>
              )}

              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <Button
                  type="button"
                  variant={inStock ? "primary" : "danger"}
                  className="min-h-12 flex-1 sm:min-w-[180px]"
                  disabled={!inStock}
                  onClick={handleAddToCart}
                >
                  {inStock ? "Add to Cart" : "Out of Stock"}
                </Button>

                <Button
                  type="button"
                  variant="secondary"
                  className="min-h-12 flex-1 sm:min-w-[180px]"
                  onClick={handleAskOnWhatsApp}
                >
                  Ask on WhatsApp
                </Button>

                <Button
                  type="button"
                  variant="outline"
                  className="min-h-12 flex-1 sm:min-w-[220px]"
                  onClick={handleCopyStatusLink}
                >
                  Copy WhatsApp Status Link
                </Button>
              </div>

              {statusMessage && (
                <p className="mt-4 text-sm font-medium text-slate-700">{statusMessage}</p>
              )}
            </div>
          </div>
        </Card>
      </div>
    </main>
  );
}