import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const packagesData = [
  {
    slug: "amalfi-coast-family-escape",
    title: "Amalfi Coast Family Escape",
    destination: "Sorrento, Positano & Capri, Italy",
    durationDays: 7,
    pricePerPerson: 1680,
    currency: "GBP",
    availableDates: "May – Oct 2027 (Flexible weekly departures)",
    videoUrl: "https://www.youtube.com/watch?v=aqz-KE-bpKQ",
    heroImageUrl:
      "https://images.unsplash.com/photo-1533105079780-92b9be482077?auto=format&fit=crop&w=1600&q=80",
    summary:
      "A refined seven-night coastal itinerary built for families and multi-generational groups — balancing cliffside villa comfort, private boat days around Capri, and slow lemon-grove lunches.",
    itineraryJson: JSON.stringify([
      {
        day: 1,
        title: "Arrival in Naples & Private Coastal Transfer",
        description:
          "Chauffeur pickup to your sea-view boutique hotel in Sorrento. Sunset aperitivo and welcome dinner overlooking Mount Vesuvius.",
      },
      {
        day: 2,
        title: "Sorrento Old Town & Lemon Farm Lunch",
        description:
          "Morning guided stroll through artisan marquetry lanes followed by a family pizza-making workshop inside a historic lemon grove.",
      },
      {
        day: 3,
        title: "Private Wooden Gozzo Boat to Capri",
        description:
          "Full-day private charter skirting the Faraglioni stacks, swimming stops in hidden coves, and leisure time in Capri's Piazzetta.",
      },
      {
        day: 4,
        title: "Positano & Ravello Terrace Gardens",
        description:
          "Scenic drive along the Amalfi ribbon road with reserved beach-club loungers in Positano and late afternoon views from Villa Cimbrone.",
      },
      {
        day: 5,
        title: "Leisure Day at the Terrace Pool",
        description:
          "Unstructured day to relax by the pool, arrange a spa treatment, or enjoy a family gelateria tasting walk.",
      },
      {
        day: 6,
        title: "Pompeii Private Historian Tour",
        description:
          "Skip-the-line private family archaeologist bringing Roman history to life, paired with a Mount Vesuvius vineyard lunch.",
      },
      {
        day: 7,
        title: "Departure Transfer",
        description:
          "Unhurried breakfast on the terrace followed by private transfer back to Naples airport.",
      },
    ]),
    inclusionsJson: JSON.stringify([
      "6 nights in handpicked 4-star boutique sea-view suites",
      "Daily artisan breakfast & 2 curated family dinners",
      "Private chauffeur airport transfers (Naples return)",
      "Full-day private wooden boat charter to Capri",
      "Skip-the-line Pompeii tour with private family guide",
      "Dedicated TripJodo agency concierge on WhatsApp",
    ]),
    extrasJson: JSON.stringify([
      { name: "Interconnecting sea-view family suite upgrade", price: 320 },
      { name: "Private sunset chef tasting on terrace", price: 145 },
      { name: "Path of the Gods private hiking guide", price: 95 },
    ]),
    isPublished: true,
  },
  {
    slug: "crete-sun-and-villas",
    title: "Crete Sun & Private Villas",
    destination: "Chania & Elounda, Greece",
    durationDays: 6,
    pricePerPerson: 1290,
    currency: "GBP",
    availableDates: "Apr – Oct 2027 (Direct regional departures)",
    videoUrl: "https://www.youtube.com/watch?v=LXb3EKWsInQ",
    heroImageUrl:
      "https://images.unsplash.com/photo-1533104816931-20fa691ff6ca?auto=format&fit=crop&w=1600&q=80",
    summary:
      "Whitewashed stone villas with heated private pools, warm Cretan hospitality, gentle turquoise lagoons for younger swimmers, and effortless mezze evenings by Chania harbour.",
    itineraryJson: JSON.stringify([
      {
        day: 1,
        title: "Chania Arrival & Villa Check-in",
        description:
          "Private transfer to your hillside villa stocked with fresh Cretan olive oil, local honey, and sunset terrace seating.",
      },
      {
        day: 2,
        title: "Elafonissi Pink-Sand Lagoon",
        description:
          "Chauffeured excursion to shallow, crystal-clear lagoons ideal for families, plus a shaded cliffside taverna lunch.",
      },
      {
        day: 3,
        title: "Chania Venetian Harbour & Cooking Class",
        description:
          "Market walk with a local chef and hands-on family cooking session preparing wood-fired pies and seasonal salads.",
      },
      {
        day: 4,
        title: "Private Catamaran Sail",
        description:
          "Half-day catamaran cruise with snorkelling gear, paddleboards, and fresh seafood lunch onboard.",
      },
      {
        day: 5,
        title: "Free Villa Pool & Olive Press Visit",
        description:
          "Slow morning poolside, optional afternoon visit to an organic estate producing single-grove olive oil.",
      },
      {
        day: 6,
        title: "Farewell Morning & Airport Transfer",
        description:
          "Relaxed departure with private transfer to Chania airport.",
      },
    ]),
    inclusionsJson: JSON.stringify([
      "5 nights in a private architectural pool villa",
      "Welcome hamper with artisan Cretan produce",
      "Private return airport transfers in Mercedes Vito",
      "Half-day private catamaran charter with lunch",
      "Family olive-grove & cooking workshop",
      "24/7 local agency support desk",
    ]),
    extrasJson: JSON.stringify([
      { name: "Heated infinity pool package", price: 180 },
      { name: "Private villa BBQ chef evening", price: 120 },
      { name: "Car hire upgrade with full insurance", price: 240 },
    ]),
    isPublished: true,
  },
  {
    slug: "kyoto-heritage-adventure",
    title: "Kyoto Heritage & Ryokan Retreat",
    destination: "Kyoto, Uji & Nara, Japan",
    durationDays: 8,
    pricePerPerson: 2450,
    currency: "GBP",
    availableDates: "Mar – May & Oct – Nov 2027",
    videoUrl: "https://vimeo.com/76979871",
    heroImageUrl:
      "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1600&q=80",
    summary:
      "An unhurried architectural journey through Kyoto's cedar machiya townhouses, private tea houses, bamboo groves at dawn, and serene ryokan hot-spring hospitality.",
    itineraryJson: JSON.stringify([
      {
        day: 1,
        title: "Arrival in Kyoto & Machiya Check-in",
        description:
          "Private transfer from Kansai airport to a restored timber townhouse steps from Gion's quiet lantern alleys.",
      },
      {
        day: 2,
        title: "Arashiyama Bamboo & River Boat",
        description:
          "Early-morning bamboo grove walk ahead of the crowds followed by a scenic wooden boat drift down the Hozugawa River.",
      },
      {
        day: 3,
        title: "Private Tea Ceremony & Higashiyama",
        description:
          "Hosted matcha ritual in a private wooden pavilion, ceramic studio visit, and evening stroll through Ninenzaka.",
      },
      {
        day: 4,
        title: "Nara Ancient Deer Park & Todai-ji",
        description:
          "Guided day trip to Nara's colossal cedar temples and serene lantern-lined parkland.",
      },
      {
        day: 5,
        title: "Uji Matcha Estate & Shokado Bento",
        description:
          "Visit a family-run tea farm in Uji for stone-grinding matcha and riverside dining.",
      },
      {
        day: 6,
        title: "Ryokan Stay & Kaiseki Dinner",
        description:
          "Overnight in a boutique hot-spring ryokan with private cedar bath and multi-course seasonal kaiseki dinner.",
      },
      {
        day: 7,
        title: "Nishiki Market & Free Afternoon",
        description:
          "Morning tasting tour through Kyoto's kitchen followed by curated shopping and dining recommendations.",
      },
      {
        day: 8,
        title: "Departure Transfer",
        description:
          "Private transfer to Kyoto Station or Kansai International Airport.",
      },
    ]),
    inclusionsJson: JSON.stringify([
      "6 nights in a luxury restored machiya residence",
      "1 night in a traditional hot-spring ryokan with kaiseki dinner",
      "Private airport transfers & luggage forwarding",
      "Guided Arashiyama, Nara & Higashiyama experiences",
      "Private tea ceremony in a historic pavilion",
      "Concierge restaurant reservation assistance",
    ]),
    extrasJson: JSON.stringify([
      { name: "Shinkansen Green Car upgrade to Tokyo", price: 210 },
      { name: "Private kimono & architectural photoshoot", price: 175 },
      { name: "Private chef ramen & gyoza workshop", price: 130 },
    ]),
    isPublished: true,
  },
  {
    slug: "marrakech-atlas-retreat",
    title: "Marrakech Riad & Atlas Retreat",
    destination: "Marrakech & High Atlas Mountains, Morocco",
    durationDays: 5,
    pricePerPerson: 980,
    currency: "GBP",
    availableDates: "Year-round (Peak Oct – Apr 2027)",
    videoUrl: "https://www.youtube.com/watch?v=ScMzIvxBSi4",
    heroImageUrl:
      "https://images.unsplash.com/photo-1539020140153-e479b8c22e70?auto=format&fit=crop&w=1600&q=80",
    summary:
      "Courtyard riads scented with orange blossom, lantern-lit rooftop dinners, private architectural souk walks, and a serene mountain sanctuary in the High Atlas foothills.",
    itineraryJson: JSON.stringify([
      {
        day: 1,
        title: "Medina Arrival & Courtyard Mint Tea",
        description:
          "VIP fast-track airport pickup and transfer to your private riad retreat with candlelit rooftop welcome dinner.",
      },
      {
        day: 2,
        title: "Architectural Medina & Jardin Majorelle",
        description:
          "Private historian guide through Ben Youssef Madrasa, artisan brass alleys, and early access to Jardin Majorelle.",
      },
      {
        day: 3,
        title: "High Atlas Valley Sanctuary",
        description:
          "Scenic drive into the Atlas foothills for a relaxed Berber terrace lunch, gentle valley walk, and sunset return.",
      },
      {
        day: 4,
        title: "Desert Agafay Sunset & Hammam Ritual",
        description:
          "Morning traditional hammam spa experience, afternoon leisure poolside, and golden-hour dinner under the stars in Agafay.",
      },
      {
        day: 5,
        title: "Departure Transfer",
        description:
          "Terrace breakfast and private transfer back to Marrakech Menara Airport.",
      },
    ]),
    inclusionsJson: JSON.stringify([
      "4 nights in a boutique courtyard riad (breakfast included)",
      "Private return airport transfers with fast-track greeting",
      "Private Medina architectural & artisan walk",
      "Full-day High Atlas private chauffeur excursion & lunch",
      "Agafay desert sunset dinner experience",
      "Dedicated WhatsApp agency host throughout",
    ]),
    extrasJson: JSON.stringify([
      { name: "Private riad suite plunge-pool upgrade", price: 165 },
      { name: "Sunrise hot-air balloon flight", price: 190 },
      { name: "Private Moroccan pottery masterclass", price: 75 },
    ]),
    isPublished: true,
  },
];

const creatorsData = [
  {
    slug: "maya-patel",
    name: "Maya Patel",
    handle: "@maya.curates",
    location: "London & Mediterranean",
    bio: "Architectural travel curator sharing calm, design-led family escapes, boutique villas, and effortless group itineraries across Europe and beyond.",
    personalNote:
      "Every trip here is one I would book for my own family — generous pacing, standout design stays, and a trusted agency desk that handles every detail once you enquire.",
    referralCode: "REF-MAYA",
    commissionRate: 0.09,
    isActive: true,
  },
  {
    slug: "sam-brooks",
    name: "Sam Brooks",
    handle: "@sambrookstravel",
    location: "Manchester & Far East",
    bio: "Slow-travel storyteller focused on heritage stays, standout food experiences, and multi-generational journeys with zero planning stress.",
    personalNote:
      "Skip the twenty open browser tabs. Pick one of my three curated routes below, ask to tweak anything you like, and our partner agency will send a tailored quote.",
    referralCode: "REF-SAM",
    commissionRate: 0.08,
    isActive: true,
  },
];

async function main() {
  console.log("Seeding TripJodo shared database...");

  const packagesBySlug = new Map<string, { id: string; pricePerPerson: number; currency: string }>();
  for (const pkg of packagesData) {
    const saved = await prisma.package.upsert({
      where: { slug: pkg.slug },
      update: pkg,
      create: pkg,
    });
    packagesBySlug.set(saved.slug, saved);
  }

  const creatorsBySlug = new Map<string, { id: string; referralCode: string; commissionRate: number }>();
  for (const creator of creatorsData) {
    const saved = await prisma.creator.upsert({
      where: { slug: creator.slug },
      update: creator,
      create: creator,
    });
    creatorsBySlug.set(saved.slug, saved);
  }

  const pickAssignments = [
    // Maya Patel
    {
      creatorSlug: "maya-patel",
      packageSlug: "amalfi-coast-family-escape",
      slot: "FEATURED",
      creatorNote:
        "My #1 recommendation for families — that private wooden boat day to Capri alone is worth the entire trip.",
    },
    {
      creatorSlug: "maya-patel",
      packageSlug: "crete-sun-and-villas",
      slot: "ALTERNATIVE_1",
      creatorNote:
        "A calmer, villa-first alternative with shallow lagoons and effortless pool days for younger kids.",
    },
    {
      creatorSlug: "maya-patel",
      packageSlug: "marrakech-atlas-retreat",
      slot: "ALTERNATIVE_2",
      creatorNote:
        "Ideal for a shorter architectural winter-sun escape with unforgettable rooftop dining.",
    },
    // Sam Brooks
    {
      creatorSlug: "sam-brooks",
      packageSlug: "kyoto-heritage-adventure",
      slot: "FEATURED",
      creatorNote:
        "Pure stillness and craftsmanship — staying in a restored machiya townhouse transforms how you experience Kyoto.",
    },
    {
      creatorSlug: "sam-brooks",
      packageSlug: "amalfi-coast-family-escape",
      slot: "ALTERNATIVE_1",
      creatorNote:
        "Classic coastal drama without the logistics headache thanks to private transfers throughout.",
    },
    {
      creatorSlug: "sam-brooks",
      packageSlug: "marrakech-atlas-retreat",
      slot: "ALTERNATIVE_2",
      creatorNote:
        "Short flight, dramatic architecture, and a great balance between medina energy and mountain quiet.",
    },
  ];

  for (const p of pickAssignments) {
    const creator = creatorsBySlug.get(p.creatorSlug)!;
    const pkg = packagesBySlug.get(p.packageSlug)!;
    await prisma.creatorPick.upsert({
      where: {
        creatorId_slot: {
          creatorId: creator.id,
          slot: p.slot,
        },
      },
      update: {
        packageId: pkg.id,
        creatorNote: p.creatorNote,
      },
      create: {
        creatorId: creator.id,
        packageId: pkg.id,
        slot: p.slot,
        creatorNote: p.creatorNote,
      },
    });
  }

  const maya = creatorsBySlug.get("maya-patel")!;
  const sam = creatorsBySlug.get("sam-brooks")!;
  const amalfi = packagesBySlug.get("amalfi-coast-family-escape")!;
  const kyoto = packagesBySlug.get("kyoto-heritage-adventure")!;

  const sampleEnquiry1 = await prisma.enquiry.upsert({
    where: { referenceCode: "TJ-ENQ-MAYA01" },
    update: {},
    create: {
      referenceCode: "TJ-ENQ-MAYA01",
      type: "QUOTE",
      creatorId: maya.id,
      packageId: amalfi.id,
      referralId: maya.referralCode,
      travellerName: "Claire Henderson",
      travellerEmail: "claire.henderson@example.com",
      travellerPhone: "+447700900456",
      partySize: 4,
      preferredDates: "July 2027 (half-term)",
      message: "Would love interconnecting suites for two adults and two teenagers.",
      consentGiven: true,
      consentAt: new Date("2026-12-20T10:30:00Z"),
      status: "BOOKED",
    },
  });

  await prisma.enquiry.upsert({
    where: { referenceCode: "TJ-ENQ-SAM002" },
    update: {},
    create: {
      referenceCode: "TJ-ENQ-SAM002",
      type: "CHANGE_ONE_THING",
      creatorId: sam.id,
      packageId: kyoto.id,
      referralId: sam.referralCode,
      travellerName: "Arjun Mehta",
      travellerEmail: "arjun.mehta@example.com",
      travellerPhone: "+447700900789",
      partySize: 2,
      preferredDates: "October 2027",
      message: "Can we extend by 2 nights and add the Shinkansen Green Car upgrade to Tokyo?",
      consentGiven: true,
      consentAt: new Date("2026-12-22T14:15:00Z"),
      status: "NEW",
    },
  });

  const totalAmount = amalfi.pricePerPerson * 4;
  await prisma.booking.upsert({
    where: { bookingReference: "TJ-BKG-100241" },
    update: {},
    create: {
      bookingReference: "TJ-BKG-100241",
      enquiryId: sampleEnquiry1.id,
      creatorId: maya.id,
      packageId: amalfi.id,
      referralId: maya.referralCode,
      travellerName: "Claire Henderson",
      totalAmount,
      currency: amalfi.currency,
      commissionAmount: Number((totalAmount * maya.commissionRate).toFixed(2)),
      status: "CONFIRMED",
      notes: "Deposit received outside website; interconnecting suite requested with hotel.",
      bookedAt: new Date("2026-12-21T16:00:00Z"),
    },
  });

  console.log("Seed complete: 4 packages, 2 creators (6 picks), 2 enquiries, 1 booking.");
}

main()
  .catch((err) => {
    console.error("Seed error:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
