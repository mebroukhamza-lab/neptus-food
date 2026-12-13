import type { MetadataRoute } from "next";

/** Lets the app be installed on a phone's home screen like a native app. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Neptus Food",
    short_name: "Neptus Food",
    description: "Maîtrisez votre stock, réduisez vos pertes",
    start_url: "/fr/dashboard",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#fbf6ee",
    theme_color: "#0d1d42",
    lang: "fr",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
