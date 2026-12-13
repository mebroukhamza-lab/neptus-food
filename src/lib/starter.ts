// Ready-made product lists, added in one click from the Products page.
type Unit = "kg" | "g" | "l" | "ml" | "piece" | "pack";
type StarterProduct = { fr: string; en: string; ar: string; unit: Unit; min: number };

export type StarterPack = "cafe" | "restaurant";

const cafe: StarterProduct[] = [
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

const restaurant: StarterProduct[] = [
  { fr: "Poulet", en: "Chicken", ar: "دجاج", unit: "kg", min: 10 },
  { fr: "Viande hachée", en: "Minced meat", ar: "لحم مفروم", unit: "kg", min: 5 },
  { fr: "Viande de bœuf", en: "Beef", ar: "لحم البقر", unit: "kg", min: 5 },
  { fr: "Poisson", en: "Fish", ar: "سمك", unit: "kg", min: 3 },
  { fr: "Riz", en: "Rice", ar: "أرز", unit: "kg", min: 10 },
  { fr: "Pâtes", en: "Pasta", ar: "معكرونة", unit: "kg", min: 5 },
  { fr: "Farine", en: "Flour", ar: "دقيق", unit: "kg", min: 10 },
  { fr: "Pommes de terre", en: "Potatoes", ar: "بطاطس", unit: "kg", min: 20 },
  { fr: "Tomates", en: "Tomatoes", ar: "طماطم", unit: "kg", min: 10 },
  { fr: "Oignons", en: "Onions", ar: "بصل", unit: "kg", min: 10 },
  { fr: "Ail", en: "Garlic", ar: "ثوم", unit: "kg", min: 1 },
  { fr: "Poivrons", en: "Peppers", ar: "فلفل", unit: "kg", min: 3 },
  { fr: "Salade", en: "Lettuce", ar: "خس", unit: "piece", min: 10 },
  { fr: "Huile de table", en: "Cooking oil", ar: "زيت المائدة", unit: "l", min: 10 },
  { fr: "Fromage râpé", en: "Grated cheese", ar: "جبن مبشور", unit: "kg", min: 2 },
  { fr: "Œufs", en: "Eggs", ar: "بيض", unit: "piece", min: 60 },
  { fr: "Pain", en: "Bread", ar: "خبز", unit: "piece", min: 30 },
  { fr: "Épices (cumin, paprika…)", en: "Spices (cumin, paprika…)", ar: "توابل (كمون، فلفل أحمر…)", unit: "kg", min: 1 },
  { fr: "Coriandre et persil", en: "Coriander and parsley", ar: "قزبر ومعدنوس", unit: "pack", min: 5 },
  { fr: "Citrons", en: "Lemons", ar: "حامض", unit: "kg", min: 3 },
  { fr: "Olives", en: "Olives", ar: "زيتون", unit: "kg", min: 2 },
  { fr: "Sodas", en: "Soft drinks", ar: "مشروبات غازية", unit: "piece", min: 48 },
  { fr: "Eau minérale", en: "Mineral water", ar: "ماء معدني", unit: "piece", min: 48 },
  { fr: "Boîtes à emporter", en: "Takeaway boxes", ar: "علب للخارج", unit: "pack", min: 3 },
];

export const starterPacks: Record<StarterPack, StarterProduct[]> = { cafe, restaurant };
