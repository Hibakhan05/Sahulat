import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { env } from '../config/env.js';
import Booking from '../models/Booking.js';
import BookingStatusHistory from '../models/BookingStatusHistory.js';
import Counter from '../models/Counter.js';
import InviteCode from '../models/InviteCode.js';
import Notification from '../models/Notification.js';
import ProviderProfile from '../models/ProviderProfile.js';
import Service from '../models/Service.js';
import User from '../models/User.js';
import WalletTransaction from '../models/WalletTransaction.js';

const demoPassword = 'SahulatDemo!2026';
const currentYear = new Date().getFullYear();

const serviceData = [
  {
    name: 'Plumber',
    category: 'Home Services',
    basePrice: 1800,
    description: 'Basic plumbing repair and maintenance.'
  },
  {
    name: 'Electrician',
    category: 'Home Services',
    basePrice: 2000,
    description: 'Home electrical inspection and repair.'
  },
  {
    name: 'AC Repair',
    category: 'Home Services',
    basePrice: 3500,
    description: 'Air conditioner inspection and repair.'
  },
  {
    name: 'Deep Cleaning',
    category: 'Home Services',
    basePrice: 4500,
    description: 'Deep cleaning for a small home.'
  },
  {
    name: 'Doctor Consultation',
    category: 'Health',
    basePrice: 2500,
    description: 'General physician home consultation.'
  },
  {
    name: 'Physiotherapy Session',
    category: 'Health',
    basePrice: 3000,
    description: 'One home physiotherapy session.'
  },
  {
    name: 'Lab Test at Home',
    category: 'Health',
    basePrice: 2200,
    description: 'Sample collection at home.'
  },
  {
    name: 'Math Tutor',
    category: 'Education',
    basePrice: 4000,
    description: 'One introductory home tutoring session.'
  }
];

async function clearCollections() {
  const models = [
    BookingStatusHistory,
    Booking,
    WalletTransaction,
    Notification,
    ProviderProfile,
    InviteCode,
    Counter,
    Service,
    User
  ];

  // The explicit development reseed clears history without exposing a delete API.
  await Promise.all(models.map((model) => model.collection.deleteMany({})));
}

async function seed() {
  if (!env.adminInviteCode || env.adminInviteCode.startsWith('replace_')) {
    throw new Error('Set a private ADMIN_INVITE_CODE in .env before seeding.');
  }

  await connectDB();
  await clearCollections();

  const passwordHash = await bcrypt.hash(demoPassword, 12);
  const [admin, customerOne, customerTwo, providerOne, providerTwo, providerThree] =
    await User.create([
      {
        name: 'Sahulat Demo Admin',
        email: 'admin@sahulat.test',
        passwordHash,
        role: 'admin',
        area: 'DHA'
      },
      {
        name: 'Amina Demo Customer',
        email: 'customer1@sahulat.test',
        passwordHash,
        role: 'customer',
        phone: '03000000001',
        area: 'DHA',
        walletBalance: 20000
      },
      {
        name: 'Bilal Demo Customer',
        email: 'customer2@sahulat.test',
        passwordHash,
        role: 'customer',
        phone: '03000000002',
        area: 'Gulshan-e-Iqbal',
        walletBalance: 20000
      },
      {
        name: 'Hamza Demo Provider',
        email: 'provider1@sahulat.test',
        passwordHash,
        role: 'provider',
        phone: '03000000003',
        area: 'DHA'
      },
      {
        name: 'Sara Demo Provider',
        email: 'provider2@sahulat.test',
        passwordHash,
        role: 'provider',
        phone: '03000000004',
        area: 'Gulshan-e-Iqbal'
      },
      {
        name: 'Usman Demo Provider',
        email: 'provider3@sahulat.test',
        passwordHash,
        role: 'provider',
        phone: '03000000005',
        area: 'Clifton'
      }
    ]);

  await InviteCode.create({
    codeHash: await bcrypt.hash(env.adminInviteCode, 12),
    used: false
  });

  const services = await Service.create(serviceData);
  const serviceByName = new Map(services.map((service) => [service.name, service]));

  await ProviderProfile.create([
    {
      user: providerOne._id,
      category: 'Home Services',
      bio: 'Demo provider for home repair services.',
      status: 'verified',
      verifiedBy: admin._id,
      verifiedAt: new Date()
    },
    {
      user: providerTwo._id,
      category: 'Health',
      bio: 'Demo provider for general health services.',
      status: 'verified',
      verifiedBy: admin._id,
      verifiedAt: new Date()
    },
    {
      user: providerThree._id,
      category: 'Home Services',
      bio: 'Demo provider awaiting document review.',
      status: 'pending',
      documents: [
        {
          url: 'https://example.com/demo-provider-document.pdf',
          publicId: 'seed-demo-provider-document',
          type: 'application/pdf'
        }
      ]
    }
  ]);

  const now = new Date();
  const bookingDefinitions = [
    {
      customer: customerOne,
      provider: null,
      service: serviceByName.get('Plumber'),
      area: 'DHA',
      status: 'Requested',
      scheduledOffsetDays: 1,
      steps: [
        { from: null, to: 'Requested', actor: customerOne, role: 'customer' }
      ]
    },
    {
      customer: customerTwo,
      provider: providerOne,
      service: serviceByName.get('Electrician'),
      area: 'Gulshan-e-Iqbal',
      status: 'Accepted',
      scheduledOffsetDays: 2,
      steps: [
        { from: null, to: 'Requested', actor: customerTwo, role: 'customer' },
        { from: 'Requested', to: 'Accepted', actor: providerOne, role: 'provider' }
      ]
    },
    {
      customer: customerOne,
      provider: providerTwo,
      service: serviceByName.get('Doctor Consultation'),
      area: 'DHA',
      status: 'In Progress',
      scheduledOffsetDays: 0,
      steps: [
        { from: null, to: 'Requested', actor: customerOne, role: 'customer' },
        { from: 'Requested', to: 'Accepted', actor: providerTwo, role: 'provider' },
        { from: 'Accepted', to: 'On the way', actor: providerTwo, role: 'provider' },
        { from: 'On the way', to: 'In Progress', actor: providerTwo, role: 'provider' }
      ]
    },
    {
      customer: customerTwo,
      provider: providerOne,
      service: serviceByName.get('Deep Cleaning'),
      area: 'Gulshan-e-Iqbal',
      status: 'Completed',
      scheduledOffsetDays: -2,
      steps: [
        { from: null, to: 'Requested', actor: customerTwo, role: 'customer' },
        { from: 'Requested', to: 'Accepted', actor: providerOne, role: 'provider' },
        { from: 'Accepted', to: 'On the way', actor: providerOne, role: 'provider' },
        { from: 'On the way', to: 'In Progress', actor: providerOne, role: 'provider' },
        { from: 'In Progress', to: 'Completed', actor: providerOne, role: 'provider' }
      ]
    }
  ];

  const historyRows = [];
  for (let index = 0; index < bookingDefinitions.length; index += 1) {
    const definition = bookingDefinitions[index];
    const booking = await Booking.create({
      trackingNo: `SH-${currentYear}-${String(index + 1).padStart(4, '0')}`,
      customer: definition.customer._id,
      provider: definition.provider?._id || null,
      service: definition.service._id,
      category: definition.service.category,
      area: definition.area,
      address: `${definition.area}, Karachi`,
      scheduledAt: new Date(
        now.getTime() + definition.scheduledOffsetDays * 24 * 60 * 60 * 1000
      ),
      price: definition.service.basePrice,
      status: definition.status
    });

    definition.steps.forEach((step, stepIndex) => {
      historyRows.push({
        booking: booking._id,
        from: step.from,
        to: step.to,
        changedBy: step.actor._id,
        changedByRole: step.role,
        at: new Date(now.getTime() - (stepIndex + 1) * 60 * 1000)
      });
    });
  }

  await BookingStatusHistory.insertMany(historyRows);
  await Counter.findOneAndUpdate(
    { _id: 'booking' },
    { $set: { seq: bookingDefinitions.length } },
    { upsert: true, new: true, runValidators: true }
  );

  console.log('Sahulat demo data created.');
  console.log(`Demo password for all accounts: ${demoPassword}`);
  console.log(`Admin: admin@sahulat.test`);
  console.log(`Customers: customer1@sahulat.test, customer2@sahulat.test`);
  console.log(
    'Providers: provider1@sahulat.test, provider2@sahulat.test, provider3@sahulat.test'
  );
  console.log(`Admin registration invite code: ${env.adminInviteCode}`);
}

seed()
  .catch((error) => {
    console.error(`Seed failed: ${error.message}`);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
