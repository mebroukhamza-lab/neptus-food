// Common café products, added in one click from the Products page.
type Unit = "kg" | "g" | "l" | "ml" | "piece" | "pack";

export const starterProducts: { fr: string; en: string; ar: string; unit: Unit; min: number }[] = [
  { fr: "Lait", en: "Milk", ar: "حليب", unit: "l", min: 10 },
  { fr: "Café en grains", en: "Coffee beans", ar: "قهوة حبوب", unit: "kg", min: 2 },
  { fr: "Sucre", en: "Sugar", ar: "سكر", unit: "kg", min: 5 },
  { fr: "Sucre en morceaux", en: "Sugar cubes", ar: "سكر قالب", unit: "kg", min: 2 },
  { fr: "Thé vert", en: "Green tea", ar: "أتاي", unit: "kg", min: 1 },
  { fr: "Menthe", en: "Mint", ar: "نعناع", unit: "pack", min: 5 },
  { fr: "Oranges", en: "Oranges", ar: "برتقال", unit: "kg", min: 10 },
  { fr: "Citrons", en: "Lemons", ar: "حامض", unit: "kg", min: 2 },
  { fr: "Pain", en: "Bread", ar: "خبز", unit: "piece", min: 20 },
  { fr: "Msemen", en: "Msemen", ar: "مسمن", unit: "piece", min: 20 },
  { fr: "Œufs", en: "Eggs", ar: "بيض", unit: "piece", min: 30 },
  { fr: "Beurre", en: "Butter", ar: "زبدة", unit: "kg", min: 1 },
  { fr: "Fromage", en: "Cheese", ar: "جبن", unit: "kg", min: 1 },
  { fr: "Miel", en: "Honey", ar: "عسل", unit: "kg", min: 1 },
  { fr: "Huile d'olive", en: "Olive oil", ar: "زيت الزيتون", unit: "l", min: 2 },
  { fr: "Confiture", en: "Jam", ar: "مربى", unit: "kg", min: 1 },
  { fr: "Chocolat en poudre", en: "Cocoa powder", ar: "شوكولاتة مسحوق", unit: "kg", min: 1 },
  { fr: "Eau minérale", en: "Mineral water", ar: "ماء معدني", unit: "piece", min: 24 },
  { fr: "Sodas", en: "Soft drinks", ar: "مشروبات غازية", unit: "piece", min: 24 },
  { fr: "Gobelets à emporter", en: "Takeaway cups", ar: "أكواب للخارج", unit: "pack", min: 2 },
];
