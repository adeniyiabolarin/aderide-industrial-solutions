"use client";

import Button from "@/components/ui/Button";

const resources = [
  {
    name: "Google Images",
    url: "https://images.google.com",
    icon: "🔍",
  },
  {
    name: "Unsplash",
    url: "https://unsplash.com",
    icon: "📷",
  },
  {
    name: "Pexels",
    url: "https://www.pexels.com",
    icon: "🎨",
  },
  {
    name: "Pixabay",
    url: "https://pixabay.com",
    icon: "🖼️",
  },
  {
    name: "Cloudinary",
    url: "https://console.cloudinary.com",
    icon: "☁️",
  },
];

export default function ImageResources() {
  function openLink(url: string) {
    window.open(url, "_blank", "noopener,noreferrer");
  }

  return (
    <div className="space-y-4 rounded-xl border border-blue-100 bg-blue-50 p-5">
      <div>
        <h3 className="text-lg font-bold text-gray-900">
          Need an Image?
        </h3>

        <p className="mt-1 text-sm text-gray-600">
          Open one of these resources in a new tab, download the
          image you want, then return here and upload it to
          Cloudinary.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {resources.map((resource) => (
          <Button
            key={resource.name}
            type="button"
            variant="outline"
            className="justify-start"
            onClick={() => openLink(resource.url)}
          >
            <span className="mr-2 text-lg">
              {resource.icon}
            </span>

            {resource.name}
          </Button>
        ))}
      </div>
    </div>
  );
}