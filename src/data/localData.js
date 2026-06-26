export const userRoles = {
  patient: "patient",
  labOwner: "labOwner",
  admin: "admin",
};

export const egyptGovernorates = [
  "Cairo",
  "Giza",
  "Alexandria",
  "Dakahlia",
  "Qalyubia",
  "Sharqia",
  "Gharbia",
  "Monufia",
  "Assiut",
  "Aswan",
];

export const demoPatients = [
  {
    id: "P-200-1001",
    fullName: "Sarah Jenkins",
    nationalId: "200-XXXX-XXXX",
    phone: "+201000000001",
  },
  {
    id: "P-200-1002",
    fullName: "Omar Hassan",
    nationalId: "301-XXXX-2222",
    phone: "+201000000002",
  },
  {
    id: "P-200-1003",
    fullName: "Mariam Ali",
    nationalId: "298-XXXX-3333",
    phone: "+201000000003",
  },
];

export const availableLabTests = [
  {
    id: "cbc-hgb",
    name: "Hemoglobin",
    category: "CBC",
    unit: "g/dL",
    normalRange: "12.0 - 16.0",
  },
  {
    id: "cbc-wbc",
    name: "White Blood Cells",
    category: "CBC",
    unit: "10^9/L",
    normalRange: "4.0 - 11.0",
  },
  {
    id: "glucose-fasting",
    name: "Fasting Blood Sugar",
    category: "Blood Sugar",
    unit: "mg/dL",
    normalRange: "70 - 99",
  },
  {
    id: "hba1c",
    name: "HbA1c",
    category: "Diabetes",
    unit: "%",
    normalRange: "4.0 - 5.6",
  },
  {
    id: "cholesterol-total",
    name: "Total Cholesterol",
    category: "Lipid Profile",
    unit: "mg/dL",
    normalRange: "< 200",
  },
  {
    id: "creatinine",
    name: "Creatinine",
    category: "Kidney Function",
    unit: "mg/dL",
    normalRange: "0.6 - 1.2",
  },
  {
    id: "alt",
    name: "ALT",
    category: "Liver Function",
    unit: "U/L",
    normalRange: "7 - 56",
  },
  {
    id: "vitamin-d",
    name: "Vitamin D",
    category: "Vitamins",
    unit: "ng/mL",
    normalRange: "30 - 100",
  },
];

export const medicalRecords = [
  {
    id: "rec-001",
    title: "Comprehensive Blood Panel",
    category: "Blood",
    providerName: "City General Hospital",
    testDate: "2026-10-24",
    status: "new",
    notes: "Glucose and lipid readings are within the expected clinical range.",
  },
  {
    id: "rec-002",
    title: "Lumbar Spine MRI",
    category: "Imaging",
    providerName: "Elite Imaging Center",
    testDate: "2026-09-12",
    status: "reviewed",
    notes: "MRI package received from provider portal.",
  },
  {
    id: "rec-003",
    title: "Chest X-Ray",
    category: "X-Ray",
    providerName: "Diagnostic Hub",
    testDate: "2026-08-05",
    status: "reviewed",
    notes: "Radiology report archived for future continuity of care.",
  },
  {
    id: "rec-004",
    title: "Lipid Profile Test",
    category: "Blood",
    providerName: "HealthFirst Lab",
    testDate: "2026-05-20",
    status: "archived",
    notes: "Added to lifelong archive.",
  },
];

export const publicLabs = [
  {
    id: "lab-001",
    name: "Al-Borg Scan & Lab",
    governorate: "Cairo",
    location: "Nasr City, Cairo",
    rating: 4.9,
    priceRange: "EGP 450 - 1,200",
    turnaround: "Results in 24h",
    distanceKm: 2.1,
    lat: 30.0444,
    lng: 31.2357,
    specialties: ["Blood", "Radiology"],
    acceptsInsurance: true,
  },
  {
    id: "lab-002",
    name: "Alfa Laboratories",
    governorate: "Giza",
    location: "Dokki, Giza",
    rating: 4.7,
    priceRange: "EGP 300 - 900",
    turnaround: "Results in 12h",
    distanceKm: 3.8,
    lat: 30.0384,
    lng: 31.2126,
    specialties: ["Blood", "Genetics"],
    acceptsInsurance: true,
  },
  {
    id: "lab-003",
    name: "Cairo Diagnostic Center",
    governorate: "Cairo",
    location: "Zamalek, Cairo",
    rating: 4.8,
    priceRange: "EGP 500 - 3,000",
    turnaround: "Results in 48h",
    distanceKm: 5.4,
    lat: 30.0634,
    lng: 31.2195,
    specialties: ["MRI", "X-Ray", "Ultrasound"],
    acceptsInsurance: false,
  },
  {
    id: "lab-004",
    name: "Alex Care Labs",
    governorate: "Alexandria",
    location: "Smouha, Alexandria",
    rating: 4.6,
    priceRange: "EGP 350 - 1,100",
    turnaround: "Results in 18h",
    distanceKm: 8.2,
    lat: 31.2001,
    lng: 29.9187,
    specialties: ["Blood", "Hormones"],
    acceptsInsurance: true,
  },
];

export const subscribedLabs = [
  {
    id: "sub-001",
    name: "Central Diagnostic Hub",
    owner: "Dr. Youssef Mahmoud",
    governorate: "Cairo",
    plan: "Pro Lab",
    monthlyFee: 149,
    paidUntil: "2026-12-31",
    paymentStatus: "paid",
    accountStatus: "active",
    uploadsThisMonth: 842,
  },
  {
    id: "sub-002",
    name: "Delta Genomics Lab",
    owner: "Dr. Nour El-Din",
    governorate: "Dakahlia",
    plan: "Basic Provider",
    monthlyFee: 79,
    paidUntil: "2026-11-15",
    paymentStatus: "paid",
    accountStatus: "active",
    uploadsThisMonth: 318,
  },
  {
    id: "sub-003",
    name: "Alex Metro Screening",
    owner: "Dr. Salma Nabil",
    governorate: "Alexandria",
    plan: "Pro Lab",
    monthlyFee: 149,
    paidUntil: "2026-09-01",
    paymentStatus: "overdue",
    accountStatus: "suspended",
    uploadsThisMonth: 64,
  },
  {
    id: "sub-004",
    name: "Upper Egypt Diagnostics",
    owner: "Dr. Mina Hanna",
    governorate: "Assiut",
    plan: "Enterprise",
    monthlyFee: 299,
    paidUntil: "2027-01-10",
    paymentStatus: "paid",
    accountStatus: "active",
    uploadsThisMonth: 526,
  },
];

export const egyptActivity = [
  { governorate: "Cairo", traffic: 42 },
  { governorate: "Giza", traffic: 35 },
  { governorate: "Alexandria", traffic: 28 },
  { governorate: "Dakahlia", traffic: 21 },
  { governorate: "Assiut", traffic: 14 },
];

export function findPatientByIdentifier(identifier) {
  const normalized = identifier.trim().toLowerCase();

  return demoPatients.find((patient) =>
    [patient.id, patient.nationalId, patient.phone, patient.fullName].some((value) =>
      value.toLowerCase().includes(normalized),
    ),
  );
}

export function getStoredUploads() {
  try {
    return JSON.parse(window.localStorage.getItem("tahlili-uploaded-results") || "[]");
  } catch {
    return [];
  }
}

export function saveStoredUpload(record) {
  const current = getStoredUploads();
  const next = [record, ...current];
  window.localStorage.setItem("tahlili-uploaded-results", JSON.stringify(next));
  return next;
}