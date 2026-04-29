// This mock API service simulates a backend connected to a PostgreSQL database.
// All data is stored in-memory for demonstration purposes. In a real-world
// application, these functions would execute SQL queries to interact with the database.

import type { Farm, Zone, SoilTest, Crop, InventoryItem, FinanceEntry, WeatherData, Task, Laborer, PurchaseRecord, SalesRecord, AttendanceRecord, ControlDevice, ManagedFile, UserProfile, StockAdjustment, Animal, MaternityRecord, Machine, WaterSource, WaterUsageRecord, WaterQualityRecord, MaterialUsageRecord, ProactiveAlert, YieldForecast, FinancialForecast, AutomationRule, CropRotationPlan, Apiary, Hive, HiveInspection, FishPond, FishBatch, FeedingRecordAqua, FishHarvest, BeekeepingSummary, AquacultureSummary, DashboardSummary, CEAControlSystem, CEASummary, PaymentMethod, LivestockTransaction, AquacultureTransaction, DataTypeForCleanup, RecycledItem, Robot, CEAAlert, ProjectPlan, ProjectTask } from '../types';

let mockRecycleBin: RecycledItem[] = [];

const mockFarms: Farm[] = [
  { id: 'farm-1', name: 'Green Valley Farms', owner: 'John Farmer', location: 'Central Valley, CA', area: 500 },
  { id: 'farm-2', name: 'Sunrise Acres', owner: 'Jane Smith', location: 'Midwest, IL', area: 1200 },
];

const mockCrops: { [key: string]: Crop } = {
  'crop-1': { id: 'crop-1', name: 'Corn', variety: 'Golden Bantam', sowingDate: '2024-04-15', expectedHarvest: '2024-09-20' },
  'crop-2': { id: 'crop-2', name: 'Tomatoes', variety: 'Roma', sowingDate: '2024-05-01', expectedHarvest: '2024-08-10' },
  'crop-3': { id: 'crop-3', name: 'Wheat', variety: 'Winter Red', sowingDate: '2023-10-25', expectedHarvest: '2024-06-30' },
  'crop-4': { id: 'crop-4', name: 'Lettuce', variety: 'Butterhead', sowingDate: '2024-07-01', expectedHarvest: '2024-08-15' },
  'crop-5': { id: 'crop-5', name: 'Oak Trees', variety: 'English Oak', sowingDate: '2020-03-10', expectedHarvest: '2050-03-10' },
};

const mockZones: Zone[] = [
  { id: 'zone-101', farmId: 'farm-1', name: 'North Field', type: 'Open Field', area: 120, crop: mockCrops['crop-1'], polygon: '...', diseaseRisk: { level: 'High', reason: 'High humidity and previous fungal infections detected.' } },
  { id: 'zone-102', farmId: 'farm-1', name: 'West Creek Field', type: 'Open Field', area: 80, crop: mockCrops['crop-2'], polygon: '...', diseaseRisk: { level: 'Low', reason: 'Good air circulation and resistant variety.' } },
  { id: 'zone-103', farmId: 'farm-1', name: 'Greenhouse A', type: 'Greenhouse', area: 2, crop: mockCrops['crop-4'], polygon: '...', ceaSystemId: 'cea-1' },
  { id: 'zone-104', farmId: 'farm-1', name: 'Silvopasture Plot', type: 'Silvopasture', area: 50, crop: mockCrops['crop-5'], polygon: '...' },
  { id: 'zone-201', farmId: 'farm-2', name: 'Sector A', type: 'Open Field', area: 400, crop: mockCrops['crop-3'], polygon: '...', diseaseRisk: { level: 'Medium', reason: 'Dense planting may increase risk.' } },
  { id: 'zone-202', farmId: 'farm-2', name: 'Sector B', type: 'Open Field', area: 500, crop: mockCrops['crop-1'], polygon: '...' },
  { id: 'zone-203', farmId: 'farm-2', name: 'Homestead Plot', type: 'Open Field', area: 300, crop: null, polygon: '...' },
];

const mockSoilTests: SoilTest[] = [
    // Zone 101 History
    { id: 'st-1a', zoneId: 'zone-101', sampleDate: '2023-03-15', ph: 6.5, nitrogen: 10, phosphorus: 22, potassium: 140, organicMatter: 2.3 },
    { id: 'st-1b', zoneId: 'zone-101', sampleDate: '2023-09-10', ph: 6.7, nitrogen: 8, phosphorus: 20, potassium: 145, organicMatter: 2.4 },
    { id: 'st-1c', zoneId: 'zone-101', sampleDate: '2024-03-20', ph: 6.8, nitrogen: 12, phosphorus: 25, potassium: 150, organicMatter: 2.5 },
    
    // Zone 102 (single test)
    { id: 'st-2', zoneId: 'zone-102', sampleDate: '2024-03-22', ph: 6.5, nitrogen: 18, phosphorus: 35, potassium: 180, organicMatter: 3.1 },

    // Zone 201 History
    { id: 'st-3a', zoneId: 'zone-201', sampleDate: '2022-09-01', ph: 7.2, nitrogen: 7, phosphorus: 14, potassium: 115, organicMatter: 2.1 },
    { id: 'st-3b', zoneId: 'zone-201', sampleDate: '2023-09-15', ph: 7.1, nitrogen: 8, phosphorus: 15, potassium: 120, organicMatter: 2.2 },

    // Zone 202 (single test)
    { id: 'st-4', zoneId: 'zone-202', sampleDate: '2024-04-01', ph: 6.9, nitrogen: 22, phosphorus: 30, potassium: 165, organicMatter: 2.8 },
];

let mockInventory: InventoryItem[] = [
    { id: 'inv-1', name: 'Urea Fertilizer', category: 'Fertilizer', quantity: 500, unit: 'kg', reorderLevel: 200, unitCost: 5.0 },
    { id: 'inv-2', name: 'Golden Bantam Corn Seed', category: 'Seed', quantity: 45, unit: 'bags', reorderLevel: 50, unitCost: 20.0 },
    { id: 'inv-3', name: 'General Pesticide', category: 'Pesticide', quantity: 50, unit: 'liters', reorderLevel: 25, unitCost: 15.0 },
    { id: 'inv-4', name: 'Tractor Sprayer Attachment', category: 'Equipment', quantity: 1, unit: 'unit', reorderLevel: 1, unitCost: 1200.0 },
    { id: 'inv-5', name: 'Bee Hive Box (Langstroth)', category: 'Beehive Supplies', quantity: 10, unit: 'units', reorderLevel: 5, unitCost: 75.0 },
    { id: 'inv-6', name: 'Fish Feed Pellets (3mm)', category: 'Aquaculture Feed', quantity: 250, unit: 'kg', reorderLevel: 100, unitCost: 2.5 },
    { id: 'inv-7', name: 'Hydroponic Nutrient A', category: 'CEA Supplies', quantity: 20, unit: 'liters', reorderLevel: 10, unitCost: 22.0 },
];

const mockStockAdjustments: StockAdjustment[] = [
    { id: 'adj-1', date: '2024-06-20', itemId: 'inv-3', itemName: 'Green Valley Farms', type: 'Spoilage', quantityChange: -5, reason: 'Container leaked', adjustedBy: 'John Farmer' },
    { id: 'adj-2', date: '2024-06-15', itemId: 'inv-1', itemName: 'Urea Fertilizer', type: 'Correction', quantityChange: 10, reason: 'Stock count correction', adjustedBy: 'John Farmer' },
];

let mockMaterialUsageRecords: MaterialUsageRecord[] = [
    { id: 'use-1', date: '2024-07-25', itemId: 'inv-1', itemName: 'Urea Fertilizer', quantityUsed: 50, unit: 'kg', purpose: 'Fertilizing', zoneId: 'zone-101', loggedBy: 'Carlos Rey' },
    { id: 'use-2', date: '2024-07-26', itemId: 'inv-3', itemName: 'Green Valley Farms', quantityUsed: 10, unit: 'liters', purpose: 'Pest Control', zoneId: 'zone-102', loggedBy: 'Maria Garcia' },
    { id: 'use-3', date: '2024-07-28', itemId: 'inv-7', itemName: 'Hydroponic Nutrient A', quantityUsed: 2, unit: 'liters', purpose: 'Nutrient Dosing', zoneId: 'zone-103', loggedBy: 'John Farmer' },
];

const mockPurchases: PurchaseRecord[] = [
    { id: 'pur-1', date: '2024-05-10', itemName: 'Urea Fertilizer', supplier: 'AgriSupplies Inc.', quantity: 500, unit: 'kg', totalCost: 2500, financeEntryId: 'fin-1', paymentMethod: 'Card' },
    { id: 'pur-2', date: '2024-04-10', itemName: 'Golden Bantam Corn Seed', supplier: 'Seed Co.', quantity: 200, unit: 'bags', totalCost: 4000, financeEntryId: 'fin-4', paymentMethod: 'E-Banking' },
];

const mockSales: SalesRecord[] = [
    { id: 'sale-1', date: '2023-11-20', cropName: 'Wheat', buyer: 'Global Grains', quantity: 200, unit: 'tons', totalRevenue: 30000, financeEntryId: 'fin-5', paymentMethod: 'E-Banking' },
    { id: 'sale-2', date: '2023-09-15', cropName: 'Tomatoes', buyer: 'Local Market', quantity: 5, unit: 'tons', totalRevenue: 7500, financeEntryId: 'fin-6', paymentMethod: 'Cash' },
];

let mockLaborers: Laborer[] = [
    {
      id: 'lab-1',
      laborIdCode: 'LW-001',
      status: 'Active',
      basicInfo: {
        fullName: 'Carlos Rey',
        relativeName: 'Juan Rey',
        dateOfBirth: '1990-05-20',
        gender: 'Male',
        contactNumber: '555-0101',
        address: '123 Farm Rd, Central Valley, CA',
        idProofNumber: '1234 5678 9012',
      },
      employmentDetails: {
        department: 'North Field Operations',
        designation: 'Field Worker',
        joiningDate: '2022-03-15',
        supervisor: 'John Farmer',
        workShift: 'Day',
        wageType: 'Daily',
        wageRate: 80,
      },
      paymentDetails: {
        bankAccountNumber: '**** **** 1234',
        paymentMode: 'Bank Transfer',
      },
      compliance: {
        medicalCheckupStatus: 'Completed',
        safetyTraining: true,
      },
      remarks: {
        performanceNotes: 'Reliable and hard-working.',
      },
      skills: ['Harvesting', 'Weeding', 'Tractor Operation'],
    },
    {
      id: 'lab-2',
      laborIdCode: 'LW-002',
      status: 'Active',
      basicInfo: {
        fullName: 'Maria Garcia',
        relativeName: 'Luis Garcia',
        dateOfBirth: '1985-11-10',
        gender: 'Female',
        contactNumber: '555-0102',
        address: '456 Farmer Ln, Central Valley, CA',
        idProofNumber: '2345 6789 0123',
      },
      employmentDetails: {
        department: 'Irrigation & Pest Control',
        designation: 'Irrigation Specialist',
        joiningDate: '2021-09-01',
        supervisor: 'John Farmer',
        workShift: 'Day',
        wageType: 'Daily',
        wageRate: 95,
      },
      paymentDetails: {
        upiId: 'maria-garcia@upi',
        paymentMode: 'UPI',
      },
      compliance: {
        medicalCheckupStatus: 'Completed',
        safetyTraining: true,
        insurancePolicyNumber: 'POL-987654'
      },
      remarks: {},
      skills: ['Drip Irrigation', 'Pump Maintenance', 'Pest Identification'],
    },
     {
      id: 'lab-3',
      laborIdCode: 'LW-003',
      status: 'Active',
      basicInfo: {
        fullName: 'Sam Wilson',
        contactNumber: '555-0103',
        address: '789 Harvest Blvd, Central Valley, CA',
      },
      employmentDetails: {
        designation: 'Tractor Operator',
        joiningDate: '2023-01-20',
        wageType: 'Daily',
        wageRate: 110,
      },
      paymentDetails: {
        paymentMode: 'Cash',
      },
      compliance: {
        safetyTraining: false,
      },
      remarks: {},
      skills: ['Tractor Operation', 'Plowing', 'Spraying'],
    },
    {
      id: 'lab-4',
      laborIdCode: 'LW-004',
      status: 'Inactive',
      basicInfo: {
        fullName: 'David Chen',
        contactNumber: '555-0104',
        address: '101 Orchard Ave, Central Valley, CA',
      },
      employmentDetails: {
        designation: 'General Labor',
        joiningDate: '2023-08-01',
        wageType: 'Daily',
        wageRate: 75,
      },
      paymentDetails: {
        paymentMode: 'Cash',
      },
      compliance: {
        safetyTraining: false,
      },
      remarks: {
        additionalComments: 'Left for a different job on 2024-05-01.'
      },
      skills: [],
    },
];

const today = new Date();
const formatDate = (date: Date) => date.toISOString().split('T')[0];

let mockAttendance: AttendanceRecord[] = [];

// Generate more extensive mock attendance data for the last 3 months
for (let i = 90; i >= 0; i--) {
    const date = new Date();
    date.setDate(today.getDate() - i);
    const dateString = formatDate(date);
    const dayOfWeek = date.getDay();

    if (dayOfWeek === 0) continue; // Skip Sundays

    // Carlos Rey (lab-1) works most days
    if (dayOfWeek !== 6) { // Takes Saturdays off sometimes
         mockAttendance.push({id: `att-c-${dateString}`, laborerId: 'lab-1', date: dateString, status: Math.random() > 0.1 ? 'Present' : 'Half-day' });
    }

    // Maria Garcia (lab-2) works weekdays
    if (dayOfWeek >= 1 && dayOfWeek <= 5) {
        mockAttendance.push({id: `att-m-${dateString}`, laborerId: 'lab-2', date: dateString, status: 'Present' });
    }

    // Sam Wilson (lab-3) works intermittently
    if (Math.random() > 0.5) {
        mockAttendance.push({id: `att-s-${dateString}`, laborerId: 'lab-3', date: dateString, status: 'Present' });
    }
}


let mockFinance: FinanceEntry[] = [
    { id: 'fin-1', date: '2024-05-10', type: 'Expense', category: 'Fertilizer Purchase', amount: 2500, notes: 'Purchased Urea for corn', sourceId: 'pur-1', paymentMethod: 'Card' },
    { id: 'fin-4', date: '2024-04-10', type: 'Expense', category: 'Seed Purchase', amount: 4000, notes: 'Corn seeds for planting season', sourceId: 'pur-2', paymentMethod: 'E-Banking' },
    { id: 'fin-5', date: '2023-11-20', type: 'Income', category: 'Crop Sale', amount: 30000, notes: 'Sold last season\'s wheat', sourceId: 'sale-1', paymentMethod: 'E-Banking' },
    { id: 'fin-6', date: '2023-09-15', type: 'Income', category: 'Crop Sale', amount: 7500, notes: 'Tomato harvest sale', sourceId: 'sale-2', paymentMethod: 'Cash' },
    { id: 'fin-2', date: '2024-05-12', type: 'Expense', category: 'Fuel', amount: 300, notes: 'Diesel for tractor', paymentMethod: 'Card' },
    { id: 'fin-3', date: '2024-04-20', type: 'Income', category: 'Government Subsidy', amount: 5000, notes: 'Annual crop subsidy', paymentMethod: 'E-Banking' },
    { id: 'fin-7', date: '2024-07-01', type: 'Expense', category: 'Labor Payment', amount: 800, notes: 'Payment to Carlos Rey for June work', paymentMethod: 'Cash' },
    { id: 'fin-8', date: '2024-07-01', type: 'Expense', category: 'Labor Payment', amount: 950, notes: 'Payment to Maria Garcia for June work', paymentMethod: 'UPI' },
    { id: 'fin-old-1', date: '2022-01-15', type: 'Expense', category: 'Repair', amount: 1200, notes: 'Tractor engine repair', paymentMethod: 'Card' },
];

let mockTasks: Task[] = [
  { id: 'task-1', farmId: 'farm-1', zoneId: 'zone-101', title: 'Fertilize North Field', assignee: 'Carlos Rey', dueDate: '2024-07-25', status: 'In Progress', category: 'Fertilizing' },
  { id: 'task-2', farmId: 'farm-1', zoneId: 'zone-102', title: 'Inspect irrigation system', assignee: 'Maria Garcia', dueDate: '2024-07-22', status: 'To-Do', category: 'Irrigation' },
  { id: 'task-3', farmId: 'farm-2', zoneId: 'zone-201', title: 'Scout for pests in Sector A', assignee: 'Jane Smith', dueDate: '2024-07-28', status: 'To-Do', category: 'Scouting' },
  { id: 'task-4', farmId: 'farm-1', title: 'Repair fence on west border', assignee: 'Sam Wilson', dueDate: '2024-07-20', status: 'Completed', category: 'Maintenance' },
  { id: 'task-5', farmId: 'farm-2', zoneId: 'zone-202', title: 'Plowing Sector B', assignee: 'Sam Wilson', dueDate: '2024-08-01', status: 'To-Do', category: 'General' },
  { id: 'task-6', farmId: 'farm-2', zoneId: 'zone-201', title: 'Harvest Winter Wheat', assignee: 'Harvest Crew', dueDate: '2024-06-28', status: 'Completed', category: 'Harvesting', estimatedYield: { value: 200, unit: 'tons'}, actualYield: { value: 215, unit: 'tons'} },
  { id: 'task-7', farmId: 'farm-1', zoneId: 'zone-102', title: 'Begin tomato harvest', assignee: 'Maria Garcia', dueDate: '2024-08-05', status: 'To-Do', category: 'Harvesting', estimatedYield: { value: 5, unit: 'tons'} },
  { id: 'task-8', farmId: 'farm-1', title: 'Inspect hives in Bee Yard A', assignee: 'John Farmer', dueDate: '2024-08-02', status: 'To-Do', category: 'Apiary Work' },
  { id: 'task-9', farmId: 'farm-1', zoneId: 'zone-103', title: 'Check nutrient solution pH', assignee: 'John Farmer', dueDate: '2024-08-03', status: 'To-Do', category: 'CEA Management' },
  { id: 'task-10', farmId: 'farm-1', zoneId: 'zone-104', title: 'Prune oak tree branches', assignee: 'Carlos Rey', dueDate: '2024-08-10', status: 'To-Do', category: 'Agroforestry' },
];

const mockWeather: WeatherData = {
    temperature: 24,
    humidity: 65,
    windSpeed: 15,
    precipitation: 2, // 2mm in last 24h
    forecast: [
        { day: 'Today', temp: 26, icon: '☀️' },
        { day: 'Tomorrow', temp: 27, icon: '☀️' },
        { day: 'Day After', temp: 25, icon: '⛅️' },
    ]
};

const mockControlDevices: ControlDevice[] = [
    { id: 'dev-1', name: 'Main Irrigation Pump', type: 'Water Pump', location: 'North Field Well', status: 'Off', connectionType: 'Cloud Connected', lastSeen: new Date(Date.now() - 60000 * 5).toISOString() },
    { id: 'dev-2', name: 'Greenhouse Fan #1', type: 'Ventilation Fan', location: 'Greenhouse A', status: 'On', connectionType: 'Cloud Connected', lastSeen: new Date(Date.now() - 60000 * 2).toISOString() },
    { id: 'dev-3', name: 'Feed Auger Motor', type: 'Motor', location: 'Silo B', status: 'Off', connectionType: 'Local Network Only', lastSeen: new Date(Date.now() - 60000 * 30).toISOString() },
    { id: 'dev-4', name: 'Security Lighting', type: 'Lighting System', location: 'Main Barn', status: 'On', connectionType: 'Unsupported', lastSeen: new Date(Date.now() - 60000 * 60 * 24).toISOString() },
    { id: 'dev-5', name: 'Drip System Pump', type: 'Water Pump', location: 'West Creek Field', status: 'Off', connectionType: 'Cloud Connected', lastSeen: new Date(Date.now() - 60000 * 10).toISOString() },
];

const mockFiles: ManagedFile[] = [
    { id: 'file-1', name: 'North Field - Corn Growth (July)', type: 'image', category: 'Field Photo', url: 'https://picsum.photos/seed/northfield/400/300', createdAt: '2024-07-15T10:00:00Z', fileType: 'jpg', size: 1200 },
    { id: 'file-2', name: 'Tractor John Deere 8R Manual', type: 'document', category: 'Equipment Manual', url: '#', createdAt: '2023-01-20T14:30:00Z', fileType: 'pdf', size: 5400 },
    { id: 'file-3', name: 'Soil Test Results - Zone 101', type: 'document', category: 'Soil Report', url: '#', createdAt: '2024-03-21T09:00:00Z', fileType: 'pdf', size: 350 },
    { id: 'file-4', name: 'Fertilizer Invoice - May 2024', type: 'document', category: 'Invoice', url: '#', createdAt: '2024-05-11T16:45:00Z', fileType: 'pdf', size: 150 },
    { id: 'file-5', name: 'West Creek Field - Tomato Blight', type: 'image', category: 'Crop Health', url: 'https://picsum.photos/seed/tomatoblight/400/300', createdAt: '2024-07-18T11:20:00Z', fileType: 'jpg', size: 1500 },
    { id: 'file-6', name: 'Sector A - Wheat Harvest', type: 'image', category: 'Field Photo', url: 'https://picsum.photos/seed/wheatharvest/400/300', createdAt: '2024-06-25T18:00:00Z', fileType: 'jpg', size: 2100 },
    { id: 'file-7', name: '2023 Crop Yields.xlsx', type: 'document', category: 'Invoice', url: '#', createdAt: '2024-01-10T12:00:00Z', fileType: 'xlsx', size: 85 },
];

let mockUserProfile: UserProfile = {
  id: 'user-1',
  userId: 'FARMER-001',
  name: 'John Farmer',
  email: 'john.farmer@greenvalley.com',
  role: 'Farmer',
  avatarUrl: 'https://picsum.photos/seed/user1/200/200',
  phone: '555-123-4567',
  whatsappNumber: '555-123-4567',
  address: '101 Farmstead Lane, Green Valley, CA 95201',
  location: 'Green Valley, Central Valley, California, USA',
  farmIds: ['farm-1', 'farm-2'],
  farmInfo: {
    totalLandArea: '500 Acres',
    landLocationGps: '37.7749° N, 122.4194° W',
    soilType: 'Black, Alluvial',
    irrigationType: 'Drip Irrigation, Canal',
    cropHistory: [
        { year: 2024, season: 'Kharif', crop: 'Corn', yield: '150 tons' },
        { year: 2023, season: 'Rabi', crop: 'Wheat', yield: '200 tons' },
        { year: 2023, season: 'Kharif', crop: 'Tomatoes', yield: '50 tons' },
    ]
  },
  financialInfo: {
      subsidyDetails: 'Active: PM-KISAN Scheme',
      bankDetails: 'Bank of America - **** **** 5678'
  },
  preferences: {
    language: 'English',
    notifications: {
      weatherAlerts: true,
      governmentSchemes: true,
      marketRates: false,
      cropSuggestions: true,
      taskAlerts: true,
      aiRecommendations: true,
      systemUpdates: false,
    }
  },
  security: {
      aadhaarLinked: true,
  }
};

let mockAnimals: Animal[] = [
  { id: 'animal-1', farmId: 'farm-1', tagId: 'CF001', species: 'Cattle', breed: 'Holstein', birthDate: '2021-05-20', status: 'Active', location: 'Silvopasture Plot', zoneId: 'zone-104', healthStatus: { level: 'Warning', note: 'Showing signs of lethargy and reduced appetite.', lastChecked: '2024-07-29T10:00:00Z' } },
  { id: 'animal-2', farmId: 'farm-1', tagId: 'CF002', species: 'Cattle', breed: 'Holstein', birthDate: '2022-01-15', status: 'Active', location: 'Barn 3', healthStatus: { level: 'Watch', note: 'Slight limp observed on front right leg.', lastChecked: '2024-07-30T09:00:00Z' } },
  { id: 'animal-3', farmId: 'farm-2', tagId: 'SP001', species: 'Sheep', breed: 'Merino', birthDate: '2023-03-10', status: 'Active', location: 'Pasture 2' },
  { id: 'animal-4', farmId: 'farm-1', tagId: 'CF003', species: 'Cattle', breed: 'Jersey', birthDate: '2023-08-01', status: 'Active', location: 'Silvopasture Plot', zoneId: 'zone-104' },
];

const mockMaternityRecords: MaternityRecord[] = [
  { id: 'mat-1', animalId: 'animal-1', animalTagId: 'CF001', breedingDate: '2023-11-01', expectedDueDate: '2024-08-10', outcome: 'In Progress', offspringCount: 0, notes: 'First pregnancy' },
  { id: 'mat-2', animalId: 'animal-3', animalTagId: 'SP001', breedingDate: '2024-04-05', expectedDueDate: '2024-09-05', outcome: 'In Progress', offspringCount: 0 },
];

const mockMachines: Machine[] = [
  { id: 'mach-1', farmId: 'farm-1', name: 'John Deere 8R 370', type: 'Tractor', status: 'Operational', purchaseDate: '2022-03-15', purchaseCost: 350000, lastMaintenance: '2024-06-01', nextMaintenance: '2024-12-01', operationalHours: 1250 },
  { id: 'mach-2', farmId: 'farm-1', name: 'Claas Lexion 8900', type: 'Harvester', status: 'Maintenance', purchaseDate: '2021-07-20', purchaseCost: 750000, lastMaintenance: '2024-07-10', nextMaintenance: '2024-08-01', operationalHours: 850 },
  { id: 'mach-3', farmId: 'farm-2', name: 'Kuhn VB 7190', type: 'Baler', status: 'Operational', purchaseDate: '2023-05-01', purchaseCost: 120000, lastMaintenance: '2024-05-15', nextMaintenance: '2025-05-15', operationalHours: 320 },
];

let mockWaterSources: WaterSource[] = [
  { id: 'ws-1', farmId: 'farm-1', name: 'Main Reservoir', type: 'Reservoir', capacity: 5000000, currentLevel: 3750000, alertThreshold: 25, latestQuality: { date: '2024-07-22', ph: 7.2, turbidity: 4.5, dissolvedOxygen: 8.1 } },
  { id: 'ws-2', farmId: 'farm-1', name: 'North Field Well', type: 'Well', capacity: 1000000, currentLevel: 150000, alertThreshold: 20, latestQuality: { date: '2024-07-21', ph: 6.8, turbidity: 8.2, dissolvedOxygen: 7.5 } },
  { id: 'ws-3', farmId: 'farm-2', name: 'Rainwater Harvest Tank', type: 'Tank', capacity: 50000, currentLevel: 45000, alertThreshold: 15 },
];

let mockWaterUsageRecords: WaterUsageRecord[] = [
    { id: 'wu-1', sourceId: 'ws-1', sourceName: 'Main Reservoir', date: '2024-07-20', amount: 50000, purpose: 'Irrigation', zoneId: 'zone-101', notes: 'Corn field irrigation cycle.' },
    { id: 'wu-2', sourceId: 'ws-2', sourceName: 'North Field Well', date: '2024-07-19', amount: 25000, purpose: 'Irrigation', zoneId: 'zone-102', notes: 'Tomato drip irrigation.' },
    { id: 'wu-3', sourceId: 'ws-1', sourceName: 'Main Reservoir', date: '2024-07-18', amount: 10000, purpose: 'Livestock', notes: 'Refilling cattle troughs.' },
];

let mockWaterQualityRecords: WaterQualityRecord[] = [
    { id: 'wq-1', sourceId: 'ws-1', date: '2024-06-15', ph: 7.0, turbidity: 5.1, dissolvedOxygen: 8.5 },
    { id: 'wq-2', sourceId: 'ws-1', date: '2024-07-01', ph: 7.1, turbidity: 4.8, dissolvedOxygen: 8.3 },
    { id: 'wq-3', sourceId: 'ws-1', date: '2024-07-15', ph: 7.1, turbidity: 4.8, dissolvedOxygen: 8.3 },
    { id: 'wq-4', sourceId: 'ws-1', date: '2024-07-22', ph: 7.2, turbidity: 4.5, dissolvedOxygen: 8.1 },
    { id: 'wq-5', sourceId: 'ws-2', date: '2024-06-21', ph: 6.9, turbidity: 7.9, dissolvedOxygen: 7.6 },
    { id: 'wq-6', sourceId: 'ws-2', date: '2024-07-21', ph: 6.8, turbidity: 8.2, dissolvedOxygen: 7.5 },
];

// NEW BEEKEEPING DATA
const mockApiaries: Apiary[] = [
    { id: 'apiary-1', farmId: 'farm-1', name: 'Orchard Apiary', location: 'East of North Field' },
    { id: 'apiary-2', farmId: 'farm-1', name: 'Wildflower Meadow Apiary', location: 'South Border' },
];

const mockHives: Hive[] = [
    { id: 'hive-1', apiaryId: 'apiary-1', identifier: 'OA-01', species: 'Apis mellifera', queenBirthDate: '2023-05-10', status: 'Healthy', lastInspectionDate: '2024-07-15' },
    { id: 'hive-2', apiaryId: 'apiary-1', identifier: 'OA-02', species: 'Apis mellifera', queenBirthDate: '2023-05-10', status: 'Weak', lastInspectionDate: '2024-07-15' },
    { id: 'hive-3', apiaryId: 'apiary-2', identifier: 'WM-01', species: 'Apis mellifera', queenBirthDate: '2024-04-02', status: 'Healthy' },
];

const mockHiveInspections: HiveInspection[] = [
    { id: 'insp-1', hiveId: 'hive-1', date: '2024-07-15', queenSpotted: true, broodPattern: 'Good', pests: [], honeyStores: 'High', notes: 'Strong colony, plenty of resources.' },
    { id: 'insp-2', hiveId: 'hive-2', date: '2024-07-15', queenSpotted: false, broodPattern: 'Spotty', pests: ['Varroa Mites'], honeyStores: 'Low', notes: 'Low population. Mite treatment needed.' },
];

// NEW AQUACULTURE DATA
let mockFishPonds: FishPond[] = [
    { id: 'pond-1', farmId: 'farm-1', name: 'Tilapia Pond 1', dimensions: '50m x 25m x 2m', waterTemperature: 28, ph: 7.5, dissolvedOxygen: 6.5 },
    { id: 'pond-2', farmId: 'farm-1', name: 'Catfish Pond', dimensions: '30m x 30m x 2.5m', waterTemperature: 26, ph: 7.2, dissolvedOxygen: 5.8 },
];

let mockFishBatches: FishBatch[] = [
    { id: 'batch-1', pondId: 'pond-1', species: 'Tilapia', stockDate: '2024-03-01', quantity: 5000, averageWeight: 350 },
    { id: 'batch-2', pondId: 'pond-2', species: 'Catfish', stockDate: '2024-04-15', quantity: 3000, averageWeight: 500 },
];

let mockFeedingRecordsAqua: FeedingRecordAqua[] = [
    { id: 'feed-1', pondId: 'pond-1', date: '2024-07-25', feedType: 'High-Protein Pellets', quantity: 15 },
    { id: 'feed-2', pondId: 'pond-1', date: '2024-07-24', feedType: 'High-Protein Pellets', quantity: 15 },
    { id: 'feed-3', pondId: 'pond-2', date: '2024-07-25', feedType: 'Sinking Catfish Feed', quantity: 10 },
];

// NEW CEA DATA
const mockCEASystems: CEAControlSystem[] = [
    { 
        id: 'cea-1', 
        zoneId: 'zone-103',
        lighting: { status: 'On', dailyPhotoperiod: 16, intensity: 85 },
        hvac: { 
            temperature: 22.5, 
            humidity: 62, 
            co2Level: 850,
            setpoints: {
                temperature: 22,
                humidity: 60,
            }
        },
        nutrientSolution: { ph: 6.3, electricalConductivity: 1.8, temperature: 20 },
        alerts: [
            { id: 'cea-alert-1', systemId: 'cea-1', timestamp: new Date(Date.now() - 3600000).toISOString(), severity: 'Warning', message: 'pH is slightly high (6.3). Optimal is 5.8-6.2.' },
            { id: 'cea-alert-2', systemId: 'cea-1', timestamp: new Date(Date.now() - 7200000).toISOString(), severity: 'Critical', message: 'Temperature exceeded setpoint by 3°C two hours ago.' },
        ],
        historicalData: Array.from({ length: 24 }, (_, i) => {
            const timestamp = new Date(Date.now() - (24 - i) * 3600000).toISOString();
            return {
                timestamp,
                temperature: 22 + Math.sin(i / 4) * 2 + Math.random() * 0.5,
                humidity: 60 + Math.cos(i / 3) * 5 + Math.random(),
                ph: 6.0 + Math.sin(i / 6) * 0.3 + Math.random() * 0.1,
                electricalConductivity: 1.8 + Math.cos(i/5) * 0.2 + Math.random() * 0.05
            };
        })
    }
];

// NEW TRANSACTION DATA
// FIX: Completed the mockLivestockTransactions object which was causing a type error.
let mockLivestockTransactions: LivestockTransaction[] = [
    { id: 'lt-1', type: 'Purchase', date: '2024-01-15T11:00', tagId: 'CF004', species: 'Cattle', breed: 'Angus', party: { name: 'Cattle Ranchers Co.' }, amount: 2500, paymentMethod: 'E-Banking', notes: 'New bull for breeding.' },
];
// --- HELPER FUNCTIONS ---
const MOCK_API_LATENCY = 300; // in milliseconds
const simulateApiCall = <T>(data: T): Promise<T> => {
    return new Promise(resolve => {
        setTimeout(() => resolve(JSON.parse(JSON.stringify(data))), MOCK_API_LATENCY);
    });
};

// --- API FUNCTIONS ---

// Farm and Zone Management
export const getFarms = async (): Promise<Farm[]> => simulateApiCall(mockFarms);
export const addFarm = async (farmData: Omit<Farm, 'id'>): Promise<Farm> => {
    const newFarm: Farm = { ...farmData, id: `farm-${Date.now()}` };
    mockFarms.push(newFarm);
    return simulateApiCall(newFarm);
};
export const updateFarm = async (updatedFarm: Farm): Promise<Farm> => {
    const index = mockFarms.findIndex(f => f.id === updatedFarm.id);
    if (index !== -1) {
        mockFarms[index] = updatedFarm;
        return simulateApiCall(updatedFarm);
    }
    throw new Error('Farm not found');
};

export const getZonesByFarmId = async (farmId: string): Promise<Zone[]> => {
    return simulateApiCall(mockZones.filter(zone => zone.farmId === farmId));
};
export const addZone = async (zoneData: Omit<Zone, 'id'>): Promise<Zone> => {
    const newZone: Zone = { ...zoneData, id: `zone-${Date.now()}` };
    mockZones.push(newZone);
    return simulateApiCall(newZone);
};
export const updateZone = async (updatedZone: Zone): Promise<Zone> => {
    const index = mockZones.findIndex(z => z.id === updatedZone.id);
    if (index !== -1) {
        mockZones[index] = updatedZone;
        return simulateApiCall(updatedZone);
    }
    throw new Error('Zone not found');
};


// Soil & Weather
export const getSoilTestByZoneId = async (zoneId: string): Promise<SoilTest[]> => {
    const tests = mockSoilTests.filter(test => test.zoneId === zoneId).sort((a,b) => new Date(b.sampleDate).getTime() - new Date(a.sampleDate).getTime());
    return simulateApiCall(tests);
};

export const getWeather = async (): Promise<WeatherData> => simulateApiCall(mockWeather);


// Inventory & Finance
export const getInventory = async (): Promise<InventoryItem[]> => simulateApiCall(mockInventory);

export const addInventoryItem = async (itemData: Omit<InventoryItem, 'id'>): Promise<InventoryItem> => {
    const newItem: InventoryItem = { ...itemData, id: `inv-${Date.now()}` };
    mockInventory.push(newItem);
    return simulateApiCall(newItem);
};

export const updateInventoryItem = async (updatedItem: InventoryItem): Promise<InventoryItem> => {
    const index = mockInventory.findIndex(i => i.id === updatedItem.id);
    if (index !== -1) {
        mockInventory[index] = updatedItem;
        return simulateApiCall(updatedItem);
    }
    throw new Error('Inventory item not found');
};

export const deleteInventoryItem = async (itemId: string): Promise<{ success: boolean }> => {
    mockInventory = mockInventory.filter(i => i.id !== itemId);
    return simulateApiCall({ success: true });
};


export const getStockAdjustments = async (): Promise<StockAdjustment[]> => simulateApiCall(mockStockAdjustments);

export const addStockAdjustment = async (adjustmentData: Omit<StockAdjustment, 'id'>): Promise<StockAdjustment> => {
    const newAdjustment: StockAdjustment = { ...adjustmentData, id: `adj-${Date.now()}` };
    mockStockAdjustments.unshift(newAdjustment); // Add to beginning
    // Also update inventory
    const itemIndex = mockInventory.findIndex(i => i.id === newAdjustment.itemId);
    if(itemIndex !== -1) {
        mockInventory[itemIndex].quantity += newAdjustment.quantityChange;
    }
    return simulateApiCall(newAdjustment);
};

export const getMaterialUsageRecords = async (): Promise<MaterialUsageRecord[]> => simulateApiCall(mockMaterialUsageRecords);

export const addMaterialUsageRecord = async (usageData: Omit<MaterialUsageRecord, 'id'>): Promise<MaterialUsageRecord> => {
    const newRecord: MaterialUsageRecord = { ...usageData, id: `use-${Date.now()}` };
    mockMaterialUsageRecords.unshift(newRecord);
    // Also update inventory
    const itemIndex = mockInventory.findIndex(i => i.id === newRecord.itemId);
    if(itemIndex !== -1) {
        mockInventory[itemIndex].quantity -= newRecord.quantityUsed;
    }
    return simulateApiCall(newRecord);
};


export const getFinanceEntries = async (): Promise<FinanceEntry[]> => simulateApiCall(mockFinance);

export const addFinanceEntry = async (entryData: Omit<FinanceEntry, 'id'>): Promise<FinanceEntry> => {
    const newEntry: FinanceEntry = { ...entryData, id: `fin-${Date.now()}` };
    mockFinance.push(newEntry);
    return simulateApiCall(newEntry);
};

// Tasks
export const getTasksByFarmId = async (farmId: string): Promise<Task[]> => {
    return simulateApiCall(mockTasks.filter(task => task.farmId === farmId));
};

export const addTask = async (taskData: Omit<Task, 'id'>): Promise<Task> => {
    const newTask: Task = { ...taskData, id: `task-${Date.now()}` };
    mockTasks.push(newTask);
    return simulateApiCall(newTask);
};

export const updateTask = async (updatedTask: Task): Promise<Task> => {
    const index = mockTasks.findIndex(t => t.id === updatedTask.id);
    if (index !== -1) {
        mockTasks[index] = updatedTask;
        return simulateApiCall(updatedTask);
    }
    throw new Error('Task not found');
};


// Labor
export const getLaborers = async (): Promise<Laborer[]> => simulateApiCall(mockLaborers);
export const addLaborer = async (laborerData: Omit<Laborer, 'id'>): Promise<Laborer> => {
    const newLaborer: Laborer = { ...laborerData, id: `lab-${Date.now()}` };
    mockLaborers.push(newLaborer);
    return simulateApiCall(newLaborer);
};
export const updateLaborer = async (updatedLaborer: Laborer): Promise<Laborer> => {
    const index = mockLaborers.findIndex(l => l.id === updatedLaborer.id);
    if (index !== -1) {
        mockLaborers[index] = updatedLaborer;
        return simulateApiCall(updatedLaborer);
    }
    throw new Error('Laborer not found');
};

export const getAttendanceForDate = async (date: string): Promise<{ laborerId: string; name: string; status: AttendanceRecord['status']; }[]> => {
    const todaysRecords = mockAttendance.filter(a => a.date === date);
    const dailyStatus = mockLaborers
        .filter(l => l.status === 'Active')
        .map(laborer => {
            const record = todaysRecords.find(r => r.laborerId === laborer.id);
            return {
                laborerId: laborer.id,
                name: laborer.basicInfo.fullName,
                status: record ? record.status : 'Absent' // Default to absent
            };
    });
    return simulateApiCall(dailyStatus);
};

export const updateAttendance = async (laborerId: string, date: string, status: AttendanceRecord['status']): Promise<AttendanceRecord> => {
    const existingIndex = mockAttendance.findIndex(a => a.date === date && a.laborerId === laborerId);
    if (existingIndex !== -1) {
        mockAttendance[existingIndex].status = status;
        return simulateApiCall(mockAttendance[existingIndex]);
    } else {
        const newRecord: AttendanceRecord = { id: `att-${laborerId}-${date}`, laborerId, date, status };
        mockAttendance.push(newRecord);
        return simulateApiCall(newRecord);
    }
};

export const getAttendanceForDateRange = async (startDate: string, endDate: string): Promise<AttendanceRecord[]> => {
    const start = new Date(startDate);
    const end = new Date(endDate);
    const records = mockAttendance.filter(a => {
        const recordDate = new Date(a.date);
        return recordDate >= start && recordDate <= end;
    });
    return simulateApiCall(records);
};

export const addLaborPayment = async (paymentData: Omit<FinanceEntry, 'id' | 'type' | 'category'>): Promise<FinanceEntry> => {
    const newPayment: FinanceEntry = {
        id: `fin-${Date.now()}`,
        type: 'Expense',
        category: 'Labor Payment',
        ...paymentData
    };
    mockFinance.push(newPayment);
    return simulateApiCall(newPayment);
};


// Automation & Control
export const getControlDevices = async (): Promise<ControlDevice[]> => simulateApiCall(mockControlDevices);
export const updateDeviceStatus = async (deviceId: string, status: 'On' | 'Off'): Promise<ControlDevice> => {
    const device = mockControlDevices.find(d => d.id === deviceId);
    if (device && device.connectionType === 'Cloud Connected') {
        device.status = status;
        device.lastSeen = new Date().toISOString();
        return simulateApiCall(device);
    }
    throw new Error('Device not found or not controllable');
};
export const addDevice = async (deviceData: Omit<ControlDevice, 'id' | 'status' | 'lastSeen'>): Promise<ControlDevice> => {
    const newDevice: ControlDevice = {
        ...deviceData,
        id: `dev-${Date.now()}`,
        status: 'Off',
        lastSeen: new Date().toISOString()
    };
    mockControlDevices.push(newDevice);
    return simulateApiCall(newDevice);
};
export const updateDevice = async (updatedDevice: ControlDevice): Promise<ControlDevice> => {
    const index = mockControlDevices.findIndex(d => d.id === updatedDevice.id);
    if (index > -1) {
        mockControlDevices[index] = { ...mockControlDevices[index], ...updatedDevice };
        return simulateApiCall(mockControlDevices[index]);
    }
    throw new Error('Device not found');
};

// Files
export const getFiles = async (): Promise<ManagedFile[]> => simulateApiCall(mockFiles);
export const addFile = async (fileData: Omit<ManagedFile, 'id'>): Promise<ManagedFile> => {
    const newFile: ManagedFile = { ...fileData, id: `file-${Date.now()}` };
    mockFiles.push(newFile);
    return simulateApiCall(newFile);
};

// User Profile
export const getUserProfile = async (): Promise<UserProfile> => simulateApiCall(mockUserProfile);
export const updateUserProfile = async (profileData: UserProfile): Promise<UserProfile> => {
    mockUserProfile = profileData;
    return simulateApiCall(mockUserProfile);
};


// Livestock
export const getAnimals = async (): Promise<Animal[]> => simulateApiCall(mockAnimals);
export const addAnimal = async (animalData: Omit<Animal, 'id' | 'farmId'>): Promise<Animal> => {
    const newAnimal: Animal = { ...animalData, id: `animal-${Date.now()}`, farmId: 'farm-1' };
    mockAnimals.push(newAnimal);
    return simulateApiCall(newAnimal);
};
export const updateAnimal = async (updatedAnimal: Animal): Promise<Animal> => {
    const index = mockAnimals.findIndex(a => a.id === updatedAnimal.id);
    if (index !== -1) {
        mockAnimals[index] = updatedAnimal;
        return simulateApiCall(updatedAnimal);
    }
    throw new Error('Animal not found');
};

export const getMaternityRecords = async (): Promise<MaternityRecord[]> => simulateApiCall(mockMaternityRecords);
export const addMaternityRecord = async (recordData: Omit<MaternityRecord, 'id' | 'animalTagId'>): Promise<MaternityRecord> => {
    const animal = mockAnimals.find(a => a.id === recordData.animalId);
    if (!animal) throw new Error("Animal not found for maternity record");
    const newRecord: MaternityRecord = { ...recordData, id: `mat-${Date.now()}`, animalTagId: animal.tagId };
    mockMaternityRecords.push(newRecord);
    return simulateApiCall(newRecord);
};
export const updateMaternityRecord = async (updatedRecord: MaternityRecord): Promise<MaternityRecord> => {
    const index = mockMaternityRecords.findIndex(r => r.id === updatedRecord.id);
    if (index !== -1) {
        mockMaternityRecords[index] = updatedRecord;
        return simulateApiCall(updatedRecord);
    }
    throw new Error('Maternity record not found');
};

export const getLivestockTransactions = async(): Promise<LivestockTransaction[]> => simulateApiCall(mockLivestockTransactions);
export const addLivestockTransaction = async(data: Omit<LivestockTransaction, 'id'>): Promise<LivestockTransaction> => {
    const newTransaction: LivestockTransaction = { ...data, id: `lt-${Date.now()}`};
    mockLivestockTransactions.unshift(newTransaction);
    // Add corresponding finance entry
    const newFinanceEntry: FinanceEntry = {
        id: `fin-${Date.now()}`,
        date: data.date.split('T')[0],
        type: data.type === 'Sale' ? 'Income' : 'Expense',
        category: `Livestock ${data.type}`,
        amount: data.amount,
        notes: `${data.type} of ${data.species} (${data.tagId}) with ${data.party.name}`,
        sourceId: newTransaction.id,
        paymentMethod: data.paymentMethod
    }
    mockFinance.push(newFinanceEntry);
    return simulateApiCall(newTransaction);
}


// Water Management
export const getWaterSources = async (): Promise<WaterSource[]> => simulateApiCall(mockWaterSources);
export const addWaterSource = async (sourceData: Omit<WaterSource, 'id'>): Promise<WaterSource> => {
    const newSource: WaterSource = { ...sourceData, id: `ws-${Date.now()}` };
    mockWaterSources.push(newSource);
    return simulateApiCall(newSource);
};
export const updateWaterSource = async (updatedSource: WaterSource): Promise<WaterSource> => {
    const index = mockWaterSources.findIndex(s => s.id === updatedSource.id);
    if (index !== -1) {
        mockWaterSources[index] = updatedSource;
        return simulateApiCall(updatedSource);
    }
    throw new Error('Water source not found');
};

export const getWaterUsageRecords = async (): Promise<WaterUsageRecord[]> => simulateApiCall(mockWaterUsageRecords);
export const addWaterUsageRecord = async (usageData: Omit<WaterUsageRecord, 'id'|'sourceName'>): Promise<WaterUsageRecord> => {
    const source = mockWaterSources.find(s => s.id === usageData.sourceId);
    if (!source) throw new Error('Water source not found');
    const newRecord: WaterUsageRecord = { ...usageData, id: `wu-${Date.now()}`, sourceName: source.name };
    mockWaterUsageRecords.unshift(newRecord);
    // Update source level
    source.currentLevel -= usageData.amount;
    return simulateApiCall(newRecord);
};

export const getWaterQualityBySourceId = async(sourceId: string): Promise<WaterQualityRecord[]> => {
    const records = mockWaterQualityRecords.filter(r => r.sourceId === sourceId).sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    return simulateApiCall(records);
};
export const addWaterQualityRecord = async(recordData: Omit<WaterQualityRecord, 'id'>): Promise<WaterQualityRecord> => {
    const newRecord: WaterQualityRecord = { ...recordData, id: `wq-${Date.now()}` };
    mockWaterQualityRecords.push(newRecord);
    // Update latest quality on source
    const source = mockWaterSources.find(s => s.id === recordData.sourceId);
    if (source) {
        source.latestQuality = { ...recordData };
    }
    return simulateApiCall(newRecord);
};


// Beekeeping
export const getApiaries = async (): Promise<Apiary[]> => simulateApiCall(mockApiaries);
export const getHives = async (): Promise<Hive[]> => simulateApiCall(mockHives);
export const getHiveInspections = async (hiveId: string): Promise<HiveInspection[]> => {
    return simulateApiCall(mockHiveInspections.filter(i => i.hiveId === hiveId));
};


// Aquaculture
export const getFishPonds = async (): Promise<FishPond[]> => simulateApiCall(mockFishPonds);
export const addFishPond = async (pondData: Omit<FishPond, 'id'>): Promise<FishPond> => {
    const newPond: FishPond = { ...pondData, id: `pond-${Date.now()}` };
    mockFishPonds.push(newPond);
    return simulateApiCall(newPond);
};
export const updateFishPond = async (updatedPond: FishPond): Promise<FishPond> => {
    const index = mockFishPonds.findIndex(p => p.id === updatedPond.id);
    if (index > -1) {
        mockFishPonds[index] = updatedPond;
        return simulateApiCall(updatedPond);
    }
    throw new Error('Pond not found');
};

export const getFishBatches = async (): Promise<FishBatch[]> => simulateApiCall(mockFishBatches);
export const getFeedingRecordsByPondId = async (pondId: string): Promise<FeedingRecordAqua[]> => {
    return simulateApiCall(mockFeedingRecordsAqua.filter(r => r.pondId === pondId).sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
};
export const addFeedingRecordAqua = async (recordData: Omit<FeedingRecordAqua, 'id'>): Promise<FeedingRecordAqua> => {
    const newRecord: FeedingRecordAqua = { ...recordData, id: `feed-${Date.now()}` };
    mockFeedingRecordsAqua.push(newRecord);
    return simulateApiCall(newRecord);
};
export const updateFeedingRecordAqua = async (updatedRecord: FeedingRecordAqua): Promise<FeedingRecordAqua> => {
    const index = mockFeedingRecordsAqua.findIndex(r => r.id === updatedRecord.id);
    if(index > -1) {
        mockFeedingRecordsAqua[index] = updatedRecord;
        return simulateApiCall(updatedRecord);
    }
    throw new Error('Feeding record not found');
};
export const deleteFeedingRecordAqua = async (recordId: string): Promise<{ success: boolean }> => {
    mockFeedingRecordsAqua = mockFeedingRecordsAqua.filter(r => r.id !== recordId);
    return simulateApiCall({ success: true });
};
export const getAquacultureTransactions = async(): Promise<AquacultureTransaction[]> => {
    // Placeholder
    return simulateApiCall([]);
};
export const addAquacultureTransaction = async(data: Omit<AquacultureTransaction, 'id'>): Promise<AquacultureTransaction> => {
    // Placeholder
    const newTransaction: AquacultureTransaction = { ...data, id: `at-${Date.now()}`};
    return simulateApiCall(newTransaction);
};


// CEA
export const getCEASystems = async (): Promise<CEAControlSystem[]> => simulateApiCall(mockCEASystems);
export const updateCEASystemSettings = async (systemId: string, settings: Partial<CEAControlSystem>): Promise<CEAControlSystem> => {
    const system = mockCEASystems.find(s => s.id === systemId);
    if (!system) throw new Error('System not found');
    
    if (settings.lighting) system.lighting = { ...system.lighting, ...settings.lighting };
    if (settings.hvac?.setpoints) system.hvac.setpoints = { ...system.hvac.setpoints, ...settings.hvac.setpoints };

    // Simulate dosing action
    if ((settings.nutrientSolution as any)?.action) {
        const action = (settings.nutrientSolution as any).action;
        if(action === 'pH Up') system.nutrientSolution.ph = Math.min(7.5, system.nutrientSolution.ph + 0.2);
        if(action === 'pH Down') system.nutrientSolution.ph = Math.max(5.0, system.nutrientSolution.ph - 0.2);
        if(action === 'EC Up') system.nutrientSolution.electricalConductivity = Math.min(2.5, system.nutrientSolution.electricalConductivity + 0.1);
    }
    
    return simulateApiCall(system);
};

// Dashboard
export const getDashboardSummary = async (): Promise<DashboardSummary> => {
    const alerts: ProactiveAlert[] = [
        { id: 'pa-1', type: 'Disease Risk', severity: 'High', title: 'High Blight Risk in North Field', message: 'Conditions are favorable for blight development in your corn crop due to high humidity.', recommendation: 'Scout the field immediately and consider a preventative fungicide application.', relatedId: 'zone-101', date: '2024-07-28' },
        { id: 'pa-2', type: 'Low Stock', severity: 'Medium', title: 'Urea Fertilizer Stock Low', message: 'You have 50kg of Urea remaining, which is below your reorder level of 200kg.', recommendation: 'Place an order with your supplier to avoid shortages.', relatedId: 'inv-1', date: '2024-07-28' },
        { id: 'pa-3', type: 'System Anomaly', severity: 'Warning', title: 'CEA pH is high', message: 'The pH in Greenhouse A is 6.3, which is slightly above the optimal range for lettuce.', recommendation: 'Consider dosing with pH down solution.', relatedId: 'cea-1', date: '2024-07-29' },
    ];
    const yieldForecasts: YieldForecast[] = [
        { cropName: 'Corn', forecastedYield: 150.5, confidence: 0.85, notes: 'Based on current growth and weather patterns.' },
        { cropName: 'Tomatoes', forecastedYield: 48.2, confidence: 0.90, notes: 'Excellent fruit set observed.' },
        { cropName: 'Lettuce', forecastedYield: 2.1, confidence: 0.95, notes: 'Controlled environment ensures stable yield.' },
    ];
    const financialForecasts: FinancialForecast[] = [
        { month: 'August', projectedIncome: 12000, projectedExpenses: 8500, projectedNet: 3500 },
        { month: 'September', projectedIncome: 75000, projectedExpenses: 25000, projectedNet: 50000 },
        { month: 'October', projectedIncome: 5000, projectedExpenses: 6000, projectedNet: -1000 },
    ];
    const beekeeping: BeekeepingSummary = {
        totalHives: mockHives.length,
        honeyProductionYTD: 120, // Mocked
        hivesHealthy: mockHives.filter(h => h.status === 'Healthy').length,
        hivesAtRisk: mockHives.filter(h => h.status !== 'Healthy').length,
    };
    const aquaculture: AquacultureSummary = {
        totalPonds: mockFishPonds.length,
        totalFishBiomass: mockFishBatches.reduce((acc, b) => acc + (b.quantity * b.averageWeight / 1000), 0),
        pondsWithAlerts: mockFishPonds.filter(p => p.ph < 6.5 || p.ph > 8.5 || p.dissolvedOxygen < 5).length,
    };
    const cea: CEASummary = {
        activeSystems: mockCEASystems.length,
        systemsWithAlerts: mockCEASystems.filter(s => s.alerts && s.alerts.length > 0).length,
        powerConsumptionToday: 45.6 // Mocked
    };
    
    return simulateApiCall({ alerts, yieldForecasts, financialForecasts, beekeeping, aquaculture, cea });
};

export const getProactiveAlerts = async (): Promise<ProactiveAlert[]> => {
    const summary = await getDashboardSummary();
    return simulateApiCall(summary.alerts);
};


// AUTOMATION RULES
let mockAutomationRules: AutomationRule[] = [
    {
        id: 'rule-1',
        name: 'Night Irrigation for North Field',
        trigger: { type: 'schedule', condition: 'time_of_day_is', targetId: 'scheduler', value: '22:00' },
        action: { type: 'turn_on', targetDeviceId: 'dev-1', durationMinutes: 60 },
        isEnabled: true
    },
    {
        id: 'rule-2',
        name: 'Greenhouse Emergency Ventilation',
        trigger: { type: 'device_sensor', condition: 'temperature_above', targetId: 'sensor-gh-1', value: 30 },
        action: { type: 'turn_on', targetDeviceId: 'dev-2' },
        isEnabled: true
    }
];
export const getAutomationRules = async (): Promise<AutomationRule[]> => simulateApiCall(mockAutomationRules);
export const addAutomationRule = async (ruleData: Omit<AutomationRule, 'id'>): Promise<AutomationRule> => {
    const newRule: AutomationRule = { ...ruleData, id: `rule-${Date.now()}` };
    mockAutomationRules.push(newRule);
    return simulateApiCall(newRule);
};
export const updateAutomationRule = async (updatedRule: AutomationRule): Promise<AutomationRule> => {
    const index = mockAutomationRules.findIndex(r => r.id === updatedRule.id);
    if(index > -1) {
        mockAutomationRules[index] = updatedRule;
        return simulateApiCall(updatedRule);
    }
    throw new Error('Rule not found');
};

// Crop Rotation
const mockCropRotationPlans: CropRotationPlan[] = [
    {
        id: 'crp-1',
        zoneId: 'zone-101',
        zoneName: 'North Field',
        years: [
            { year: 2024, crop: 'Corn', notes: 'Heavy nitrogen feeder.' },
            { year: 2025, crop: 'Soybeans', notes: 'Nitrogen-fixing legume to replenish soil.' },
            { year: 2026, crop: 'Wheat', notes: 'Winter cover crop, different root structure.' },
        ]
    },
    {
        id: 'crp-2',
        zoneId: 'zone-102',
        zoneName: 'West Creek Field',
        years: [
            { year: 2024, crop: 'Tomatoes', notes: 'High value cash crop.' },
            { year: 2025, crop: 'Cover Crop Mix (Clover & Rye)', notes: 'Improve soil organic matter and prevent erosion.' },
            { year: 2026, crop: 'Squash', notes: 'Different plant family to break pest cycles.' },
        ]
    }
];

export const getCropRotationPlans = async (farmId: string): Promise<CropRotationPlan[]> => {
    // Farm ID not used yet, as zones are not strictly linked back in mock data
    return simulateApiCall(mockCropRotationPlans);
};


// Robotics
let mockRobots: Robot[] = [
    { id: 'robot-1', name: 'Scout Rover 1', type: 'Scout Rover', status: 'Idle', batteryLevel: 85, currentZoneId: 'zone-101', softwareVersion: 'v1.2.1', updateAvailable: true },
    { id: 'robot-2', name: 'WeedZap Drone A', type: 'Weeding Drone', status: 'Charging', batteryLevel: 45, currentZoneId: 'zone-102', softwareVersion: 'v2.0.3', updateAvailable: false },
    { id: 'robot-3', name: 'Harvester Unit 7', type: 'Harvester', status: 'Working', batteryLevel: 60, currentZoneId: 'zone-201', softwareVersion: 'v1.5.0', updateAvailable: false, activeMission: { type: 'Harvesting', progress: 45 } },
];

export const getRobots = async(): Promise<Robot[]> => {
    // Simulate progress and state changes
    mockRobots.forEach(robot => {
        if (robot.status === 'Working' && robot.activeMission) {
            robot.activeMission.progress = Math.min(100, robot.activeMission.progress + Math.random() * 5);
            robot.batteryLevel = Math.max(0, robot.batteryLevel - Math.random() * 2);
            if (robot.activeMission.progress >= 100) {
                robot.status = 'Idle';
                robot.activeMission = undefined;
            }
        } else if (robot.status === 'Charging') {
            robot.batteryLevel = Math.min(100, robot.batteryLevel + Math.random() * 8);
            if (robot.batteryLevel >= 100) {
                robot.status = 'Idle';
            }
        } else if (robot.status === 'Updating' && robot.activeMission) {
            robot.activeMission.progress = Math.min(100, robot.activeMission.progress + Math.random() * 10);
            if(robot.activeMission.progress >= 100) {
                robot.status = 'Idle';
                robot.activeMission = undefined;
                robot.updateAvailable = false;
                robot.softwareVersion = 'v1.3.0'; // Mock update
            }
        }
    });
    return simulateApiCall(mockRobots);
};

export const startRobotMission = async(robotId: string, missionType: Robot['activeMission']['type']): Promise<Robot> => {
    const robot = mockRobots.find(r => r.id === robotId);
    if(robot && robot.status === 'Idle') {
        robot.status = 'Working';
        robot.activeMission = { type: missionType, progress: 0 };
        return simulateApiCall(robot);
    }
    throw new Error('Robot is not available for a mission.');
};

export const returnRobotToBase = async(robotId: string): Promise<Robot> => {
    const robot = mockRobots.find(r => r.id === robotId);
    if(robot) {
        robot.status = 'Idle';
        robot.activeMission = undefined;
        return simulateApiCall(robot);
    }
    throw new Error('Robot not found.');
};

export const updateRobotSoftware = async(robotId: string): Promise<Robot> => {
    const robot = mockRobots.find(r => r.id === robotId);
    if (robot && robot.status === 'Idle' && robot.updateAvailable) {
        robot.status = 'Updating';
        robot.activeMission = { type: 'Updating', progress: 0 };
        return simulateApiCall(robot);
    }
    throw new Error('Robot cannot be updated right now.');
};

export const addRobot = async (robotData: Omit<Robot, 'id' | 'status' | 'batteryLevel' | 'activeMission'>): Promise<Robot> => {
    const newRobot: Robot = {
        ...robotData,
        id: `robot-${Date.now()}`,
        status: 'Idle',
        batteryLevel: 100,
    };
    mockRobots.push(newRobot);
    return simulateApiCall(newRobot);
};


// Data Management
export const getRecycleBinItems = async (): Promise<RecycledItem[]> => simulateApiCall(mockRecycleBin);

export const moveItemsToRecycleBin = async (type: DataTypeForCleanup, ids: string[]): Promise<{ success: true }> => {
    let sourceArray: any[];
    switch (type) {
        case 'Completed Tasks': sourceArray = mockTasks; break;
        case 'Inactive Laborers': sourceArray = mockLaborers; break;
        case 'Old Financial Entries': sourceArray = mockFinance; break;
    }
    
    const itemsToMove = sourceArray.filter(item => ids.includes(item.id));
    itemsToMove.forEach(item => {
        mockRecycleBin.unshift({
            id: `rec-${Date.now()}-${item.id}`,
            type,
            data: item,
            deletedAt: new Date().toISOString()
        });
    });

    switch (type) {
        case 'Completed Tasks': mockTasks = mockTasks.filter(item => !ids.includes(item.id)); break;
        case 'Inactive Laborers': mockLaborers = mockLaborers.filter(item => !ids.includes(item.id)); break;
        case 'Old Financial Entries': mockFinance = mockFinance.filter(item => !ids.includes(item.id)); break;
    }

    return simulateApiCall({ success: true });
};

export const restoreRecycleBinItem = async(recycledId: string): Promise<{ success: true }> => {
    const index = mockRecycleBin.findIndex(item => item.id === recycledId);
    if (index === -1) throw new Error('Item not found in recycle bin');

    const itemToRestore = mockRecycleBin[index];
    mockRecycleBin.splice(index, 1);

     switch (itemToRestore.type) {
        case 'Completed Tasks': mockTasks.push(itemToRestore.data); break;
        case 'Inactive Laborers': mockLaborers.push(itemToRestore.data); break;
        case 'Old Financial Entries': mockFinance.push(itemToRestore.data); break;
    }
    return simulateApiCall({ success: true });
};
export const deleteRecycleBinItemPermanently = async(recycledId: string): Promise<{ success: true }> => {
    mockRecycleBin = mockRecycleBin.filter(item => item.id !== recycledId);
    return simulateApiCall({ success: true });
};

export const getDataForCleanup = async(type: DataTypeForCleanup, startDate?: string, endDate?: string): Promise<any[]> => {
     switch (type) {
        case 'Completed Tasks':
            return simulateApiCall(mockTasks.filter(t => t.status === 'Completed' && t.dueDate >= startDate! && t.dueDate <= endDate!));
        case 'Inactive Laborers':
            return simulateApiCall(mockLaborers.filter(l => l.status === 'Inactive'));
        case 'Old Financial Entries':
            return simulateApiCall(mockFinance.filter(f => f.date >= startDate! && f.date <= endDate!));
        default:
            return simulateApiCall([]);
    }
};

// Project Planning
let mockProjectPlans: ProjectPlan[] = [
    {
        id: 'proj-1',
        farmId: 'farm-1',
        zoneId: 'zone-101',
        name: 'Corn Planting Season 2024',
        subTitle: 'High-yield corn cultivation in North Field',
        lead: 'John Farmer',
        startDate: '2024-04-01',
        budgetSummary: { budget: 15000, actual: 12500, variance: 2500, income: 45000 },
        tasks: [
            { id: 'pt-1', phase: 'Phase 1: Preparation', task: 'Soil Testing and Analysis', fromDate: '2024-04-01', toDate: '2024-04-05', isMilestone: false, fixedCost: 200, budget: 200, actual: 200 },
            { id: 'pt-2', phase: 'Phase 1: Preparation', task: 'Plowing and Tilling', fromDate: '2024-04-06', toDate: '2024-04-10', isMilestone: false, labor: { count: 2, rate: 400, total: 800 }, budget: 800, actual: 800 },
            { id: 'pt-3', phase: 'Phase 2: Planting', task: 'Milestone: Planting Complete', isMilestone: true, phase: 'Phase 2: Planting', budget: 0, actual: 0 },
            { id: 'pt-4', phase: 'Phase 2: Planting', task: 'Seed Purchase & Planting', fromDate: '2024-04-15', toDate: '2024-04-16', isMilestone: false, materials: { units: 50, rate: 80, total: 4000 }, labor: { count: 3, rate: 300, total: 900 }, budget: 4900, actual: 4900 },
        ]
    }
];
export const getProjectPlans = async (farmId: string): Promise<ProjectPlan[]> => {
    return simulateApiCall(mockProjectPlans.filter(p => p.farmId === farmId));
};
export const addProject = async(projectData: Omit<ProjectPlan, 'id' | 'tasks' | 'budgetSummary'>): Promise<ProjectPlan> => {
    const newProject: ProjectPlan = {
        ...projectData,
        id: `proj-${Date.now()}`,
        tasks: [],
        budgetSummary: { budget: 0, actual: 0, variance: 0, income: 0 }
    };
    mockProjectPlans.push(newProject);
    return simulateApiCall(newProject);
};
export const updateProjectPlan = async(updatedPlan: ProjectPlan): Promise<ProjectPlan> => {
    const index = mockProjectPlans.findIndex(p => p.id === updatedPlan.id);
    if(index > -1) {
        mockProjectPlans[index] = { ...mockProjectPlans[index], ...updatedPlan };
        return simulateApiCall(mockProjectPlans[index]);
    }
    throw new Error('Project not found');
};

const recalculateProjectBudget = (projectId: string) => {
    const project = mockProjectPlans.find(p => p.id === projectId);
    if (project) {
        const budget = project.tasks.reduce((sum, task) => sum + (task.budget || 0), 0);
        const actual = project.tasks.reduce((sum, task) => sum + (task.actual || 0), 0);
        const income = project.tasks.reduce((sum, task) => sum + (task.income?.total || 0), 0);
        project.budgetSummary = {
            budget,
            actual,
            income,
            variance: budget - actual
        };
    }
};

export const addProjectTask = async(projectId: string, taskData: Omit<ProjectTask, 'id'>): Promise<ProjectTask> => {
    const project = mockProjectPlans.find(p => p.id === projectId);
    if (!project) throw new Error('Project not found');
    const newTask: ProjectTask = { ...taskData, id: `pt-${Date.now()}` };
    project.tasks.push(newTask);
    recalculateProjectBudget(projectId);
    return simulateApiCall(newTask);
};

export const updateProjectTask = async(projectId: string, updatedTask: ProjectTask): Promise<ProjectTask> => {
    const project = mockProjectPlans.find(p => p.id === projectId);
    if (!project) throw new Error('Project not found');
    const index = project.tasks.findIndex(t => t.id === updatedTask.id);
    if (index > -1) {
        project.tasks[index] = updatedTask;
        recalculateProjectBudget(projectId);
        return simulateApiCall(updatedTask);
    }
    throw new Error('Task not found');
};

export const deleteProjectTask = async (projectId: string, taskId: string): Promise<{ success: true }> => {
     const project = mockProjectPlans.find(p => p.id === projectId);
    if (!project) throw new Error('Project not found');
    project.tasks = project.tasks.filter(t => t.id !== taskId);
    recalculateProjectBudget(projectId);
    return simulateApiCall({ success: true });
};
