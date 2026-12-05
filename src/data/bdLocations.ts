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
