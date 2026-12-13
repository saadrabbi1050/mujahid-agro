export const STORE_CONFIG = {
  brandName: 'MujahidAgro',
  tagline: 'Pure & Essentials',
  hotline: '+880 1836-667692',
  whatsappNumber: '8801836667692',
  whatsappUrl: 'https://wa.me/8801836667692',
  bkashNumber: '01836-667692',
  supportEmail: 'Mizanur2527377@gmail.com',
  deliveryFees: {
    insideDhaka: 70,
    outsideDhaka: 130,
  },
  adminPin: 'admin1050',
};

export const INITIAL_PRODUCTS = [
  {
    id: 'prod-magic-rat-cage',
    category: 'home-essentials',
    nameEn: 'Rat Magic Cage',
    nameBn: 'ইঁদুরের ম্যাজিক খাঁচা',
    image: './images/magic-rat-cage.jpg',
    inStock: true,
    comingSoon: false,
    featured: true,
    badgeEn: 'Hot Bestseller',
    badgeBn: 'বেস্টসেলার',
    descriptionEn:
      'Original heavy-duty Rat Magic Cage engineered with a smart auto-entry trap mechanism that catches multiple rats continuously without resetting. Built from rust-resistant galvanized steel mesh — 100% poison-free and completely safe for kitchens, homes, and storerooms.',
    descriptionBn:
      'অরিজিনাল হেভি ডিউটি ইঁদুরের ম্যাজিক খাঁচা — একবার সেট করলেই কোনো বিষ বা বারবার সেট করার ঝামেলা ছাড়াই একসাথে একাধিক ইঁদুর অটোমেটিক ঢুকে আটকে যাবে। মজবুত মরিচারোধী স্টিলের তারে তৈরি, যা আপনার ঘরবাড়ি, রান্নাঘর ও গুদামঘরের জন্য সম্পূর্ণ নিরাপদ ও দীর্ঘস্থায়ী।',
    benefitsEn: [
      'Smart magic auto-lock entry — catches multiple rats in one setup',
      '100% poison-free and safe around children, food, and household pets',
      'Heavy-duty galvanized steel wire mesh built for years of reuse',
      'Easy to clean, washable, and ready to use straight out of the box',
    ],
    benefitsBn: [
      'স্মার্ট ম্যাজিক অটো-এন্ট্রি সিস্টেম — একবার টোপ দিলেই একাধিক ইঁদুর ধরা পড়বে',
      '১০০% বিষমুক্ত — বাড়ির শিশু, খাবার ও পোষা প্রাণীর জন্য সম্পূর্ণ নিরাপদ',
      'মজবুত ও মরিচারোধী গ্যালভানাইজড স্টিলের তার — বহু বছর নিশ্চিন্তে ব্যবহারযোগ্য',
      'খুব সহজে ধোয়া ও বারবার ব্যবহারযোগ্য, কোনো ঝামেলা ছাড়াই সাথে সাথে ব্যবহার করুন',
    ],
    deliveryNoteEn: '',
    deliveryNoteBn: '',
    variations: [
      {
        id: 'magic-cage-small',
        label: 'ছোট খাঁচা',
        labelBn: 'ছোট খাঁচা',
        labelEn: 'Small Cage',
        price: 400,
        oldPrice: 500,
      },
      {
        id: 'magic-cage-large',
        label: 'বড় খাঁচা',
        labelBn: 'বড় খাঁচা',
        labelEn: 'Large Cage',
        price: 500,
        oldPrice: 650,
      },
    ],
  },
  {
    id: 'prod-sundarban-honey',
    category: 'organic-food',
    nameEn: 'Raw Sundarban Honey',
    nameBn: 'সুন্দরবনের খাঁটি মধু',
    image: './images/sundarban-honey.jpg',
    inStock: true,
    comingSoon: true,
    featured: false,
    badgeEn: 'Coming Soon',
    badgeBn: 'শীঘ্রই আসছে',
    descriptionEn:
      '100% raw, unprocessed wild forest honey harvested directly from the deep mangrove forests of the Sundarbans by licensed traditional Mouals. Rich in natural enzymes, pollen, and antioxidants with zero added sugar or heating.',
    descriptionBn:
      'সুন্দরবনের গহীন বন থেকে অভিজ্ঞ মৌয়ালদের মাধ্যমে সরাসরি সংগৃহীত ১০০% খাঁটি ও প্রাকৃতিক কাঁচা মধু। কোনো প্রকার তাপ বা চিনি মেশানো ছাড়াই প্রাকৃতিক এনজাইম ও অ্যান্টিঅক্সিডেন্টে ভরপুর।',
    benefitsEn: [
      '100% raw & unheated — preserves natural enzymes and royal jelly traces',
      'Boosts daily immunity, relieves sore throat, and aids natural digestion',
      'Lab-tested purity with authentic Sundarban floral aroma and mild foam',
      'Hygienically packed in food-grade sealed glass jars',
    ],
    benefitsBn: [
      '১০০% প্রাকৃতিক ও তাপবিহীন — প্রাকৃতিক এনজাইম ও পুষ্টিগুণ অটুট থাকে',
      'রোগ প্রতিরোধ ক্ষমতা বাড়ায়, সর্দি-কাশি ও হজমে দারুণ কার্যকরী',
      'ল্যাব-পরীক্ষিত বিশুদ্ধতা এবং সুন্দরবনের প্রাকৃতিক ফুলের সুঘ্রাণ',
      'স্বাস্থ্যসম্মত ফুড-গ্রেড এয়ারটাইট কাঁচের জারে প্যাকিংকৃত',
    ],
    deliveryNoteEn: '',
    deliveryNoteBn: '',
    variations: [
      { id: 'honey-250g', label: '250g', price: 350, oldPrice: 400 },
      { id: 'honey-500g', label: '500g', price: 650, oldPrice: 750 },
      { id: 'honey-1kg', label: '1kg', price: 1250, oldPrice: 1450 },
    ],
  },
  {
    id: 'prod-honey-nuts',
    category: 'organic-food',
    nameEn: 'Premium Honey Nuts',
    nameBn: 'প্রিমিয়াম হানিনাটস',
    image: './images/honey-nuts.jpg',
    inStock: true,
    comingSoon: true,
    featured: false,
    badgeEn: 'Coming Soon',
    badgeBn: 'শীঘ্রই আসছে',
    descriptionEn:
      'A powerhouse blend of slow-roasted California almonds, jumbo cashews, walnuts, pistachios, golden raisins, and Ajwa dates infused in pure Sundarban raw honey. One spoon every morning fuels lasting stamina and mental focus.',
    descriptionBn:
      'কাঠবাদাম, কাজুবাদাম, আখরোট, পেস্তাবাদাম, কিসমিস ও উন্নত মানের খেজুরের সাথে সুন্দরবনের খাঁটি মধুর অনন্য সংমিশ্রণ। প্রতিদিন সকালে এক চামচ আপনাকে দেবে সারাদিনের প্রাণশক্তি ও পুষ্টি।',
    benefitsEn: [
      'Packed with 7+ handpicked premium nuts, seeds, and dry fruits',
      'Infused strictly in pure raw honey — zero glucose syrup or preservatives',
      'Ideal daily superfood for growing kids, professionals, and fitness lovers',
      'Rich in Omega-3, plant protein, and natural micronutrients',
    ],
    benefitsBn: [
      '৭টিরও বেশি বাছাইকৃত প্রিমিয়াম বাদাম ও ড্রাই ফ্রুটসের সমৃদ্ধ মিশ্রণ',
      'শতভাগ খাঁটি মধুতে তৈরি — কোনো গ্লুকোজ সিরাপ বা কেমিক্যাল নেই',
      'ছোট-বড় সবার দৈনন্দিন শক্তি, মেধা বিকাশ ও শারীরিক সুস্থতার সেরা সঙ্গী',
      'ওমেগা-৩, প্রাকৃতিক প্রোটিন ও ভিটামিনে পরিপূর্ণ',
    ],
    deliveryNoteEn: '',
    deliveryNoteBn: '',
    variations: [
      { id: 'hn-400g', label: '400g', price: 550, oldPrice: 650 },
      { id: 'hn-800g', label: '800g', price: 1050, oldPrice: 1250 },
    ],
  },
  {
    id: 'prod-fresh-milk',
    category: 'organic-food',
    nameEn: 'Fresh Farm Milk',
    nameBn: 'খাঁটি গরুর দুধ',
    image: './images/fresh-milk.svg',
    inStock: true,
    comingSoon: true,
    featured: false,
    badgeEn: 'Coming Soon',
    badgeBn: 'শীঘ্রই আসছে',
    descriptionEn:
      'Pure, full-cream fresh cow milk collected every dawn from our own grass-fed partner dairy farms. Never diluted, zero water added, zero formalin or preservatives — chilled and delivered straight to your kitchen.',
    descriptionBn:
      'আমাদের নিজস্ব তত্ত্বাবধানে পালিত সুস্থ গরুর সম্পূর্ণ ভেজালমুক্ত, ফুল-ক্রিম খাঁটি দুধ। কোনো প্রকার পানি, ফরমালিন বা পাউডার মেশানো ছাড়াই প্রতিদিন সকালে তাজা সংগ্রহ করে পৌঁছে দেওয়া হয়।',
    benefitsEn: [
      'Zero water adulteration — thick natural cream layer on boiling',
      'Free from hormones, antibiotics, formalin, and artificial whitening',
      'Hygienic cold-chain delivery right from morning milking',
      'Naturally rich in calcium, vitamin D, and clean dairy protein',
    ],
    benefitsBn: [
      'এক ফোঁটাও পানি মেশানো নেই — জ্বাল দিলে ঘন ও সুস্বাদু সর পড়ে',
      'হরমোন, অ্যান্টিবায়োটিক ও ফরমালিন থেকে শতভাগ মুক্ত',
      'প্রতিদিন সকালের দোহনের পরপরই স্বাস্থ্যসম্মতভাবে ডেলিভারি',
      'শিশু ও পরিবারের সবার হাড়ের গঠন ও পুষ্টির প্রাকৃতিক উৎস',
    ],
    deliveryNoteEn: 'Delivery available in selected areas only',
    deliveryNoteBn: 'শুধুমাত্র নির্দিষ্ট এলাকায় ডেলিভারি প্রযোজ্য',
    variations: [
      { id: 'milk-1l', label: '1 Litre', price: 90, oldPrice: 105 },
      { id: 'milk-2l', label: '2 Litre', price: 175, oldPrice: 200 },
    ],
  },
];

export const INITIAL_ORDERS = [];

export const CUSTOMER_REVIEWS = [
  {
    id: 'rev-1',
    nameEn: 'Kamrul Hasan',
    nameBn: 'কামরুল হাসান',
    locationEn: 'Uttara, Dhaka',
    locationBn: 'উত্তরা, ঢাকা',
    rating: 5,
    productEn: 'Rat Magic Cage',
    productBn: 'ইঁদুরের ম্যাজিক খাঁচা',
    commentEn:
      'Truly works like magic! I set it up in the kitchen at night and caught 3 rats by morning without using any toxic poison. Heavy steel build and super fast delivery.',
    commentBn:
      'সত্যিই ম্যাজিকের মতো কাজ করে! রাতে রান্নাঘরে রেখে দিয়েছিলাম, সকালের আগেই কোনো বিষ ছাড়াই ৩টা ইঁদুর আটকে গেছে। খাঁচাটা অনেক মজবুত আর ডেলিভারিও খুব দ্রুত পেয়েছি।',
  },
  {
    id: 'rev-2',
    nameEn: 'Rafiqul Islam',
    nameBn: 'রফিকুল ইসলাম',
    locationEn: 'Chattogram',
    locationBn: 'চট্টগ্রাম',
    rating: 5,
    productEn: 'Rat Magic Cage',
    productBn: 'ইঁদুরের ম্যাজিক খাঁচা',
    commentEn:
      'Ordered 2 pieces for my home and shop. Much stronger wire quality than local market traps and completely safe around kids. Worth every Taka at ৳400!',
    commentBn:
      'বাসা আর দোকানের জন্য ২টা নিয়েছিলাম। বাজারের সাধারণ খাঁচার চেয়ে তারের মান অনেক ভালো এবং বাচ্চাদের জন্য সম্পূর্ণ নিরাপদ। ৪০০ টাকায় সেরা মানের পণ্য!',
  },
  {
    id: 'rev-3',
    nameEn: 'Nusrat Jahan',
    nameBn: 'নুসরাত জাহান',
    locationEn: 'Mirpur, Dhaka',
    locationBn: 'মিরপুর, ঢাকা',
    rating: 5,
    productEn: 'Rat Magic Cage',
    productBn: 'ইঁদুরের ম্যাজিক খাঁচা',
    commentEn:
      'Got the parcel within 24 hours on Cash on Delivery. Checked the quality in front of the delivery rider — solid finishing and solved our storeroom rat problem on night one.',
    commentBn:
      '২৪ ঘণ্টার মধ্যেই ক্যাশ অন ডেলিভারিতে হাতে পেয়েছি। ডেলিভারি ম্যানের সামনেই চেক করে নিয়েছি — ফিনিশিং চমৎকার, আর প্রথম রাতেই স্টোররুমের ইঁদুরের ঝামেলা সমাধান হয়ে গেছে!',
  },
];
