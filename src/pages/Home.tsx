import { Link } from 'react-router-dom'
import { useApp } from '../store/AppContext'
import { galleryImages, heroImage } from '../data/seed'
import ServiceCard from '../components/ServiceCard'
import BarberCard from '../components/BarberCard'

const popularIds = ['s1', 's2', 's5', 's7']

export default function Home() {
  const { state } = useApp()
  const popular = state.services.filter((s) => popularIds.includes(s.id))

  return (
    <>
      <section className="relative h-[70vh] min-h-[420px] bg-stone-900">
        <img
          src={heroImage}
          alt="Barber chair in our shop"
          fetchPriority="high"
          className="absolute inset-0 h-full w-full object-cover opacity-50"
        />
        <div className="container-page relative flex h-full flex-col justify-center">
          <h1 className="font-display text-5xl uppercase leading-none tracking-wide text-white md:text-7xl">
            Northside
            <br />
            Barbers
          </h1>
          <p className="mt-4 max-w-md text-lg text-stone-200">
            Haircuts, fades and beard trims in Prague 2.
          </p>
          <div className="mt-8 flex gap-3">
            <Link to="/book" className="btn-primary">
              Book now
            </Link>
            <Link to="/services" className="btn-outline-light">
              Price list
            </Link>
          </div>
        </div>
      </section>

      <section className="container-page py-14">
        <div className="mb-4 flex items-end justify-between">
          <h2 className="section-title">Popular services</h2>
          <Link to="/services" className="text-sm font-medium text-amber-700 hover:underline">
            All services
          </Link>
        </div>
        <div className="grid gap-x-10 md:grid-cols-2">
          {popular.map((s) => (
            <ServiceCard key={s.id} service={s} />
          ))}
        </div>
      </section>

      <section className="bg-white py-14">
        <div className="container-page">
          <h2 className="section-title mb-6">Our barbers</h2>
          <div className="grid grid-cols-2 gap-6 md:grid-cols-4">
            {state.barbers.map((b) => (
              <BarberCard key={b.id} barber={b} />
            ))}
          </div>
        </div>
      </section>

      <section className="container-page pt-14">
        <h2 className="section-title mb-6">Gallery</h2>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
          {galleryImages.map((img) => (
            <img
              key={img.src}
              src={img.src}
              alt={img.alt}
              loading="lazy"
              width={600}
              height={450}
              className="aspect-[4/3] w-full rounded bg-stone-200 object-cover"
            />
          ))}
        </div>
      </section>

    </>
  )
}
