export type BdDivision =
  | 'Dhaka'
  | 'Chattogram'
  | 'Rajshahi'
  | 'Khulna'
  | 'Barishal'
  | 'Sylhet'
  | 'Rangpur'
  | 'Mymensingh';

export interface BdDistrict {
  nameEn: string;
  nameBn: string;
  division: BdDivision;
}

export const BD_DIVISIONS: { id: BdDivision; nameEn: string; nameBn: string }[] = [
  { id: 'Rangpur', nameEn: 'Rangpur Division', nameBn: 'রংপুর বিভাগ' },
  { id: 'Rajshahi', nameEn: 'Rajshahi Division', nameBn: 'রাজশাহী বিভাগ' },
  { id: 'Khulna', nameEn: 'Khulna Division', nameBn: 'খুলনা বিভাগ' },
  { id: 'Dhaka', nameEn: 'Dhaka Division', nameBn: 'ঢাকা বিভাগ' },
  { id: 'Mymensingh', nameEn: 'Mymensingh Division', nameBn: 'ময়মনসিংহ বিভাগ' },
  { id: 'Chattogram', nameEn: 'Chattogram Division', nameBn: 'চট্টগ্রাম বিভাগ' },
  { id: 'Sylhet', nameEn: 'Sylhet Division', nameBn: 'সিলেট বিভাগ' },
  { id: 'Barishal', nameEn: 'Barishal Division', nameBn: 'বরিশাল বিভাগ' },
];

export const ADJACENT_DIVISIONS: Record<BdDivision, BdDivision[]> = {
  Rangpur: ['Rangpur', 'Rajshahi'],
  Rajshahi: ['Rajshahi', 'Rangpur', 'Khulna'],
  Khulna: ['Khulna', 'Rajshahi', 'Barishal'],
  Barishal: ['Barishal', 'Khulna', 'Dhaka'],
  Dhaka: ['Dhaka', 'Mymensingh'],
  Mymensingh: ['Mymensingh', 'Dhaka', 'Rangpur'],
  Sylhet: ['Sylhet', 'Chattogram', 'Mymensingh'],
  Chattogram: ['Chattogram', 'Sylhet', 'Barishal'],
};

export const BD_DISTRICTS: BdDistrict[] = [
  // Dhaka (13)
  { nameEn: 'Dhaka', nameBn: 'ঢাকা', division: 'Dhaka' },
  { nameEn: 'Faridpur', nameBn: 'ফরিদপুর', division: 'Dhaka' },
  { nameEn: 'Gazipur', nameBn: 'গাজীপুর', division: 'Dhaka' },
  { nameEn: 'Gopalganj', nameBn: 'গোপালগঞ্জ', division: 'Dhaka' },
  { nameEn: 'Kishoreganj', nameBn: 'কিশোরগঞ্জ', division: 'Dhaka' },
  { nameEn: 'Madaripur', nameBn: 'মাদারীপুর', division: 'Dhaka' },
  { nameEn: 'Manikganj', nameBn: 'মানিকগঞ্জ', division: 'Dhaka' },
  { nameEn: 'Munshiganj', nameBn: 'মুন্সিগঞ্জ', division: 'Dhaka' },
  { nameEn: 'Narayanganj', nameBn: 'নারায়ণগঞ্জ', division: 'Dhaka' },
  { nameEn: 'Narsingdi', nameBn: 'নরসিংদী', division: 'Dhaka' },
  { nameEn: 'Rajbari', nameBn: 'রাজবাড়ী', division: 'Dhaka' },
  { nameEn: 'Shariatpur', nameBn: 'শরীয়তপুর', division: 'Dhaka' },
  { nameEn: 'Tangail', nameBn: 'টাঙ্গাইল', division: 'Dhaka' },

  // Chattogram (11)
  { nameEn: 'Bandarban', nameBn: 'বান্দরবান', division: 'Chattogram' },
  { nameEn: 'Brahmanbaria', nameBn: 'ব্রাহ্মণবাড়িয়া', division: 'Chattogram' },
  { nameEn: 'Chandpur', nameBn: 'চাঁদপুর', division: 'Chattogram' },
  { nameEn: 'Chattogram', nameBn: 'চট্টগ্রাম', division: 'Chattogram' },
  { nameEn: "Cox's Bazar", nameBn: 'কক্সবাজার', division: 'Chattogram' },
  { nameEn: 'Cumilla', nameBn: 'কুমিল্লা', division: 'Chattogram' },
  { nameEn: 'Feni', nameBn: 'ফেনী', division: 'Chattogram' },
  { nameEn: 'Khagrachhari', nameBn: 'খাগড়াছড়ি', division: 'Chattogram' },
  { nameEn: 'Lakshmipur', nameBn: 'লক্ষ্মীপুর', division: 'Chattogram' },
  { nameEn: 'Noakhali', nameBn: 'নোয়াখালী', division: 'Chattogram' },
  { nameEn: 'Rangamati', nameBn: 'রাঙ্গামাটি', division: 'Chattogram' },

  // Rajshahi (8)
  { nameEn: 'Bogura', nameBn: 'বগুড়া', division: 'Rajshahi' },
  { nameEn: 'Chapainawabganj', nameBn: 'চাঁপাইনবাবগঞ্জ', division: 'Rajshahi' },
  { nameEn: 'Joypurhat', nameBn: 'জয়পুরহাট', division: 'Rajshahi' },
  { nameEn: 'Naogaon', nameBn: 'নওগাঁ', division: 'Rajshahi' },
  { nameEn: 'Natore', nameBn: 'নাটোর', division: 'Rajshahi' },
  { nameEn: 'Pabna', nameBn: 'পাবনা', division: 'Rajshahi' },
  { nameEn: 'Rajshahi', nameBn: 'রাজশাহী', division: 'Rajshahi' },
  { nameEn: 'Sirajganj', nameBn: 'সিরাজগঞ্জ', division: 'Rajshahi' },

  // Khulna (10)
  { nameEn: 'Bagerhat', nameBn: 'বাগেরহাট', division: 'Khulna' },
  { nameEn: 'Chuadanga', nameBn: 'চুয়াডাঙ্গা', division: 'Khulna' },
  { nameEn: 'Jashore', nameBn: 'যশোর', division: 'Khulna' },
  { nameEn: 'Jhenaidah', nameBn: 'ঝিনাইদহ', division: 'Khulna' },
  { nameEn: 'Khulna', nameBn: 'খুলনা', division: 'Khulna' },
  { nameEn: 'Kushtia', nameBn: 'কুষ্টিয়া', division: 'Khulna' },
  { nameEn: 'Magura', nameBn: 'মাগুরা', division: 'Khulna' },
  { nameEn: 'Meherpur', nameBn: 'মেহেরপুর', division: 'Khulna' },
  { nameEn: 'Narail', nameBn: 'নড়াইল', division: 'Khulna' },
  { nameEn: 'Satkhira', nameBn: 'সাতক্ষীরা', division: 'Khulna' },

  // Barishal (6)
  { nameEn: 'Barguna', nameBn: 'বরগুনা', division: 'Barishal' },
  { nameEn: 'Barishal', nameBn: 'বরিশাল', division: 'Barishal' },
  { nameEn: 'Bhola', nameBn: 'ভোলা', division: 'Barishal' },
  { nameEn: 'Jhalokati', nameBn: 'ঝালকাঠি', division: 'Barishal' },
  { nameEn: 'Patuakhali', nameBn: 'পটুয়াখালী', division: 'Barishal' },
  { nameEn: 'Pirojpur', nameBn: 'পিরোজপুর', division: 'Barishal' },

  // Sylhet (4)
  { nameEn: 'Habiganj', nameBn: 'হবিগঞ্জ', division: 'Sylhet' },
  { nameEn: 'Moulvibazar', nameBn: 'মৌলভীবাজার', division: 'Sylhet' },
  { nameEn: 'Sunamganj', nameBn: 'সুনামগঞ্জ', division: 'Sylhet' },
  { nameEn: 'Sylhet', nameBn: 'সিলেট', division: 'Sylhet' },

  // Rangpur (8)
  { nameEn: 'Dinajpur', nameBn: 'দিনাজপুর', division: 'Rangpur' },
  { nameEn: 'Gaibandha', nameBn: 'গাইবান্ধা', division: 'Rangpur' },
  { nameEn: 'Kurigram', nameBn: 'কুড়িগ্রাম', division: 'Rangpur' },
  { nameEn: 'Lalmonirhat', nameBn: 'লালমনিরহাট', division: 'Rangpur' },
  { nameEn: 'Nilphamari', nameBn: 'নীলফামারী', division: 'Rangpur' },
  { nameEn: 'Panchagarh', nameBn: 'পঞ্চগড়', division: 'Rangpur' },
  { nameEn: 'Rangpur', nameBn: 'রংপুর', division: 'Rangpur' },
  { nameEn: 'Thakurgaon', nameBn: 'ঠাকুরগাঁও', division: 'Rangpur' },

  // Mymensingh (4)
  { nameEn: 'Jamalpur', nameBn: 'জামালপুর', division: 'Mymensingh' },
  { nameEn: 'Mymensingh', nameBn: 'ময়মনসিংহ', division: 'Mymensingh' },
  { nameEn: 'Netrokona', nameBn: 'নেত্রকোণা', division: 'Mymensingh' },
  { nameEn: 'Sherpur', nameBn: 'শেরপুর', division: 'Mymensingh' },
];

export const DISTRICT_COORDS: Record<string, { lat: number; lng: number }> = {
  // Dhaka
  Dhaka: { lat: 23.8103, lng: 90.4125 },
  Faridpur: { lat: 23.607, lng: 89.8429 },
  Gazipur: { lat: 24.0023, lng: 90.4264 },
  Gopalganj: { lat: 23.0051, lng: 89.8266 },
  Kishoreganj: { lat: 24.4449, lng: 90.7766 },
  Madaripur: { lat: 23.1641, lng: 90.1897 },
  Manikganj: { lat: 23.8644, lng: 90.0047 },
  Munshiganj: { lat: 23.5422, lng: 90.5305 },
  Narayanganj: { lat: 23.6238, lng: 90.5 },
  Narsingdi: { lat: 23.9322, lng: 90.7151 },
  Rajbari: { lat: 23.7574, lng: 89.6445 },
  Shariatpur: { lat: 23.2423, lng: 90.4348 },
  Tangail: { lat: 24.2513, lng: 89.9167 },
  // Chattogram
  Bandarban: { lat: 22.1953, lng: 92.2184 },
  Brahmanbaria: { lat: 23.9571, lng: 91.1119 },
  Chandpur: { lat: 23.2333, lng: 90.6713 },
  Chattogram: { lat: 22.3569, lng: 91.7832 },
  "Cox's Bazar": { lat: 21.4272, lng: 92.0058 },
  Cumilla: { lat: 23.4607, lng: 91.1809 },
  Feni: { lat: 23.0159, lng: 91.3976 },
  Khagrachhari: { lat: 23.1193, lng: 91.9847 },
  Lakshmipur: { lat: 22.9425, lng: 90.8412 },
  Noakhali: { lat: 22.8696, lng: 91.0994 },
  Rangamati: { lat: 22.7324, lng: 92.2985 },
  // Rajshahi
  Bogura: { lat: 24.8465, lng: 89.3773 },
  Chapainawabganj: { lat: 24.5965, lng: 88.2775 },
  Joypurhat: { lat: 25.0968, lng: 89.0227 },
  Naogaon: { lat: 24.7936, lng: 88.9318 },
  Natore: { lat: 24.4206, lng: 89.0003 },
  Pabna: { lat: 24.0064, lng: 89.2372 },
  Rajshahi: { lat: 24.3745, lng: 88.6042 },
  Sirajganj: { lat: 24.4534, lng: 89.7007 },
  // Khulna
  Bagerhat: { lat: 22.6516, lng: 89.7859 },
  Chuadanga: { lat: 23.6402, lng: 88.8418 },
  Jashore: { lat: 23.1664, lng: 89.2081 },
  Jhenaidah: { lat: 23.5448, lng: 89.1539 },
  Khulna: { lat: 22.8456, lng: 89.5403 },
  Kushtia: { lat: 23.9013, lng: 89.1205 },
  Magura: { lat: 23.4873, lng: 89.4199 },
  Meherpur: { lat: 23.7622, lng: 88.6318 },
  Narail: { lat: 23.1725, lng: 89.5127 },
  Satkhira: { lat: 22.7185, lng: 89.0705 },
  // Barishal
  Barguna: { lat: 22.1592, lng: 90.1262 },
  Barishal: { lat: 22.701, lng: 90.3535 },
  Bhola: { lat: 22.6859, lng: 90.6482 },
  Jhalokati: { lat: 22.6406, lng: 90.1987 },
  Patuakhali: { lat: 22.3596, lng: 90.3299 },
  Pirojpur: { lat: 22.5841, lng: 89.972 },
  // Sylhet
  Habiganj: { lat: 24.3749, lng: 91.4155 },
  Moulvibazar: { lat: 24.4829, lng: 91.7774 },
  Sunamganj: { lat: 25.0658, lng: 91.395 },
  Sylhet: { lat: 24.8949, lng: 91.8687 },
  // Rangpur
  Dinajpur: { lat: 25.6217, lng: 88.6354 },
  Gaibandha: { lat: 25.3288, lng: 89.5281 },
  Kurigram: { lat: 25.8054, lng: 89.6362 },
  Lalmonirhat: { lat: 25.9923, lng: 89.2847 },
  Nilphamari: { lat: 25.9318, lng: 88.856 },
  Panchagarh: { lat: 26.3411, lng: 88.5542 },
  Rangpur: { lat: 25.7439, lng: 89.2752 },
  Thakurgaon: { lat: 26.0337, lng: 88.4617 },
  // Mymensingh
  Jamalpur: { lat: 24.9375, lng: 89.9378 },
  Mymensingh: { lat: 24.7471, lng: 90.4203 },
  Netrokona: { lat: 24.8803, lng: 90.7279 },
  Sherpur: { lat: 25.0205, lng: 90.0153 },
};

export function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function getDistanceBetweenDistrictsKm(fromDistrictEn: string, toDistrictEn: string): number {
  if (fromDistrictEn.trim().toLowerCase() === toDistrictEn.trim().toLowerCase()) {
    return 4;
  }
  const from = DISTRICT_COORDS[fromDistrictEn];
  const to = DISTRICT_COORDS[toDistrictEn];
  if (!from || !to) return 180;
  return Math.max(5, Math.round(haversineKm(from.lat, from.lng, to.lat, to.lng)));
}

export function findNearestDistrict(lat: number, lng: number): BdDistrict {
  let best = BD_DISTRICTS[0];
  let bestDist = Infinity;
  for (const d of BD_DISTRICTS) {
    const coord = DISTRICT_COORDS[d.nameEn];
    if (!coord) continue;
    const dist = haversineKm(lat, lng, coord.lat, coord.lng);
    if (dist < bestDist) {
      bestDist = dist;
      best = d;
    }
  }
  return best;
}
