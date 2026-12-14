import type { AppState, Barber, Booking, Service } from '../types'
import { addDays, toDateString } from '../utils/format'
import { getDayOfWeek } from '../utils/slots'

// photos are from unsplash.com (free to use under the Unsplash license)
export function unsplash(id: string, width = 800, extra = '') {
  return `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${width}&q=70${extra}`
}

export const heroImage = unsplash('1585747860715-2ba37e788b70', 1600)

export const galleryImages = [
  { src: unsplash('1647140655214-e4a2d914971f', 600), alt: 'Barber cutting hair with scissors' },
  { src: unsplash('1605497788044-5a32c7078486', 600), alt: 'Barber blow-drying a client' },
  { src: unsplash('1517832606299-7ae9b720a186', 600), alt: 'Beard trim with scissors' },
  { src: unsplash('1621605815971-fbc98d665033', 600), alt: 'Clippers, scissors and comb' },
  { src: unsplash('1503951914875-452162b0f3f1', 600), alt: 'Client in a barber chair' },
  { src: unsplash('1657105052497-f996284ffff8', 600), alt: 'Haircut with thinning shears' },
]

export const seedServices: Service[] = [
  { id: 's1', name: 'Classic Haircut', category: 'hair', price: 450, duration: 45, description: 'Scissor and clipper cut, wash and styling.' },
  { id: 's2', name: 'Skin Fade', category: 'hair', price: 500, duration: 45, description: 'Fade from the skin, scissors on top.' },
  { id: 's3', name: 'Buzz Cut', category: 'hair', price: 300, duration: 30, description: 'One length all over with clippers.' },
  { id: 's4', name: 'Kids Haircut', category: 'hair', price: 300, duration: 30, description: 'For kids under 12.' },
  { id: 's5', name: 'Beard Trim', category: 'beard', price: 300, duration: 30, description: 'Shape, trim, hot towel and beard oil.' },
  { id: 's6', name: 'Hot Towel Shave', category: 'beard', price: 400, duration: 30, description: 'Traditional straight razor shave.' },
  { id: 's7', name: 'Haircut + Beard', category: 'combo', price: 700, duration: 60, description: 'Any haircut together with a beard trim.' },
  { id: 's8', name: 'Father & Son', category: 'combo', price: 700, duration: 60, description: 'Two haircuts, one appointment.' },
  { id: 's9', name: 'Grey Blending', category: 'other', price: 550, duration: 45, description: 'Natural looking colour for grey hair.' },
  { id: 's10', name: 'Head Shave', category: 'other', price: 350, duration: 30, description: 'Clean head shave with a razor.' },
]

export const seedBarbers: Barber[] = [
  {
    id: 'b1',
    name: 'Petr Dvořák',
    role: 'Owner, senior barber',
    experience: 18,
    bio: 'Opened Northside in 2015. Loves classic cuts and straight razor shaves.',
    photo: unsplash('1553521041-d168abd31de3', 600, '&h=750&crop=faces'),
    workDays: [1, 2, 3, 4, 5],
    specialties: ['Classic cuts', 'Hot towel shave', 'Grey blending'],
  },
  {
    id: 'b2',
    name: 'Martin Král',
    role: 'Barber',
    experience: 7,
    bio: 'Fades and modern styles. Ask him about the right product for your hair.',
    photo: unsplash('1598524374912-6b0b0bab43dd', 600, '&h=750&crop=faces'),
    workDays: [2, 3, 4, 5, 6],
    specialties: ['Skin fade', 'Textured crops'],
  },
  {
    id: 'b3',
    name: 'Jakub Svoboda',
    role: 'Barber',
    experience: 5,
    bio: 'Beards are his thing. Precise lines and razor work.',
    photo: unsplash('1599351431202-1e0f0137899a', 600, '&h=750&crop=faces'),
    workDays: [1, 3, 5, 6],
    specialties: ['Beard trim', 'Razor work', 'Buzz cuts'],
  },
  {
    id: 'b4',
    name: 'Lukáš Beneš',
    role: 'Junior barber',
    experience: 2,
    bio: 'Newest member of the team. Great with kids and quick buzz cuts.',
    photo: unsplash('1605497787865-e6d4762b386f', 600, '&h=750&crop=faces'),
    workDays: [1, 2, 4, 5, 6],
    specialties: ['Kids haircuts', 'Fades'],
  },
]

// a few bookings from "other customers", so the admin page and the time slots are not empty
const demoBookings = [
  { day: -4, time: '10:00', barberId: 'b1', serviceId: 's1', name: 'Ondřej Malý', phone: '+420 603 281 954', status: 'done' },
  { day: -3, time: '14:00', barberId: 'b2', serviceId: 's2', name: 'Filip Černý', phone: '+420 737 410 266', status: 'done' },
  { day: -3, time: '16:30', barberId: 'b3', serviceId: 's5', name: 'Adam Procházka', phone: '+420 774 902 318', status: 'cancelled' },
  { day: -2, time: '11:00', barberId: 'b4', serviceId: 's4', name: 'Eva Kučerová', phone: '+420 608 115 472', status: 'done' },
  { day: -1, time: '09:30', barberId: 'b1', serviceId: 's6', name: 'Roman Marek', phone: '+420 721 664 039', status: 'done' },
  { day: -1, time: '15:00', barberId: 'b2', serviceId: 's7', name: 'Patrik Šimek', phone: '+420 777 352 810', status: 'done' },
  { day: 0, time: '15:00', barberId: 'b1', serviceId: 's7', name: 'David Veselý', phone: '+420 731 287 645', status: 'booked' },
  { day: 0, time: '17:00', barberId: 'b2', serviceId: 's2', name: 'Tomáš Horák', phone: '+420 605 938 127', status: 'booked' },
  { day: 0, time: '12:00', barberId: 'b4', serviceId: 's3', name: 'Michal Bartoš', phone: '+420 702 541 883', status: 'booked' },
  { day: 1, time: '10:00', barberId: 'b3', serviceId: 's6', name: 'Marek Pokorný', phone: '+420 739 016 254', status: 'booked' },
  { day: 1, time: '13:00', barberId: 'b1', serviceId: 's9', name: 'Jan Novotný', phone: '+420 776 423 905', status: 'booked' },
  { day: 1, time: '16:00', barberId: 'b2', serviceId: 's1', name: 'Lukáš Doležal', phone: '+420 604 772 361', status: 'booked' },
  { day: 2, time: '12:00', barberId: 'b4', serviceId: 's3', name: 'Vojtěch Růžička', phone: '+420 728 309 516', status: 'booked' },
  { day: 2, time: '10:30', barberId: 'b3', serviceId: 's5', name: 'Karel Zeman', phone: '+420 607 845 192', status: 'booked' },
  { day: 3, time: '09:30', barberId: 'b2', serviceId: 's7', name: 'Daniel Fiala', phone: '+420 733 590 428', status: 'booked' },
  { day: 4, time: '14:30', barberId: 'b1', serviceId: 's2', name: 'Jiří Kolář', phone: '+420 775 168 734', status: 'booked' },
] as const

export function createDemoBookings(today = new Date()): Booking[] {
  const result: Booking[] = []

  demoBookings.forEach((b, i) => {
    const date = toDateString(addDays(today, b.day))
    const barber = seedBarbers.find((x) => x.id === b.barberId)
    // skip days when the barber does not work
    if (!barber || !barber.workDays.includes(getDayOfWeek(date))) return

    result.push({
      id: `demo-${i + 1}`,
      serviceId: b.serviceId,
      barberId: b.barberId,
      date,
      time: b.time,
      customerName: b.name,
      phone: b.phone,
      email: 'customer@example.com',
      note: '',
      status: b.status,
      createdAt: new Date(today.getTime() - 5 * 86400000).toISOString(),
    })
  })

  return result
}

export function createInitialState(): AppState {
  return {
    services: seedServices,
    barbers: seedBarbers,
    bookings: createDemoBookings(),
    myBookingIds: [],
  }
}
