// Picks a food emoji from a product name, in French, English, Arabic or Darija.
// Matching is by word start, so "eau" matches "Eau minérale" but not "Gâteau".
// Only emoji up to Emoji 12 (2019): newer ones (🫒 🫓 🫑 🫗) show as empty boxes on Windows 10.

const RULES: [string[], string][] = [
  [["pomme de terre", "pommes de terre", "potato", "بطاطس", "بطاطا"], "🥔"],
  [["lait", "milk", "حليب"], "🥛"],
  [["café", "cafe", "coffee", "expresso", "قهوة"], "☕"],
  [["thé", "the vert", "tea", "أتاي", "اتاي", "شاي"], "🍵"],
  [["menthe", "mint", "نعناع"], "🌿"],
  [["coriandre", "persil", "parsley", "coriander", "قزبر", "معدنوس"], "🌿"],
  [["sucre", "sugar", "سكر"], "🍬"],
  [["orange", "برتقال", "لتشين"], "🍊"],
  [["citron", "lemon", "lime", "حامض", "ليمون"], "🍋"],
  [["msemen", "mssemen", "baghrir", "مسمن", "بغرير", "harcha", "حرشة"], "🥞"],
  [["croissant"], "🥐"],
  [["pain", "bread", "baguette", "خبز", "كوميرا"], "🥖"],
  [["œuf", "oeuf", "egg", "بيض"], "🥚"],
  [["beurre", "butter", "زبدة"], "🧈"],
  [["fromage", "cheese", "جبن", "فرماج"], "🧀"],
  [["miel", "honey", "عسل"], "🍯"],
  [["olive", "زيتون", "زيت الزيتون"], "🌿"],
  [["huile", "oil", "زيت"], "🧴"],
  [["confiture", "jam", "fraise", "strawberr", "مربى", "فراولة"], "🍓"],
  [["chocolat", "cocoa", "cacao", "nutella", "شوكولا", "كاكاو"], "🍫"],
  [["jus", "juice", "عصير"], "🧃"],
  [["eau", "water", "ماء", "ما"], "💧"],
  [["soda", "coca", "drink", "boisson", "مشروبات", "مشروب", "كوكا"], "🥤"],
  [["gobelet", "cup", "أكواب", "كؤوس"], "🥤"],
  [["poulet", "chicken", "دجاج", "فروج"], "🍗"],
  [["viande", "meat", "beef", "bœuf", "boeuf", "kefta", "lamb", "agneau", "لحم", "كفتة"], "🥩"],
  [["poisson", "fish", "sardine", "thon", "tuna", "سمك", "سردين", "طون"], "🐟"],
  [["crevette", "shrimp", "قمرون"], "🍤"],
  [["riz", "rice", "أرز", "روز"], "🍚"],
  [["pâtes", "pates", "pasta", "spaghetti", "معكرونة", "شعرية"], "🍝"],
  [["farine", "flour", "semoule", "دقيق", "طحين", "سميدة"], "🌾"],
  [["tomate", "tomato", "طماطم", "مطيشة"], "🍅"],
  [["oignon", "onion", "بصل"], "🧅"],
  [["ail", "garlic", "ثوم"], "🧄"],
  [["poivron", "pepper", "فلفل", "felfla"], "🌶️"],
  [["piment", "chili", "harissa", "هريسة"], "🌶️"],
  [["épice", "epice", "spice", "cumin", "paprika", "توابل", "كمون", "تحميرة"], "🌶️"],
  [["salade", "lettuce", "laitue", "خس", "شلاضة"], "🥬"],
  [["carotte", "carrot", "جزر", "خيزو"], "🥕"],
  [["concombre", "cucumber", "خيار"], "🥒"],
  [["aubergine", "eggplant", "باذنجان", "دنجال"], "🍆"],
  [["avocat", "avocado", "أفوكا", "افوكا"], "🥑"],
  [["banane", "banana", "موز", "بنان"], "🍌"],
  [["pomme", "apple", "تفاح", "تفاح"], "🍎"],
  [["raisin", "grape", "عنب"], "🍇"],
  [["pastèque", "melon", "دلاح", "بطيخ"], "🍉"],
  [["amande", "almond", "noix", "nut", "لوز", "جوز", "كركاع"], "🥜"],
  [["datte", "date", "تمر"], "🌴"],
  [["yaourt", "yogurt", "raib", "رايب", "ياغورت", "زبادي"], "🥛"],
  [["crème", "creme", "cream", "كريمة"], "🍦"],
  [["glace", "ice cream", "gelato", "مثلجات", "لاكلاص"], "🍨"],
  [["gâteau", "gateau", "cake", "كعكة", "حلوى", "حلويات"], "🍰"],
  [["pizza", "بيتزا"], "🍕"],
  [["burger", "hamburger", "برغر"], "🍔"],
  [["frite", "fries", "فريت"], "🍟"],
  [["sel", "salt", "ملح"], "🧂"],
  [["boîte", "boite", "box", "emballage", "علب", "علبة"], "🥡"],
  [["serviette", "napkin", "منديل", "كلينكس"], "🧻"],
  [["gaz", "gas", "بوطة", "غاز"], "🔥"],
];

function words(s: string) {
  return s
    .toLowerCase()
    .normalize("NFC")
    .split(/[\s'’,()\-/.…]+/)
    .filter(Boolean)
    .map((w) => (w.startsWith("ال") && w.length > 3 ? w.slice(2) : w)); // Arabic "al-"
}

export function productEmoji(name: string): string {
  const lower = name.toLowerCase().normalize("NFC");
  const ws = words(name);
  for (const [keys, emoji] of RULES) {
    for (const key of keys) {
      if (key.includes(" ")) {
        if (lower.includes(key)) return emoji;
      } else if (ws.some((w) => w.startsWith(key) && (key.length > 2 || w === key))) {
        return emoji;
      }
    }
  }
  return "🍽️";
}

/** Soft background behind the emoji, varied by name so lists look lively. */
const TINTS = ["bg-paprika-50", "bg-saffron-100", "bg-mint-50", "bg-ocean-50", "bg-sand-100"];
export function emojiTint(name: string) {
  let h = 0;
  for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return TINTS[h % TINTS.length];
}
