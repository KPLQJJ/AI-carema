export interface ARHighlight {
  title: string;
  description: string;
  xPercent: number; // Position percentage from left (0 - 100)
  yPercent: number; // Position percentage from top (0 - 100)
}

export interface LandmarkAnalysis {
  presetId: string;
  landmarkName: string;
  city: string;
  country: string;
  latitude: number;
  longitude: number;
  yearBuilt: string;
  image: string; // Unsplash imageUrl
  historySummary: string;
  scenicFunFacts: string[];
  narratorVoiceText: string;
  arHighlights: ARHighlight[];
  groundingSources?: { title: string; url: string }[];
}

export const PRESET_LANDMARKS: LandmarkAnalysis[] = [
  {
    presetId: "eiffel_tower",
    landmarkName: "Eiffel Tower",
    city: "Paris",
    country: "France",
    latitude: 48.8584,
    longitude: 2.2945,
    yearBuilt: "1889",
    image: "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=1200&q=80",
    historySummary: "Constructed as the entrance arch for the 1889 World's Fair, the Eiffel Tower was designed by Gustave Eiffel. Initially dismissed by French artists and intellectuals as an eyesore, it was saved from demolition by its usefulness as a radio transmitter. Today, it stands as the ultimate global symbol of French romanticism and pioneering industrial design.",
    scenicFunFacts: [
      "The tower expands thermally in summer heat, making it up to 15 centimeters taller.",
      "It is painted entirely by hand every seven years, requiring over sixty tons of paint.",
      "Gustave Eiffel kept a secret, fully-furnished private apartment at the very top summit."
    ],
    narratorVoiceText: "Bonjour and welcome to the marvelous Eiffel Tower, Paris's crown jewel! Standing tall at three hundred and thirty meters, this pioneering puddle-iron cathedral was built in eighteen eighty-nine. If you look at the floating indicators on your AR visor, you can explore the monumental structural arches at the base, inspect Gustave Eiffel's private laboratory at the summit, and trace the intricate cross-lattice engineering designed to withstand gale-force winds.",
    arHighlights: [
      {
        title: "Summit Secret Apartment",
        description: "Gustave Eiffel's private laboratory where he conducted scientific observations and entertained prestigious figures like Thomas Edison.",
        xPercent: 50,
        yPercent: 12
      },
      {
        title: "Double-Deck Elevators",
        description: "Hydraulic-powered cabins designed in 1889 that ascend along the diagonal legs, a triumph of Victorian mechanics.",
        xPercent: 38,
        yPercent: 52
      },
      {
        title: "Monumental Base Arch",
        description: "Four massive curved iron arches that link the masonry piers and anchor the tower with immense aerodynamic stability.",
        xPercent: 50,
        yPercent: 88
      }
    ],
    groundingSources: [
      { title: "La Tour Eiffel - Official Site", url: "https://www.toureiffel.paris/en" },
      { title: "Eiffel Tower History - Britannica", url: "https://www.britannica.com/topic/Eiffel-Tower" }
    ]
  },
  {
    presetId: "statue_of_liberty",
    landmarkName: "Statue of Liberty",
    city: "New York",
    country: "USA",
    latitude: 40.6892,
    longitude: -74.0445,
    yearBuilt: "1886",
    image: "https://images.unsplash.com/photo-1524413840807-0c3cb6fa808d?auto=format&fit=crop&w=1200&q=80",
    historySummary: "A joint gift from the citizens of France and the United States designed by sculptor Frédéric-Auguste Bartholdi, with its structural iron framework engineered by Gustave Eiffel. It depicts Libertas, the Roman goddess of liberty, holding a torch high and a tabula ansata inscribing the Declaration of Independence.",
    scenicFunFacts: [
      "The green color is due to the natural oxidation of its thin copper skin, a patina layer just 2.4 millimeters thick.",
      "The seven spikes on Lady Liberty's crown represent the seven oceans and seven continents of the world.",
      "During heavy storms, the statue can sway up to three inches, and the torch can sway up to five inches."
    ],
    narratorVoiceText: "Welcome to New York Harbor and the majestic Statue of Liberty! Dedicated in eighteen eighty-six, this colossal copper statue served as a beacon for millions of immigrants arriving in America. Using your tactical AR overlay, you can track the mechanical iron skeleton engineered by Gustave Eiffel inside the copper skin, explore the observation crown, and read the poetic tablet held firmly in her left hand.",
    arHighlights: [
      {
        title: "The Golden Torch",
        description: "Coated in 24-karat gold leaf, it symbolizes enlightenment and pathfinder guidance across the seas.",
        xPercent: 58,
        yPercent: 15
      },
      {
        title: "The Halo Crown",
        description: "An array of 25 windows and 7 rays representing the seven seas and the global light of liberty.",
        xPercent: 46,
        yPercent: 28
      },
      {
        title: "Broken Chains at Feet",
        description: "A partially concealed detail of broken shackles symbolizing the end of slavery and tyrannical oppression.",
        xPercent: 48,
        yPercent: 85
      }
    ],
    groundingSources: [
      { title: "Statue of Liberty National Monument", url: "https://www.nps.gov/stli/index.htm" },
      { title: "Statue of Liberty History - Museum", url: "https://www.statueofliberty.org/" }
    ]
  },
  {
    presetId: "colosseum",
    landmarkName: "The Colosseum",
    city: "Rome",
    country: "Italy",
    latitude: 41.8902,
    longitude: 12.4922,
    yearBuilt: "80 AD",
    image: "https://images.unsplash.com/photo-1552832230-c0197dd311b5?auto=format&fit=crop&w=1200&q=80",
    historySummary: "Constructed under the Flavian emperors out of travertine, tuff, and brick-faced concrete, the Colosseum is the largest ancient amphitheater ever built. It hosted gladiatorial combats, mock sea battles, drama, and public executions, serving as the cultural heart of Imperial Rome.",
    scenicFunFacts: [
      "The amphitheater had 80 gated entrances and could comfortably empty its entire capacity of 50,000 spectators in just 15 minutes.",
      "A massive retractable awning called the Velarium was operated by Roman sailors to shade spectators from the sun.",
      "The arena floor had secret trap doors connected to animal cages underneath via sophisticated pulley lifts."
    ],
    narratorVoiceText: "Step back in time to the Roman Empire! You are standing before the legendary Colosseum, inaugurated in the year eighty AD. Look closely at the split-level AR rendering. Above ground, the travertine tiers once held fifty thousand shouting citizens. Beneath the arena floor, notice the hypogeum, a network of tunnels, cages, and elevators designed to deploy wild predators onto the active sands.",
    arHighlights: [
      {
        title: "Imperial Box",
        description: "The premium podium seat reserved entirely for the Roman Emperor and the Vestal Virgins.",
        xPercent: 50,
        yPercent: 42
      },
      {
        title: "The Tunnels (Hypogeum)",
        description: "The elaborate underground staged labyrinth where fighters, equipment, and beasts were kept.",
        xPercent: 50,
        yPercent: 78
      },
      {
        title: "Travertine Outer Ring",
        description: "Once supported by lead pins and majestic arches, the exterior features Corinthian, Ionic, and Doric columns.",
        xPercent: 18,
        yPercent: 32
      }
    ],
    groundingSources: [
      { title: "Parco Archeologico del Colosseo", url: "https://parcocolosseo.it/en" },
      { title: "Colosseum - History Channel", url: "https://www.history.com/topics/ancient-history/colosseum" }
    ]
  },
  {
    presetId: "taj_mahal",
    landmarkName: "Taj Mahal",
    city: "Agra",
    country: "India",
    latitude: 27.1751,
    longitude: 78.0421,
    yearBuilt: "1653",
    image: "https://images.unsplash.com/photo-1564507592333-c60657eea523?auto=format&fit=crop&w=1200&q=80",
    historySummary: "An ivory-white marble mausoleum on the south bank of the Yamuna River, commissioned in 1632 by the Mughal emperor Shah Jahan to house the tomb of his favorite wife, Mumtaz Mahal. It represents the pinnacle of Mughal architecture, blending Indian, Persian, and Islamic artistic traditions.",
    scenicFunFacts: [
      "The marble changes color depending on the time of day, glowing pink in the morning, white at noon, and golden at sunset.",
      "The four corner minarets were deliberately built slightly leaning outward to prevent them from collapsing onto the main dome during earthquakes.",
      "Precious gem inserts like carnelian, lapis lazuli, and jade were embedded in the walls using highly detailed Pietra Dura stonework."
    ],
    narratorVoiceText: "Welcome to the Taj Mahal, the ultimate monument to eternal love! Built in the seventeenth century by Shah Jahan for Mumtaz Mahal. Observe the symmetrical line-up in your AR visualization. The pristine white marble walls are adorned with beautiful Arabic calligraphy and intricate floral reliefs. Note how the minarets align mathematically to create a perfect framing silhouette from every angle.",
    arHighlights: [
      {
        title: "The Onion Dome",
        description: "A spectacular central feature standing 35 meters high, decorated with a lotus-carved finial.",
        xPercent: 50,
        yPercent: 28
      },
      {
        title: "Pietra Dura Inlays",
        description: "Expert floral inlays cutting rare semi-precious stones directly into polished white marble.",
        xPercent: 50,
        yPercent: 55
      },
      {
        title: "Outward Leaning Minarets",
        description: "Ingenious seismic design leaning outwards by three degrees to protect the main dome from falling rubble.",
        xPercent: 10,
        yPercent: 48
      }
    ],
    groundingSources: [
      { title: "Taj Mahal Official Website", url: "https://www.tajmahal.gov.in/" },
      { title: "Taj Mahal UNESCO Heritage", url: "https://whc.unesco.org/en/list/252" }
    ]
  },
  {
    presetId: "mount_fuji",
    landmarkName: "Mount Fuji",
    city: "Shizuoka/Yamanashi",
    country: "Japan",
    latitude: 35.3606,
    longitude: 138.7274,
    yearBuilt: "Ancient Natural Formation",
    image: "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1200&q=80",
    historySummary: "Mount Fuji is an active stratovolcano that erupted last in 1707. It is one of Japan's 'Three Holy Mountains' alongside Mount Tate and Mount Haku. It has been a sacred site of pilgrimage and a deep muse for poets, writers, and painters, most famously highlighted in Hokusai's woodblock series.",
    scenicFunFacts: [
      "Mount Fuji is actually comprised of three separate distinct volcanoes layered on top of each other: Komitake, Ko-Fuji, and Shin-Fuji.",
      "A seasonal post office opens near the summit in summer, allowing climbers to mail letters globally from Japan's highest point.",
      "Its perfectly symmetrical cone shape is extremely rare for stratovolcanoes and has made it a sacred aesthetic archetype."
    ],
    narratorVoiceText: "Konnichiwa! You are gazing upon Mount Fuji, Japan's highest peak at three thousand, seven hundred and seventy-six meters. This sacred active stratovolcano is celebrated for its spiritual significance. Look at your terrain HUD overlay: track the volcanic paths, see where historic shrines sit along the trails, and observe Yamanaka and Kawaguchi, two of the pristine Fuji Five Lakes framing the northern slopes.",
    arHighlights: [
      {
        title: "Summit Crater (Shin-Fuji)",
        description: "An active caldera measuring 500 meters in diameter, considered sacred in Shinto tradition.",
        xPercent: 50,
        yPercent: 18
      },
      {
        title: "Fuji Sengen Shrine",
        description: "Built at the mountain's base to pacify the volcanic spirits and protect climbers seeking the celestial peak.",
        xPercent: 32,
        yPercent: 70
      },
      {
        title: "Volcanic Ash Glaciers",
        description: "Snowcaps that remain frozen high up the slopes through late spring, creating the iconic artistic silhouette.",
        xPercent: 50,
        yPercent: 35
      }
    ],
    groundingSources: [
      { title: "Mount Fuji Official Climbing Guide", url: "https://www.fujisan-climb.jp/en/" },
      { title: "Fuji - Smithsonian Global Volcanism", url: "https://volcano.si.edu/volcano.cfm?vn=283090" }
    ]
  }
];
