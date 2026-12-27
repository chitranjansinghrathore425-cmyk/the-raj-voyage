import React, { useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route, Link, useParams, useLocation } from 'react-router-dom';
import { destinations, journeys } from './data';
import './index.css';

const phone = import.meta.env.VITE_WHATSAPP_NUMBER;
const Enquire = ({ about, children = 'Enquire on WhatsApp' }) => phone ? (
  <a className="btn" href={`https://wa.me/${phone}?text=${encodeURIComponent(`Hello, I would like to enquire about ${about}.`)}`}>{children}</a>
) : null;
const photo = (slug) => ({ backgroundImage: `url(/images/${slug}.jpg)` });

const Cards = () => (
  <div className="grid grid-cols-2 gap-6 md:grid-cols-3">
    {destinations.map((p) => (
      <Link key={p.slug} to={`/destinations/${p.slug}`} className="group">
        <div className="arch transition-opacity group-hover:opacity-85" style={photo(p.slug)} />
        <h3 className="mt-3 text-2xl">{p.name}</h3>
      </Link>
    ))}
  </div>
);

const Home = () => (<>
  <section className="flex min-h-[85vh] items-end bg-ink bg-cover bg-center text-ivory" style={{ backgroundImage: 'linear-gradient(#1c1a1855, #1c1a18dd), url(/images/hero.jpg)' }}>
    <div className="wrap w-full pb-16">
      <h1 className="max-w-3xl text-5xl md:text-7xl">Discover Rajasthan. Beyond the Ordinary.</h1>
      <p className="my-6 max-w-xl">Experience the timeless beauty of Rajasthan through thoughtfully curated private journeys, royal heritage and extraordinary encounters.</p>
      <div className="flex flex-wrap gap-4">
        <Link className="btn bg-gold text-ink" to="/journeys">EXPLORE OUR JOURNEYS</Link>
        <Enquire about="designing a private journey">DESIGN YOUR JOURNEY</Enquire>
      </div>
    </div>
  </section>
  <section className="wrap py-24"><h2 className="max-w-2xl text-4xl">An independent travel house in Jaipur, devoted to private journeys through Rajasthan.</h2></section>
  <section className="wrap pb-24"><h2 className="mb-10 text-4xl">Destinations</h2><Cards /></section>
</>);

const Destinations = () => <section className="wrap py-16"><h1 className="mb-10 text-5xl">Destinations</h1><Cards /></section>;

const Destination = () => {
  const p = destinations.find((x) => x.slug === useParams().slug);
  if (!p) return <NotFound />;
  const tours = journeys.filter((t) => t.places.includes(p.name));
  return (
    <article className="wrap grid gap-12 py-16 md:grid-cols-2">
      <div className="arch" style={photo(p.slug)} />
      <div className="space-y-6">
        <h1 className="text-6xl">{p.name}</h1>
        <p>{p.intro}</p>
        <p>Recommended stay: {p.days}</p>
        <h2 className="text-3xl">Places to see</h2>
        <ul>{p.sights.map((s) => <li key={s} className="border-b border-gold/40 py-2">{s}</li>)}</ul>
        <h2 className="text-3xl">Culture</h2><p>{p.culture}</p>
        <h2 className="text-3xl">Journeys</h2>
        <ul>{tours.map((t) => <li key={t.title}><Link className="underline" to="/journeys">{t.title}</Link></li>)}</ul>
        {!tours.length && <p>Available as part of a private itinerary.</p>}
        <Enquire about={p.name} />
      </div>
    </article>
  );
};

const Journeys = () => (
  <section className="wrap py-16">
    <h1 className="text-5xl">Tour collections</h1>
    <p className="my-4">Sample outlines. Durations, routes and prices are confirmed by quotation.</p>
    {journeys.map((t) => (
      <div key={t.title} className="space-y-2 border-t border-gold py-8">
        <h2 className="text-3xl">{t.title}</h2>
        <p>{t.days} days (sample), {t.places}. Price on request.</p>
        <Enquire about={t.title} />
      </div>
    ))}
  </section>
);

const NotFound = () => <p className="wrap py-32">Page not found. <Link className="underline" to="/">Return home</Link></p>;

function App() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return (<>
    <header className="bg-ink text-ivory">
      <nav className="wrap flex flex-wrap items-center justify-between gap-3 py-5">
        <Link to="/" className="font-display text-2xl">The Raj Voyage</Link>
        <div className="flex gap-6 text-sm"><Link to="/destinations">Destinations</Link><Link to="/journeys">Journeys</Link></div>
      </nav>
    </header>
    <main><Routes>
      <Route path="/" element={<Home />} />
      <Route path="/destinations" element={<Destinations />} />
      <Route path="/destinations/:slug" element={<Destination />} />
      <Route path="/journeys" element={<Journeys />} />
      <Route path="*" element={<NotFound />} />
    </Routes></main>
    <footer className="bg-ink py-12 text-ivory"><div className="wrap">
      <p className="font-display text-3xl">Private Journeys. Royal Heritage.</p>
      <p className="mt-2 text-sm">The Raj Voyage, Jaipur, Rajasthan, India</p>
    </div></footer>
  </>);
}

createRoot(document.getElementById('root')).render(<BrowserRouter><App /></BrowserRouter>);
