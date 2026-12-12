import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Compass,
  Expand,
  MapPin,
  Mountain,
  Sparkles,
  Sun,
  ThumbsDown,
  Ticket,
  X,
} from 'lucide-react';
import borraImg from '../assets/images/araku_borra_caves_1797045475342.jpg';
import chaparaiImg from '../assets/images/araku_chaparai_campfire_1797045475769.jpg';
import katikaImg from '../assets/images/araku_katika_waterfall_1797045475280.jpg';
import padmapuramImg from '../assets/images/araku_padmapuram_pine_1797045475652.jpg';
import valleyImg from '../assets/images/araku_valley_viewpoints_1797045475485.jpg';
import vanajangiImg from '../assets/images/araku_vanajangi_sunrise_1797045474533.jpg';
import { AppTheme } from '../types/dashboard';

interface PlacePhotoFrame {
  src: string;
  fallbackSrc: string;
  caption: string;
  alt: string;
}

interface PlaceStory {
  id: string;
  name: string;
  dayTag: 'Day 1 Araku' | 'Day 2 Sunrise';
  category: 'peaks' | 'caves_falls' | 'gardens' | 'culture';
  distanceLabel: string;
  bestTime: string;
  ticketLabel: string;
  durationLabel: string;
  description: string;
  photos: [PlacePhotoFrame, PlacePhotoFrame, PlacePhotoFrame, PlacePhotoFrame];
  whyVisit: string[];
  whyNotVisit: string[];
}

const PLACE_STORIES: PlaceStory[] = [
  {
    id: 'vanjangi',
    name: 'Vanjangi Hills (Cloud Bed Sunrise)',
    dayTag: 'Day 2 Sunrise',
    category: 'peaks',
    distanceLabel: '124 km · Paderu Summit Trek',
    bestTime: 'At Summit by 06:00 AM',
    ticketLabel: '₹50 hill pass / jeep split',
    durationLabel: 'Avg 1h 45m · Allotted 2h 45m',
    description:
      'Known as the "Meghala Konda" (Hill of Clouds), Vanjangi rewards early risers with an unbroken white sea of clouds drifting below Eastern Ghats peaks right at sunrise.',
    photos: [
      {
        src: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/58/Vanjangi_hills_-_paderu_-_andhrapradesh_%282%29.jpg/1280px-Vanjangi_hills_-_paderu_-_andhrapradesh_%282%29.jpg',
        fallbackSrc: vanajangiImg,
        caption: 'Sea of white clouds below Vanjangi Hills ridge',
        alt: 'Vanjangi Hills Paderu morning cloud bed view',
      },
      {
        src: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a8/Vanjangi_hills_-_paderu_-_andhrapradesh_%284%29.jpg/1280px-Vanjangi_hills_-_paderu_-_andhrapradesh_%284%29.jpg',
        fallbackSrc: valleyImg,
        caption: 'Golden sunrise breaking across the cloud valley',
        alt: 'Sunrise rays glowing above Vanjangi cloud horizon',
      },
      {
        src: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/fa/Vanjangi_hills_-_paderu_-_andhrapradesh_%285%29.jpg/1280px-Vanjangi_hills_-_paderu_-_andhrapradesh_%285%29.jpg',
        fallbackSrc: vanajangiImg,
        caption: 'Hilltop silhouettes watching first dawn light',
        alt: 'Vanjangi hilltop viewpoint overlooking mist valley',
      },
      {
        src: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/bc/New_Year%27s_Dawn_-_Vanjangi_Hilltop_Welcoming_Sunrise_on_January_1st_%281%29.jpg/1280px-New_Year%27s_Dawn_-_Vanjangi_Hilltop_Welcoming_Sunrise_on_January_1st_%281%29.jpg',
        fallbackSrc: padmapuramImg,
        caption: 'Warm orange horizon from the Vanjangi summit plateau',
        alt: 'Dawn sky over Vanjangi Hilltop in winter',
      },
    ],
    whyVisit: [
      'Unforgettable cloud-bed panorama around 06:00 AM sunrise — the standout photo highlight of the entire 2D/1N trip.',
      'Crisp 8–12°C winter mountain breeze with unobstructed 360° views over Paderu valleys.',
      'Shared pre-dawn team trek builds strong group memories as everyone reaches the summit together.',
    ],
    whyNotVisit: [
      'Requires vacating rooms by 03:30 AM and hiking 45–60 minutes uphill in chilly pre-dawn darkness.',
      'Popular winter weekends attract crowded viewpoints; reaching after 06:15 AM risks missing peak cloud cover.',
    ],
  },
  {
    id: 'lambasinghi',
    name: 'Lambasinghi (Kashmir of Andhra)',
    dayTag: 'Day 2 Sunrise',
    category: 'peaks',
    distanceLabel: '112 km · Chintapalli Hills',
    bestTime: '05:30 AM – 07:30 AM',
    ticketLabel: '₹50 entry / local hill fee',
    durationLabel: 'Avg 1h 30m · Allotted 2h 30m',
    description:
      'Famous as the coldest hamlet in Andhra Pradesh, Lambasinghi wakes up wrapped in silver winter fog, misty coffee plantations, pine ridges, and strawberry farms.',
    photos: [
      {
        src: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/de/Lambasinghi_on_a_cloudy_day.jpg/1280px-Lambasinghi_on_a_cloudy_day.jpg',
        fallbackSrc: vanajangiImg,
        caption: 'Thick low-hanging clouds drifting across Lambasinghi slopes',
        alt: 'Cloudy morning view across Lambasinghi hills',
      },
      {
        src: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/45/Plantation_near_Lambasinghi.jpg/1280px-Plantation_near_Lambasinghi.jpg',
        fallbackSrc: valleyImg,
        caption: 'Terraced green plantations surrounded by misty hills',
        alt: 'Green plantation slopes near Lambasinghi',
      },
      {
        src: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/35/Strawberry_farm_in_Lambasinghi.jpg/1280px-Strawberry_farm_in_Lambasinghi.jpg',
        fallbackSrc: padmapuramImg,
        caption: 'Cool-weather strawberry & pepper farms along the hillside',
        alt: 'Strawberry farm terrace in Lambasinghi',
      },
      {
        src: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a6/Vanjangi_hills_-_paderu_-_andhrapradesh_%287%29.jpg/1280px-Vanjangi_hills_-_paderu_-_andhrapradesh_%287%29.jpg',
        fallbackSrc: chaparaiImg,
        caption: 'Misty dawn valley ridges around Chintapalli–Paderu road',
        alt: 'Eastern Ghats mountain mist at dawn',
      },
    ],
    whyVisit: [
      'Sub-10°C winter mornings create true hill-station chill unmatched anywhere else in coastal Andhra.',
      'Gentle viewpoints near Thajangi Reservoir require less strenuous climbing than Vanjangi.',
      'Fresh roadside pepper, coffee, and seasonal winter strawberry stalls right beside the viewpoints.',
    ],
    whyNotVisit: [
      'Adds noticeable south-west detour driving distance compared to staying along the Araku–Paderu corridor.',
      'Heavy fog occasionally blankets distant ridges completely until 07:15 AM, reducing early visibility.',
    ],
  },
  {
    id: 'viewpoints',
    name: 'View Points (Galikonda & Ananthagiri)',
    dayTag: 'Day 1 Araku',
    category: 'peaks',
    distanceLabel: '85 km · Araku Ghat Highway',
    bestTime: '08:00 AM – 09:00 AM',
    ticketLabel: '₹10 / free roadside pull-off',
    durationLabel: 'Avg 25m · Allotted 40m',
    description:
      'Perched above 4,300 feet along the climb from Ananthagiri, Galikonda Viewpoint commands sweeping bird’s-eye panoramas of winding ghat roads and layered green Eastern Ghats ridges.',
    photos: [
      {
        src: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c0/Galikonda_Araku.jpg/1280px-Galikonda_Araku.jpg',
        fallbackSrc: valleyImg,
        caption: 'Galikonda hilltop ridge overlooking endless Eastern Ghats folds',
        alt: 'Galikonda Viewpoint landscape in Araku Valley',
      },
      {
        src: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e0/Araku_Valley_from_Galikonda_View_Point_01.jpg/1280px-Araku_Valley_from_Galikonda_View_Point_01.jpg',
        fallbackSrc: valleyImg,
        caption: 'Deep valley perspective seen from Galikonda summit curve',
        alt: 'Araku Valley view from Galikonda View Point',
      },
      {
        src: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/30/Araku_Valley_from_Galikonda_View_Point%2C_Panoramic.jpg/1280px-Araku_Valley_from_Galikonda_View_Point%2C_Panoramic.jpg',
        fallbackSrc: vanajangiImg,
        caption: 'Wide panoramic stretch across green hills and cloud shadows',
        alt: 'Panoramic view of Araku Valley from Galikonda',
      },
      {
        src: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/06/Ananthagiri_forest_in_AP_W_IMG_9371.jpg/1280px-Ananthagiri_forest_in_AP_W_IMG_9371.jpg',
        fallbackSrc: padmapuramImg,
        caption: 'Dense emerald forest slopes along the Ananthagiri ascent',
        alt: 'Ananthagiri hills dense green forest cover',
      },
    ],
    whyVisit: [
      'Zero detour: sits directly along the main morning climb to Araku right after breakfast.',
      'Highest panoramic lookout in Andhra Pradesh — crisp morning light makes group photos shine.',
      'Practically zero entry cost (₹10 or free) while delivering classic hill-station scenery.',
    ],
    whyNotVisit: [
      'Quick photo stop rather than an activity hub; strong chilly gusts along the open ridge.',
      'Afternoon haze reduces valley contrast if visited after 11:30 AM.',
    ],
  },
  {
    id: 'borra_caves',
    name: 'Borra Caves',
    dayTag: 'Day 1 Araku',
    category: 'caves_falls',
    distanceLabel: '90 km from Vizag',
    bestTime: '08:45 AM – 10:15 AM',
    ticketLabel: '₹60 APTDC entry',
    durationLabel: 'Avg 60m · Allotted 90m',
    description:
      'Carved over millions of years by the Gosthani River through karstic limestone, Borra Caves stretches 80 meters deep with towering stalactites and stalagmites lit in dramatic jewel tones.',
    photos: [
      {
        src: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/70/Borra_Cave.jpg/1280px-Borra_Cave.jpg',
        fallbackSrc: borraImg,
        caption: 'Illuminated cavern vault & dramatic natural limestone formations',
        alt: 'Colorful lit limestone formations inside Borra Caves',
      },
      {
        src: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d9/Borra_caves_1.jpg/1280px-Borra_caves_1.jpg',
        fallbackSrc: borraImg,
        caption: 'Sculpted ancient stalactite pillars inside the main hall',
        alt: 'Borra Caves interior rock formations',
      },
      {
        src: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a3/Borra_caves_4.jpg/1280px-Borra_caves_4.jpg',
        fallbackSrc: borraImg,
        caption: 'Natural skylight opening over lush forested limestone cliff',
        alt: 'Borra Caves stone steps and lit cavern arch',
      },
      {
        src: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f3/Entrance_to_Borra_caves_from_above_03.jpg/1280px-Entrance_to_Borra_caves_from_above_03.jpg',
        fallbackSrc: valleyImg,
        caption: 'Stairway descent from upper Ananthagiri valley entrance',
        alt: 'Entrance stairway descending into Borra Caves',
      },
    ],
    whyVisit: [
      'One of India’s largest and deepest natural limestone caverns — genuinely awe-inspiring scale.',
      'Paved pathways with railings and vivid lighting make navigation safe and memorable for first-timers.',
      'Zero detour: positioned right beside the main highway before entering Araku plateau.',
    ],
    whyNotVisit: [
      'Requires climbing ~350 steep stone steps down and back up, which tires knees on a packed day.',
      'Warm, humid interior with mild bat scent and long queues if reached after 11:00 AM.',
    ],
  },
  {
    id: 'katika_waterfalls',
    name: 'Katika Waterfalls',
    dayTag: 'Day 1 Araku',
    category: 'caves_falls',
    distanceLabel: '95 km · Beside Borra Caves',
    bestTime: '09:30 AM – 11:30 AM',
    ticketLabel: '₹270 (₹250 4x4 jeep + ₹20 entry)',
    durationLabel: 'Avg 65m · Allotted 95m',
    description:
      'Tucked deep inside bamboo jungle off Borra Caves, Katika Waterfalls combines an adrenaline-packed off-road gypsy jeep ride with a brisk forest hike to a 50-foot granite cascade.',
    photos: [
      {
        src: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3f/Katiki_waterfalls_cool.jpg/1280px-Katiki_waterfalls_cool.jpg',
        fallbackSrc: katikaImg,
        caption: 'White cascade dropping cleanly over dark granite cliff',
        alt: 'Katiki Waterfalls plunging over forested rock face',
      },
      {
        src: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/97/Katiki_waterfalls_%28February_2016%29.jpg/1280px-Katiki_waterfalls_%28February_2016%29.jpg',
        fallbackSrc: katikaImg,
        caption: 'Refreshing pool and spray at the base of the falls',
        alt: 'Students and visitors enjoying Katiki Waterfalls splash pool',
      },
      {
        src: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/92/Long_Exposure_shot_in_a_canal_near_Katiki_Waterfalls_1.jpg/1280px-Long_Exposure_shot_in_a_canal_near_Katiki_Waterfalls_1.jpg',
        fallbackSrc: chaparaiImg,
        caption: 'Crystal forest stream flowing down from Katika gorge',
        alt: 'Silky forest stream near Katiki Waterfalls',
      },
      {
        src: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d0/Long_Exposure_shot_in_a_canal_near_Katiki_Waterfalls_2.jpg/1280px-Long_Exposure_shot_in_a_canal_near_Katiki_Waterfalls_2.jpg',
        fallbackSrc: valleyImg,
        caption: 'Mossy mountain boulders along the forest jeep trail',
        alt: 'Clean rocky stream near Katiki Waterfalls trail',
      },
    ],
    whyVisit: [
      'Thrilling 4x4 open-jeep off-road ride across streams and forested tribal trails.',
      'Refreshing ice-cold mountain spray plus famous hot bamboo chicken stalls at the trailhead.',
      'High student favorite combining adventure transit with waterfall photography.',
    ],
    whyNotVisit: [
      'Highest per-student activity fee on Day 1 (~₹270 total) and adds ~95 minutes to the schedule.',
      'Mossy boulders near the base pool get slippery; extra change of clothes recommended.',
    ],
  },
  {
    id: 'wooden_bridge',
    name: 'Wooden Bridge (Kothaguda)',
    dayTag: 'Day 1 Araku',
    category: 'gardens',
    distanceLabel: '102 km · Highway Pine Stretch',
    bestTime: '11:00 AM – 12:30 PM',
    ticketLabel: '₹20 entry',
    durationLabel: 'Avg 20m · Allotted 30m',
    description:
      'A charming rustic timber walkway spanning a shaded forest brook near Kothaguda, surrounded by tall eucalyptus and pine trunks right along the Araku highway.',
    photos: [
      {
        src: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a0/Wooden_bridge_in_the_forest_with_water.jpg/1280px-Wooden_bridge_in_the_forest_with_water.jpg',
        fallbackSrc: padmapuramImg,
        caption: 'Timber plank bridge crossing clear woodland stream',
        alt: 'Wooden bridge spanning lush green forest stream',
      },
      {
        src: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/34/Wooden_bridge_in_forest_1.jpg/1280px-Wooden_bridge_in_forest_1.jpg',
        fallbackSrc: padmapuramImg,
        caption: 'Shaded forest walkway flanked by tall woodland canopy',
        alt: 'Forest footbridge surrounded by greenery',
      },
      {
        src: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/05/Wooden_bridge_in_the_rain_forest.jpg/1280px-Wooden_bridge_in_the_rain_forest.jpg',
        fallbackSrc: katikaImg,
        caption: 'Verdant monsoon foliage framing the timber crossing',
        alt: 'Wooden trail bridge inside lush dense forest',
      },
      {
        src: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/50/Vizag_Nature_26.jpg/1280px-Vizag_Nature_26.jpg',
        fallbackSrc: valleyImg,
        caption: 'Peaceful Vizag–Araku forest roadside scenery',
        alt: 'Natural tree-lined corridor in Visakhapatnam hills',
      },
    ],
    whyVisit: [
      'Zero detour: right beside the main highway into Araku for an easy 25-minute photo break.',
      'Affordable ₹20 entry with atmospheric wooden railings perfect for quick group reels.',
      'Great leg-stretching pitstop between Borra/Katika and Araku town lunch.',
    ],
    whyNotVisit: [
      'Compact attraction — mainly a short walk & photo bridge rather than an hour-long park.',
      'Can feel crowded briefly when multiple college buses pull over at once.',
    ],
  },
  {
    id: 'pinery',
    name: 'Pinery Garden',
    dayTag: 'Day 1 Araku',
    category: 'gardens',
    distanceLabel: '115 km · Padmapuram Road',
    bestTime: '11:30 AM – 03:30 PM',
    ticketLabel: '₹10 entry',
    durationLabel: 'Avg 30m · Allotted 45m',
    description:
      'Rows of towering sky-high pine trees carpeting the ground in golden needles, filtering crisp afternoon sunbeams into natural cathedral-like photo corridors.',
    photos: [
      {
        src: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9a/Pine_trees_at_Araku.jpg/1280px-Pine_trees_at_Araku.jpg',
        fallbackSrc: padmapuramImg,
        caption: 'Araku Valley’s iconic tall pine groves along shaded slopes',
        alt: 'Tall pine trees at Araku Pinery',
      },
      {
        src: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/21/Uttarakhand_Pine_Forest.jpg/1280px-Uttarakhand_Pine_Forest.jpg',
        fallbackSrc: padmapuramImg,
        caption: 'Symmetrical pine tree trunks casting warm afternoon shade',
        alt: 'Indian mountain pine forest grove',
      },
      {
        src: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c4/2026-08-09_Pine_forest_in_Ferrel_1.jpg/1280px-2026-08-09_Pine_forest_in_Ferrel_1.jpg',
        fallbackSrc: padmapuramImg,
        caption: 'Soft pine-needle carpet trail ideal for relaxed walks',
        alt: 'Sunlight filtering through tall pine forest',
      },
      {
        src: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ee/2026-08-09_Pine_forest_in_Ferrel_2.jpg/1280px-2026-08-09_Pine_forest_in_Ferrel_2.jpg',
        fallbackSrc: valleyImg,
        caption: 'Crisp dappled sunlight inside deep pine woodland',
        alt: 'Sunbeams peeking between straight pine trunks',
      },
    ],
    whyVisit: [
      'Dreamy symmetrical pine photography spot at practically negligible cost (₹10 entry).',
      'Flat, breezy, shaded woodland — relaxing spot right after a 2-hour group lunch.',
      'Only 1–2 km from Padmapuram Gardens so transit time is virtually zero.',
    ],
    whyNotVisit: [
      'Purely a scenic walk and photo location; no rides, boating, or adventure activities inside.',
      'Needs good natural daylight — loses visual magic after 05:15 PM.',
    ],
  },
  {
    id: 'sunflower',
    name: 'Sunflower Spot',
    dayTag: 'Day 1 Araku',
    category: 'gardens',
    distanceLabel: '115 km · Araku Farmlands',
    bestTime: '02:00 PM – 04:00 PM',
    ticketLabel: '₹20 farm photo pass',
    durationLabel: 'Avg 20m · Allotted 30m',
    description:
      'Vibrant seasonal golden-yellow sunflower fields framed against misty blue Eastern Ghats hilltops along the Paderu–Araku road during winter bloom.',
    photos: [
      {
        src: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e6/Sunflower_field_tnau.jpg/1280px-Sunflower_field_tnau.jpg',
        fallbackSrc: valleyImg,
        caption: 'Bright golden sunflower blossoms under clear winter skies',
        alt: 'Blooming Indian sunflower farm field',
      },
      {
        src: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f6/Sunflower_field_-_panoramio_%2811%29.jpg/1280px-Sunflower_field_-_panoramio_%2811%29.jpg',
        fallbackSrc: valleyImg,
        caption: 'Rows of yellow blooms facing warm afternoon sunlight',
        alt: 'Golden sunflower plantation landscape',
      },
      {
        src: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/43/Sunflower_field_at_sunset.jpg/1280px-Sunflower_field_at_sunset.jpg',
        fallbackSrc: chaparaiImg,
        caption: 'Golden-hour glow across open valley flower fields',
        alt: 'Sunflower field glowing in late afternoon sun',
      },
      {
        src: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/32/Araku_green_Valley.jpg/1280px-Araku_green_Valley.jpg',
        fallbackSrc: valleyImg,
        caption: 'Surrounding fertile valley ridges framing Araku farms',
        alt: 'Lush green Araku Valley countryside',
      },
    ],
    whyVisit: [
      'Bright yellow contrast against deep green valley hills pops extraordinarily in group photos.',
      'Quick 25-minute stop near town that fits smoothly alongside Pinery & Padmapuram.',
      'Very budget-friendly (₹20 per person paid directly to local farm caretakers).',
    ],
    whyNotVisit: [
      'Strictly seasonal: full golden bloom depends on winter crop cycles (Dec–Feb best).',
      'Open sun with minimal shade; narrow farm pathways require staying careful not to crush crops.',
    ],
  },
  {
    id: 'padmapuram_gardens',
    name: 'Padmapuram Gardens',
    dayTag: 'Day 1 Araku',
    category: 'gardens',
    distanceLabel: '116 km · Central Araku',
    bestTime: '02:00 PM – 04:00 PM',
    ticketLabel: '₹60 entry (tree huts extra)',
    durationLabel: 'Avg 50m · Allotted 70m',
    description:
      'Historic 26-acre botanical garden established during WWII, now brimming with rare rose beds, stone sculptures, towering eucalyptus, a toy train track, and elevated wooden tree-top huts.',
    photos: [
      {
        src: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/91/Padmapuram_gardens._Arakuvalley_%2821%29.JPG/1280px-Padmapuram_gardens._Arakuvalley_%2821%29.JPG',
        fallbackSrc: padmapuramImg,
        caption: 'Manicured flower lawns and shaded walkways inside Padmapuram',
        alt: 'Padmapuram Botanical Gardens Araku Valley lawns',
      },
      {
        src: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/49/Padmapuram_gardens._Arakuvalley_%2826%29.JPG/1280px-Padmapuram_gardens._Arakuvalley_%2826%29.JPG',
        fallbackSrc: padmapuramImg,
        caption: 'Botanical arches and lush seasonal blooms across the grounds',
        alt: 'Floral garden pathways at Padmapuram Gardens',
      },
      {
        src: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/db/Hut_in_araku_valley.jpg/1280px-Hut_in_araku_valley.jpg',
        fallbackSrc: chaparaiImg,
        caption: 'Suspended wooden tree-top huts perched 10 feet above the ground',
        alt: 'Tree-top hut inside Padmapuram Gardens Araku',
      },
      {
        src: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4d/Greenery_of_Araku_hills.jpg/1280px-Greenery_of_Araku_hills.jpg',
        fallbackSrc: valleyImg,
        caption: 'Green wooded hills visible behind the botanical parklands',
        alt: 'Greenery of Araku hills surrounding gardens',
      },
    ],
    whyVisit: [
      'Spacious, well-paved lawns ideal for relaxing group hangs, photos by the tree huts, and snacks.',
      'Rich botanical diversity with shaded gazebos that keep mid-afternoon walking comfortable.',
      'Zero detour inside Araku town, right beside Pinery & Tribal Museum.',
    ],
    whyNotVisit: [
      'Toy train service can occasionally be paused for maintenance on weekdays.',
      'Feels gentler and less adventurous if the group prefers waterfalls and rugged trails.',
    ],
  },
  {
    id: 'tribal_museum',
    name: 'Tribal Museum',
    dayTag: 'Day 1 Araku',
    category: 'culture',
    distanceLabel: '117 km · Araku Town Center',
    bestTime: '03:00 PM – 04:30 PM',
    ticketLabel: '₹20 APTDC ticket',
    durationLabel: 'Avg 35m · Allotted 55m',
    description:
      'Built from traditional mud and clay, the Araku Tribal Museum brings 19 Eastern Ghats indigenous communities to life through clay dioramas, tribal jewelry, tools, pottery, and an open Dhimsa dance courtyard.',
    photos: [
      {
        src: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9a/Araku_Tribal_Museum_in_Araku.jpg_24.jpg/1280px-Araku_Tribal_Museum_in_Araku.jpg_24.jpg',
        fallbackSrc: borraImg,
        caption: 'Traditional tribal hut entrance & terracotta folk courtyard',
        alt: 'Araku Tribal Museum exterior courtyard',
      },
      {
        src: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e2/Araku_Tribal_Museum_in_Araku_valley_08.jpg/1280px-Araku_Tribal_Museum_in_Araku_valley_08.jpg',
        fallbackSrc: borraImg,
        caption: 'Cultural exhibits depicting indigenous harvest & music',
        alt: 'Araku Tribal Museum life-size cultural diorama',
      },
      {
        src: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/43/Araku_Tribal_Museum_in_Araku_valley_12.jpg/1280px-Araku_Tribal_Museum_in_Araku_valley_12.jpg',
        fallbackSrc: valleyImg,
        caption: 'Traditional ceremonial art and Eastern Ghats heritage craft',
        alt: 'Traditional tribal sculpture at Araku Museum',
      },
      {
        src: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/47/Araku_Tribal_Museum_at_Araku_in_Andhra_Pradesh_05.jpg/1280px-Araku_Tribal_Museum_at_Araku_in_Andhra_Pradesh_05.jpg',
        fallbackSrc: padmapuramImg,
        caption: 'Mud-walled museum galleries & artisan craft showcase',
        alt: 'Araku Tribal Museum architectural courtyard in Andhra Pradesh',
      },
    ],
    whyVisit: [
      'Deeply authentic look at Eastern Ghats tribal heritage, traditional Dhimsa instruments, and handcrafts.',
      'Super affordable (₹20 ticket) and walking-distance / 2-minute hop from Coffee Museum.',
      'Artisan handicraft stalls inside let students pick up authentic bamboo crafts and spice packs.',
    ],
    whyNotVisit: [
      'Indoor exhibition format feels quiet compared to outdoor viewpoints or waterfalls.',
      'Evening closing hours (~06:00 PM) require visiting before dusk.',
    ],
  },
  {
    id: 'coffee_museum',
    name: 'Coffee Museum & Plantations',
    dayTag: 'Day 1 Araku',
    category: 'culture',
    distanceLabel: '118 km · Central Araku',
    bestTime: '03:30 PM – 05:15 PM',
    ticketLabel: '₹10 entry (+ optional tasting)',
    durationLabel: 'Avg 35m · Allotted 55m',
    description:
      'World-famous for organic tribal-grown Arabica, Araku’s Coffee Museum pairs bean-to-cup heritage murals and clay dioramas with an aromatic tasting bar serving freshly brewed filter coffee and cold brews.',
    photos: [
      {
        src: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5e/Araku_Valley_coffee_plantations_in_Ananthagiri_hills_in_Andhra_Pradesh_01.jpg/1280px-Araku_Valley_coffee_plantations_in_Ananthagiri_hills_in_Andhra_Pradesh_01.jpg',
        fallbackSrc: valleyImg,
        caption: 'Shade-grown Araku Arabica coffee estates on forested hills',
        alt: 'Araku Valley coffee plantations in Ananthagiri hills',
      },
      {
        src: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/bc/Araku_Valley_coffee_plantations_in_Ananthagiri_hills_in_Andhra_Pradesh_04.jpg/1280px-Araku_Valley_coffee_plantations_in_Ananthagiri_hills_in_Andhra_Pradesh_04.jpg',
        fallbackSrc: padmapuramImg,
        caption: 'Lush pepper vines intertwined with tall silver oak coffee shade',
        alt: 'Araku organic coffee plantation rows',
      },
      {
        src: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/69/Araku_Valley_coffee_plantations_in_Ananthagiri_hills_in_Andhra_Pradesh_09.jpg/1280px-Araku_Valley_coffee_plantations_in_Ananthagiri_hills_in_Andhra_Pradesh_09.jpg',
        fallbackSrc: valleyImg,
        caption: 'Terraced estate pathways dotted with ripe coffee cherries',
        alt: 'Ripening coffee shrubs in Araku hills',
      },
      {
        src: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c5/Roasted_coffee_beans.jpg/1280px-Roasted_coffee_beans.jpg',
        fallbackSrc: borraImg,
        caption: 'Freshly roasted dark-brown Arabica beans ready for tasting',
        alt: 'Freshly roasted organic Arabica coffee beans',
      },
    ],
    whyVisit: [
      'Aromatic late-afternoon energy recharge with hot authentic Araku Arabica coffee & dark chocolate.',
      'Only ₹10 entry right in Araku town center alongside Tribal Museum & Chocolate Factory.',
      'Great spot to buy organic ground coffee bags and flavored chocolate souvenirs.',
    ],
    whyNotVisit: [
      'Actual specialty coffees and packaged beans inside the cafe cost extra (~₹80–₹250).',
      'Cafe counters get busy around 04:30–05:30 PM when evening tour groups converge.',
    ],
  },
  {
    id: 'chocolate_factory',
    name: 'Chocolate Factory',
    dayTag: 'Day 1 Araku',
    category: 'culture',
    distanceLabel: '118 km · Coffee Museum Complex',
    bestTime: '04:00 PM – 05:30 PM',
    ticketLabel: 'Free entry (pay per bar)',
    durationLabel: 'Avg 20m · Allotted 30m',
    description:
      'Co-located right inside the Araku Coffee House & Chocolate complex, visitors see artisan chocolate tempering and choose from roasted almond, coffee-infused, spiced chili, and dark cocoa bars.',
    photos: [
      {
        src: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/63/Chocolate_Bars_%26_Cocoa_Fruit.jpg/1280px-Chocolate_Bars_%26_Cocoa_Fruit.jpg',
        fallbackSrc: borraImg,
        caption: 'Artisanal dark chocolate slabs beside fresh tropical cocoa',
        alt: 'Craft chocolate bars with cocoa pods',
      },
      {
        src: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5f/Green_and_Black%27s_dark_chocolate_bar_1.jpg/1280px-Green_and_Black%27s_dark_chocolate_bar_1.jpg',
        fallbackSrc: chaparaiImg,
        caption: 'Rich single-origin roasted dark cocoa bars & tasting squares',
        alt: 'Artisan dark chocolate squares',
      },
      {
        src: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/70/Chocolate_making.jpg/1280px-Chocolate_making.jpg',
        fallbackSrc: borraImg,
        caption: 'Glossy tempered chocolate swirling inside small-batch mixers',
        alt: 'Chocolate tempering and mixing process',
      },
      {
        src: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/27/Chocolate_making2.jpg/1280px-Chocolate_making2.jpg',
        fallbackSrc: padmapuramImg,
        caption: 'Hand-molded gourmet chocolate assortments ready to pack',
        alt: 'Freshly molded artisan chocolates',
      },
    ],
    whyVisit: [
      'Zero extra bus movement — steps away from Coffee Museum for effortless souvenir shopping.',
      'Free entry with free flavor samples of roasted-coffee, cashew, and fruit chocolates.',
      'Everyone loves grabbing fresh homemade chocolates before evening campfire night.',
    ],
    whyNotVisit: [
      'Small boutique shop rather than a full industrial factory tour.',
      'Impulse gift purchases can add ₹150–₹400 to personal spending quickly.',
    ],
  },
  {
    id: 'hot_air_balloon',
    name: 'Hot Air Balloon',
    dayTag: 'Day 1 Araku',
    category: 'gardens',
    distanceLabel: '119 km · Araku Open Grounds',
    bestTime: '04:30 PM – 05:30 PM (Calm Winds)',
    ticketLabel: '₹1,200 optional ride',
    durationLabel: 'Avg 30m · Allotted 45m',
    description:
      'Tethered colorful hot air balloon ascents held in open Araku meadows, lifting riders above emerald paddies and surrounding mountain rims during calm early mornings or late afternoons.',
    photos: [
      {
        src: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/89/Cappadocia_Balloon_Inflating_Wikimedia_Commons.JPG/1280px-Cappadocia_Balloon_Inflating_Wikimedia_Commons.JPG',
        fallbackSrc: vanajangiImg,
        caption: 'Vibrant hot air balloon inflating with burner glow before lift-off',
        alt: 'Colorful hot air balloon inflating on open meadow',
      },
      {
        src: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/91/Leon_hot_air_balloon_festival_2010.jpg/1280px-Leon_hot_air_balloon_festival_2010.jpg',
        fallbackSrc: valleyImg,
        caption: 'Bright balloon canopy floating high above scenic open ground',
        alt: 'Hot air balloon rising into clear sky',
      },
      {
        src: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/99/Hot-air_balloon_in_Tambov_-_02.jpg/1280px-Hot-air_balloon_in_Tambov_-_02.jpg',
        fallbackSrc: valleyImg,
        caption: 'Aerial basket lift overlooking green countryside horizon',
        alt: 'Hot air balloon hovering over green valley',
      },
      {
        src: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/43/Inside_of_a_hot_air_balloon.jpg/1280px-Inside_of_a_hot_air_balloon.jpg',
        fallbackSrc: chaparaiImg,
        caption: 'Glowing nylon dome during flame ignition prep',
        alt: 'Inside view of colorful hot air balloon dome',
      },
    ],
    whyVisit: [
      'Unique bucket-list aerial perspective overlooking Araku’s bowl-shaped green valley.',
      'Even students who choose not to ride enjoy awesome golden-hour photos with the glowing balloon.',
      'Can be treated as an optional individual add-on without forcing the whole group budget up.',
    ],
    whyNotVisit: [
      'Priciest individual ticket on the itinerary (₹1,200/person) for a short ~8–10 minute tethered lift.',
      'Weather-dependent: gusty afternoon winds frequently pause operations on short notice.',
    ],
  },
  {
    id: 'balda_caves',
    name: 'Balda Caves',
    dayTag: 'Day 1 Araku',
    category: 'caves_falls',
    distanceLabel: '122 km · Quiet Offbeat Trail',
    bestTime: '04:30 PM – 05:30 PM',
    ticketLabel: '₹20 entry',
    durationLabel: 'Avg 25m · Allotted 40m',
    description:
      'A peaceful off-the-beaten-path limestone crevice tucked quietly in green forest hills near Araku, offering natural rock corridors without the commercial tour-bus crowds of Borra.',
    photos: [
      {
        src: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9f/Limestone_cave_at_andaman_5.jpg/1280px-Limestone_cave_at_andaman_5.jpg',
        fallbackSrc: borraImg,
        caption: 'Raw untouched limestone arches & natural mossy rock crevices',
        alt: 'Natural limestone cave interior formations',
      },
      {
        src: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9a/Limestone_cave_at_andaman_4.jpg/1280px-Limestone_cave_at_andaman_4.jpg',
        fallbackSrc: borraImg,
        caption: 'Textured mineral stone walls sculpted over centuries',
        alt: 'Rough textured limestone cave corridor',
      },
      {
        src: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/23/Limestone_cave_at_andaman_8.jpg/1280px-Limestone_cave_at_andaman_8.jpg',
        fallbackSrc: borraImg,
        caption: 'Cool rocky cavern passage framed by wild greenery',
        alt: 'Natural rock cavern opening in forest',
      },
      {
        src: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d8/Entrance_to_Borra_caves_from_above_01.jpg/1280px-Entrance_to_Borra_caves_from_above_01.jpg',
        fallbackSrc: valleyImg,
        caption: 'Forested Eastern Ghats hillslope leading toward cave opening',
        alt: 'Forested rock steps leading into limestone valley cave',
      },
    ],
    whyVisit: [
      'Unhurried, crowd-free cavern experience for ₹20 per person.',
      'Raw unlit cave atmosphere appeals to explorers who prefer natural forest trails.',
      'Close enough to Dumbriguda–Chaparai loop that it pairs smoothly late afternoon.',
    ],
    whyNotVisit: [
      'Much smaller than Borra Caves — feels underwhelming if visited right after Borra on the same day.',
      'Minimal internal lighting; needs phone flashlights and sturdy walking shoes.',
    ],
  },
  {
    id: 'chaparai',
    name: 'Chaparai Water Cascade',
    dayTag: 'Day 1 Araku',
    category: 'caves_falls',
    distanceLabel: '128 km · Dumbriguda Rd',
    bestTime: '05:00 PM – 06:30 PM (Sunset Golden Hour)',
    ticketLabel: '₹10 entry',
    durationLabel: 'Avg 45m · Allotted 70m',
    description:
      'Wide wave-carved granite slabs where cool mountain water glides smoothly down stepped rock pools — the ultimate golden-hour group splash spot right before our 08:00 PM resort check-in and 1-hour musical campfire.',
    photos: [
      {
        src: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/bb/Beauty_of_rocks.jpg/1280px-Beauty_of_rocks.jpg',
        fallbackSrc: chaparaiImg,
        caption: 'Smooth sculpted granite boulders and shallow cascading stream',
        alt: 'Water cascading over smooth rocks at stream cascade',
      },
      {
        src: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a8/Milky_stream.jpg/1280px-Milky_stream.jpg',
        fallbackSrc: chaparaiImg,
        caption: 'Crisp frothy mountain stream rushing down natural rock ledges',
        alt: 'White foaming water stream flowing over smooth granite slabs',
      },
      {
        src: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c1/Long_Exposure_shot_in_a_canal_near_Katiki_Waterfalls_3.jpg/1280px-Long_Exposure_shot_in_a_canal_near_Katiki_Waterfalls_3.jpg',
        fallbackSrc: katikaImg,
        caption: 'Clear cool valley water swirling around smooth river stones',
        alt: 'Clear mountain stream cascade over natural rock steps',
      },
      {
        src: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7e/Long_Exposure_shot_in_a_canal_near_Katiki_Waterfalls_4.jpg/1280px-Long_Exposure_shot_in_a_canal_near_Katiki_Waterfalls_4.jpg',
        fallbackSrc: valleyImg,
        caption: 'Evening woodland water flow surrounded by Araku greens',
        alt: 'Gentle rock cascade in lush green hills',
      },
    ],
    whyVisit: [
      'Wide flat stone cascades let the entire student group safely wade, splash water, and chill together.',
      'Golden-hour light at 05:00 PM turns wet stone sheets mirror-bright right before hotel check-in & campfire.',
      'Practically free (₹10 entry) and ranked near #1 across student preferences.',
    ],
    whyNotVisit: [
      'Wet granite slabs can be slippery — avoid running and wear gripped sandals or go barefoot carefully.',
      'Gets cool after sunset at 06:15 PM, so pack a dry towel and hoodie for the bus ride back.',
    ],
  },
];

interface PlacesGuideProps {
  theme: AppTheme;
  onNavigateBudget?: () => void;
}

export const PlacesGuide: React.FC<PlacesGuideProps> = ({
  theme,
  onNavigateBudget,
}) => {
  const [filterCat, setFilterCat] = useState<'all' | PlaceStory['category']>('all');
  const [activePhotoIndex, setActivePhotoIndex] = useState<Record<string, number>>({});
  const [failedUrls, setFailedUrls] = useState<Record<string, boolean>>({});
  const [lightbox, setLightbox] = useState<{
    placeName: string;
    frame: PlacePhotoFrame;
  } | null>(null);

  const visiblePlaces = useMemo(() => {
    if (filterCat === 'all') return PLACE_STORIES;
    return PLACE_STORIES.filter((p) => p.category === filterCat);
  }, [filterCat]);

  const counts = useMemo(() => {
    return {
      all: PLACE_STORIES.length,
      peaks: PLACE_STORIES.filter((p) => p.category === 'peaks').length,
      caves_falls: PLACE_STORIES.filter((p) => p.category === 'caves_falls').length,
      gardens: PLACE_STORIES.filter((p) => p.category === 'gardens').length,
      culture: PLACE_STORIES.filter((p) => p.category === 'culture').length,
    };
  }, []);

  const isBlue = theme === 'blue';

  const filterTabs: Array<{ id: 'all' | PlaceStory['category']; label: string }> = [
    { id: 'all', label: `All Places (${counts.all})` },
    { id: 'peaks', label: `Sunrise & Viewpoints (${counts.peaks})` },
    { id: 'caves_falls', label: `Caves & Waterfalls (${counts.caves_falls})` },
    { id: 'gardens', label: `Gardens, Bridge & Balloon (${counts.gardens})` },
    { id: 'culture', label: `Museums, Coffee & Chocolate (${counts.culture})` },
  ];

  const resolveSrc = (frame: PlacePhotoFrame) =>
    failedUrls[frame.src] ? frame.fallbackSrc : frame.src;

  const markFailed = (src: string) => {
    setFailedUrls((prev) => (prev[src] ? prev : { ...prev, [src]: true }));
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <section className="araku-card-hover rounded-2xl border border-emerald-900/12 bg-white p-5 sm:p-6 shadow-xs blue:border-blue-200 blue:bg-white dark:border-emerald-800/50 dark:bg-[#0e1e1a]">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-700 blue:text-blue-600 dark:text-emerald-400">
              <Compass className="h-4 w-4" />
              <span>Public Araku Valley Visual Guide · All {PLACE_STORIES.length} Places</span>
            </div>
            <h2 className="mt-1.5 text-xl sm:text-2xl font-extrabold tracking-tight text-emerald-950 blue:text-slate-900 dark:text-emerald-50">
              Every Araku &amp; Sunrise Stop: Title, Real Photos, Pros &amp; Cons
            </h2>
            <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-emerald-800/80 blue:text-slate-600 dark:text-emerald-200/80">
              Explore all {PLACE_STORIES.length} individual destinations — each presented clearly from Title to clean real photography to honest Why Visit vs. Why Skip guidance.
            </p>
          </div>

          {onNavigateBudget && (
            <button
              type="button"
              onClick={onNavigateBudget}
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-emerald-600 px-4 text-xs font-semibold text-white shadow-xs transition-all hover:-translate-y-0.5 hover:bg-emerald-700 hover:shadow-md blue:bg-blue-600 blue:hover:bg-blue-700"
            >
              <Sparkles className="h-4 w-4" />
              <span>Plan Route &amp; Budget</span>
            </button>
          )}
        </div>

        {/* Category Filter Tabs */}
        <div className="mt-5 flex flex-wrap gap-2 border-t border-emerald-900/10 pt-4 blue:border-blue-100 dark:border-emerald-800/50">
          {filterTabs.map((tab) => {
            const active = filterCat === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilterCat(tab.id)}
                className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-all whitespace-nowrap ${
                  active
                    ? 'bg-emerald-600 text-white shadow-xs blue:bg-blue-600'
                    : 'border border-emerald-900/15 bg-[#f6fbf8] text-emerald-900 hover:bg-emerald-100/70 blue:border-blue-200 blue:bg-yellow-50/80 blue:text-blue-950 blue:hover:bg-blue-50 dark:border-emerald-800/55 dark:bg-[#071310] dark:text-emerald-200 dark:hover:bg-emerald-900/40'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* All Places List — Strictly Ordered: 1. TITLE -> 2. IMAGE(S) -> 3. TEXT */}
      <div className="grid grid-cols-1 gap-7">
        {visiblePlaces.map((place, index) => {
          const activeIdx = activePhotoIndex[place.id] ?? 0;
          const mainFrame = place.photos[activeIdx] ?? place.photos[0];
          const isDay2 = place.dayTag === 'Day 2 Sunrise';
          const placeNumber = PLACE_STORIES.findIndex((p) => p.id === place.id) + 1;

          return (
            <article
              key={place.id}
              className="araku-card-hover overflow-hidden rounded-2xl border border-emerald-900/12 bg-white shadow-xs blue:border-blue-200 blue:bg-white dark:border-emerald-800/50 dark:bg-[#0e1e1a]"
            >
              {/* 1. TITLE SECTION FIRST */}
              <header className="border-b border-emerald-900/10 bg-[#f6fbf8] px-5 py-4 sm:px-6 sm:py-5 blue:border-blue-100 blue:bg-blue-50/45 dark:border-emerald-800/50 dark:bg-[#091713]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-md bg-emerald-950 px-2 font-mono text-[11px] font-bold text-white blue:bg-blue-700 dark:bg-emerald-600">
                      #{String(placeNumber).padStart(2, '0')}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[11px] font-bold ${
                        isDay2
                          ? 'bg-amber-100 text-amber-900 blue:bg-yellow-100 blue:text-amber-950 dark:bg-amber-950/60 dark:text-amber-300'
                          : 'bg-emerald-100 text-emerald-900 blue:bg-emerald-100 blue:text-emerald-900 dark:bg-emerald-950/70 dark:text-emerald-300'
                      }`}
                    >
                      {isDay2 ? (
                        <Sun className="h-3.5 w-3.5" />
                      ) : (
                        <Mountain className="h-3.5 w-3.5" />
                      )}
                      <span>{place.dayTag}</span>
                    </span>
                  </div>

                  <span className="araku-num-chip text-[11px]">
                    <Ticket className="mr-1 h-3 w-3" />
                    {place.ticketLabel}
                  </span>
                </div>

                <h3 className="mt-2.5 text-xl sm:text-2xl font-extrabold tracking-tight text-emerald-950 blue:text-blue-950 dark:text-emerald-50">
                  {place.name}
                </h3>

                <div className="mt-2.5 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs font-medium text-emerald-900/80 blue:text-slate-700 dark:text-emerald-300/85">
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-emerald-600 blue:text-blue-600 dark:text-emerald-400" />
                    <span className="araku-num">{place.distanceLabel}</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5 text-emerald-600 blue:text-blue-600 dark:text-emerald-400" />
                    <span>Best window: {place.bestTime}</span>
                  </span>
                  <span className="araku-num">{place.durationLabel}</span>
                </div>
              </header>

              {/* 2. IMAGE SECTION SECOND (Clean, unobstructed real photos) */}
              <div className="space-y-3 border-b border-emerald-900/10 bg-white p-4 sm:p-6 blue:border-blue-100 blue:bg-white dark:border-emerald-800/50 dark:bg-[#0b1814]">
                {/* Primary Unobstructed Photo */}
                <button
                  type="button"
                  onClick={() =>
                    setLightbox({ placeName: place.name, frame: mainFrame })
                  }
                  className="group relative block aspect-[16/9] sm:aspect-[21/10] w-full overflow-hidden rounded-xl border border-emerald-900/12 bg-slate-900 text-left shadow-xs blue:border-blue-200 dark:border-emerald-800/60"
                >
                  <img
                    src={resolveSrc(mainFrame)}
                    alt={mainFrame.alt}
                    loading={index < 2 ? 'eager' : 'lazy'}
                    onError={() => markFailed(mainFrame.src)}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                  <span className="absolute top-3 right-3 inline-flex items-center gap-1.5 rounded-lg bg-slate-950/65 px-2.5 py-1.5 text-[11px] font-semibold text-white shadow-xs backdrop-blur-xs transition-opacity group-hover:bg-slate-950/85">
                    <Expand className="h-3.5 w-3.5" />
                    <span>Zoom Photo</span>
                  </span>
                </button>

                {/* Clean Caption Strip Below Photo (keeps photo 100% clear) */}
                <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-xs">
                  <span className="font-semibold text-emerald-950 blue:text-slate-800 dark:text-emerald-100">
                    {mainFrame.caption}
                  </span>
                  <span className="font-mono text-[11px] font-semibold text-emerald-700 blue:text-blue-700 dark:text-emerald-400">
                    Photo {activeIdx + 1} / {place.photos.length}
                  </span>
                </div>

                {/* 4 Real Photo Thumbnails Directly Below */}
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  {place.photos.map((frame, pIdx) => {
                    const selected = pIdx === activeIdx;
                    return (
                      <button
                        key={`${place.id}-thumb-${pIdx}`}
                        type="button"
                        onClick={() =>
                          setActivePhotoIndex((prev) => ({
                            ...prev,
                            [place.id]: pIdx,
                          }))
                        }
                        aria-label={`Select photo ${pIdx + 1} for ${place.name}: ${frame.caption}`}
                        className={`group relative aspect-[16/10] overflow-hidden rounded-lg border-2 transition-all ${
                          selected
                            ? isBlue
                              ? 'border-blue-600 ring-2 ring-blue-500/25 shadow-xs'
                              : 'border-emerald-500 ring-2 ring-emerald-500/25 shadow-xs'
                            : 'border-emerald-900/10 opacity-85 hover:opacity-100 blue:border-blue-100 dark:border-emerald-800/50'
                        }`}
                      >
                        <img
                          src={resolveSrc(frame)}
                          alt={frame.alt}
                          loading="lazy"
                          onError={() => markFailed(frame.src)}
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 3. TEXT SECTION THIRD (Overview + Why Visit vs Why Not) */}
              <div className="space-y-4 p-5 sm:p-6">
                <p className="text-sm leading-relaxed font-medium text-emerald-900/90 blue:text-slate-700 dark:text-emerald-100/90">
                  {place.description}
                </p>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div className="rounded-xl border border-emerald-200/90 bg-emerald-50/70 p-4 blue:border-emerald-200 blue:bg-emerald-50/85 dark:border-emerald-800/60 dark:bg-[#091a15]">
                    <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-emerald-900 blue:text-emerald-900 dark:text-emerald-300">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                      <span>Why Visit This Place</span>
                    </div>
                    <ul className="mt-2.5 space-y-2 text-xs sm:text-[13px] leading-relaxed text-emerald-950/85 blue:text-slate-800 dark:text-emerald-100/85">
                      {place.whyVisit.map((point, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-600 dark:bg-emerald-400" />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-xl border border-amber-200/90 bg-amber-50/65 p-4 blue:border-yellow-300 blue:bg-yellow-50/90 dark:border-amber-800/50 dark:bg-[#17160b]">
                    <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-amber-900 blue:text-amber-950 dark:text-amber-300">
                      <ThumbsDown className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
                      <span>Why Not / Skip If</span>
                    </div>
                    <ul className="mt-2.5 space-y-2 text-xs sm:text-[13px] leading-relaxed text-amber-950/85 blue:text-slate-800 dark:text-amber-100/85">
                      {place.whyNotVisit.map((point, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-600 dark:bg-amber-400" />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Fullscreen Image Lightbox */}
      {lightbox && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs"
          onClick={() => setLightbox(null)}
        >
          <div
            className="relative max-h-[90vh] w-full max-w-4xl overflow-hidden rounded-2xl border border-white/15 bg-slate-950 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-3 text-white">
              <div>
                <h4 className="text-sm font-bold">{lightbox.placeName}</h4>
                <p className="text-xs text-slate-300">{lightbox.frame.caption}</p>
              </div>
              <button
                type="button"
                onClick={() => setLightbox(null)}
                aria-label="Close image preview"
                className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 text-white hover:bg-white/20"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <img
              src={resolveSrc(lightbox.frame)}
              alt={lightbox.frame.alt}
              onError={() => markFailed(lightbox.frame.src)}
              className="max-h-[76vh] w-full object-contain bg-black"
            />
          </div>
        </div>
      )}
    </div>
  );
};
