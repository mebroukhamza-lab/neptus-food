// Picks a food emoji from a product name, in French, English, Arabic or Darija.
// Matching is by word start, so "eau" matches "Eau minérale" but not "Gâteau".
// Emoji are drawn with the Noto Color Emoji font (loaded in the root layout), so
// newer ones (🫒 🫓 🫑 🫖) show the same on every device, Windows 10 included.

export const CATEGORIES = ["produce", "dairy", "bakery", "protein", "drinks", "grocery", "supplies", "other"] as const;
export type Category = (typeof CATEGORIES)[number];

const RULES: [string[], string, Category][] = [
  [["pomme de terre", "pommes de terre", "potato", "بطاطس", "بطاطا"], "🥔", "produce"],
  [["lait", "milk", "حليب"], "🥛", "dairy"],
  [["café", "cafe", "coffee", "expresso", "قهوة"], "☕", "drinks"],
  [["thé", "the vert", "tea", "أتاي", "اتاي", "شاي"], "🫖", "drinks"],
  [["menthe", "mint", "نعناع"], "🌿", "produce"],
  [["coriandre", "persil", "parsley", "coriander", "قزبر", "معدنوس"], "🌿", "produce"],
  [["sucre", "sugar", "سكر"], "🧊", "grocery"],
  [["orange", "برتقال", "لتشين"], "🍊", "produce"],
  [["citron", "lemon", "lime", "حامض", "ليمون"], "🍋", "produce"],
  [["msemen", "mssemen", "baghrir", "مسمن", "بغرير", "harcha", "حرشة"], "🫓", "bakery"],
  [["croissant"], "🥐", "bakery"],
  [["pain", "bread", "baguette", "خبز", "كوميرا"], "🥖", "bakery"],
  [["œuf", "oeuf", "egg", "بيض"], "🥚", "dairy"],
  [["beurre", "butter", "زبدة"], "🧈", "dairy"],
  [["fromage", "cheese", "جبن", "فرماج"], "🧀", "dairy"],
  [["miel", "honey", "عسل"], "🍯", "grocery"],
  [["olive", "زيتون", "زيت الزيتون"], "🫒", "grocery"],
  [["huile", "oil", "زيت"], "🫗", "grocery"],
  [["confiture", "jam", "مربى", "فراولة"], "🫙", "grocery"],
  [["fraise", "strawberr", "فراولة"], "🍓", "produce"],
  [["chocolat", "cocoa", "cacao", "nutella", "شوكولا", "كاكاو"], "🍫", "grocery"],
  [["jus", "juice", "عصير"], "🧃", "drinks"],
  [["glaçon", "glacon", "ice cube", "ثلج"], "🧊", "drinks"],
  [["eau", "water", "ماء", "ما"], "💧", "drinks"],
  [["soda", "coca", "drink", "boisson", "مشروبات", "مشروب", "كوكا"], "🥤", "drinks"],
  [["gobelet", "cup", "أكواب", "كؤوس"], "🥤", "supplies"],
  [["poulet", "chicken", "دجاج", "فروج"], "🍗", "protein"],
  [["viande", "meat", "beef", "bœuf", "boeuf", "kefta", "lamb", "agneau", "لحم", "كفتة"], "🥩", "protein"],
  [["poisson", "fish", "sardine", "thon", "tuna", "سمك", "سردين", "طون"], "🐟", "protein"],
  [["crevette", "shrimp", "قمرون"], "🍤", "protein"],
  [["lentille", "pois chiche", "haricot", "fève", "feve", "bean", "lentil", "chickpea", "عدس", "حمص", "لوبيا", "فول"], "🫘", "grocery"],
  [["riz", "rice", "أرز", "روز"], "🍚", "grocery"],
  [["pâtes", "pates", "pasta", "spaghetti", "معكرونة", "شعرية"], "🍝", "grocery"],
  [["farine", "flour", "semoule", "دقيق", "طحين", "سميدة"], "🌾", "bakery"],
  [["tomate", "tomato", "طماطم", "مطيشة"], "🍅", "produce"],
  [["oignon", "onion", "بصل"], "🧅", "produce"],
  [["ail", "garlic", "ثوم"], "🧄", "produce"],
  [["poivron", "pepper", "فلفل", "felfla"], "🫑", "produce"],
  [["piment", "chili", "harissa", "هريسة"], "🌶️", "produce"],
  [["épice", "epice", "spice", "cumin", "paprika", "توابل", "كمون", "تحميرة"], "🌶️", "produce"],
  [["petits pois", "peas", "green pea", "جلبانة", "بازلاء"], "🫛", "produce"],
  [["brocoli", "broccoli", "بروكلي"], "🥦", "produce"],
  [["maïs", "mais", "sweetcorn", "corn on", "ذرة"], "🌽", "produce"],
  [["champignon", "mushroom", "فطر", "شامبينيون"], "🍄", "produce"],
  [["gingembre", "ginger", "سكنجبير", "زنجبيل"], "🫚", "produce"],
  [["salade", "lettuce", "laitue", "خس", "شلاضة"], "🥬", "produce"],
  [["carotte", "carrot", "جزر", "خيزو"], "🥕", "produce"],
  [["concombre", "cucumber", "خيار"], "🥒", "produce"],
  [["aubergine", "eggplant", "باذنجان", "دنجال"], "🍆", "produce"],
  [["avocat", "avocado", "أفوكا", "افوكا"], "🥑", "produce"],
  [["banane", "banana", "موز", "بنان"], "🍌", "produce"],
  [["ananas", "pineapple", "أناناس"], "🍍", "produce"],
  [["mangue", "mango", "مانجو", "مانگا"], "🥭", "produce"],
  [["kiwi", "كيوي"], "🥝", "produce"],
  [["pêche", "peche", "peach", "خوخ"], "🍑", "produce"],
  [["poire", "pear", "إجاص", "بوعويد"], "🍐", "produce"],
  [["cerise", "cherry", "حب الملوك", "كرز"], "🍒", "produce"],
  [["pomme", "apple", "تفاح", "تفاح"], "🍎", "produce"],
  [["raisin", "grape", "عنب"], "🍇", "produce"],
  [["pastèque", "melon", "دلاح", "بطيخ"], "🍉", "produce"],
  [["noix de coco", "coco", "coconut", "جوز الهند"], "🥥", "produce"],
  [["amande", "almond", "noix", "nut", "لوز", "جوز", "كركاع"], "🌰", "grocery"],
  [["datte", "date", "تمر"], "🌴", "grocery"],
  [["yaourt", "yogurt", "raib", "رايب", "ياغورت", "زبادي"], "🥛", "dairy"],
  [["crème", "creme", "cream", "كريمة"], "🍦", "dairy"],
  [["glace", "ice cream", "gelato", "مثلجات", "لاكلاص"], "🍨", "dairy"],
  [["gâteau", "gateau", "cake", "كعكة", "حلوى", "حلويات"], "🍰", "bakery"],
  [["pizza", "بيتزا"], "🍕", "bakery"],
  [["burger", "hamburger", "برغر"], "🍔", "protein"],
  [["frite", "fries", "فريت"], "🍟", "produce"],
  [["sel", "salt", "ملح"], "🧂", "grocery"],
  [["boîte", "boite", "box", "emballage", "علب", "علبة"], "🥡", "supplies"],
  [["serviette", "napkin", "منديل", "كلينكس"], "🧻", "supplies"],
  [["gaz", "gas", "بوطة", "غاز"], "🔥", "supplies"],
];

function words(s: string) {
  return s
    .toLowerCase()
    .normalize("NFC")
    .split(/[\s'’,()\-/.…]+/)
    .filter(Boolean)
    .map((w) => (w.startsWith("ال") && w.length > 3 ? w.slice(2) : w)); // Arabic "al-"
}

function match(name: string): { emoji: string; category: Category } {
  const lower = name.toLowerCase().normalize("NFC");
  const ws = words(name);
  for (const [keys, emoji, category] of RULES) {
    for (const key of keys) {
      if (key.includes(" ")) {
        if (lower.includes(key)) return { emoji, category };
      } else if (ws.some((w) => w.startsWith(key) && (key.length > 2 || w === key))) {
        return { emoji, category };
      }
    }
  }
  return { emoji: "🍽️", category: "other" };
}

export function productEmoji(name: string): string {
  return match(name).emoji;
}

/** Shelf the product belongs to (dairy, bakery...), guessed from its name. */
export function productCategory(name: string): Category {
  return match(name).category;
}
