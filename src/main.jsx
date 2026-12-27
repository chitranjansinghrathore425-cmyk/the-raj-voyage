import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route, Link, useParams, useLocation } from 'react-router-dom';
import { destinations, journeys, experiences } from './data';
import './index.css';

const wa = (text) => `https://wa.me/918769157294?text=${encodeURIComponent(text)}`;
const Enquire = ({ about }) => (
  <a className="btn" target="_blank" rel="noopener noreferrer" href={wa(`Hello THE RAJ VOYAGE, I would like to enquire about ${about}.`)}>Enquire on WhatsApp</a>
);
const photo = (slug) => ({ backgroundImage: `url(/images/${slug}.jpg)` });
const Page = ({ title, children }) => (
  <section className="wrap py-16"><h1 className="mb-10 text-5xl">{title}</h1>{children}</section>
);

const Cards = () => (
  <div className="grid grid-cols-2 gap-6 md:grid-cols-3">
    {destinations.map((p) => (
      <Link key={p.slug} to={`/destinations/${p.slug}`} className="group">
        <div className="arch transition-opacity group-hover:opacity-80" style={photo(p.slug)} />
        <h3 className="mt-3 text-2xl">{p.name}</h3>
      </Link>
    ))}
  </div>
);

const Home = () => (<>
  <section className="flex min-h-[85vh] items-end bg-cover bg-center" style={{ backgroundImage: 'linear-gradient(#0b0b0b55, #0b0b0b), url(/images/hero.jpg)' }}>
    <div className="wrap w-full pb-16">
      <h1 className="max-w-3xl text-5xl md:text-7xl">Discover Rajasthan. Beyond the Ordinary.</h1>
      <p className="my-6 max-w-xl">Private journeys through royal heritage, planned around you from Jaipur.</p>
      <div className="flex flex-wrap gap-4">
        <Link className="btn bg-ivory text-ink" to="/journeys">EXPLORE OUR JOURNEYS</Link>
        <Link className="btn" to="/plan">DESIGN YOUR JOURNEY</Link>
      </div>
    </div>
  </section>
  <section className="wrap py-20"><h2 className="mb-10 text-4xl">Destinations</h2><Cards /></section>
</>);

const Destination = () => {
  const { slug } = useParams();
  const p = destinations.find((x) => x.slug === slug);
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
        <ul>{p.sights.map((s) => <li key={s} className="border-b border-gold py-2">{s}</li>)}</ul>
        {tours.length > 0 && <ul>{tours.map((t) => <li key={t.title}><Link className="underline" to="/journeys">{t.title}</Link></li>)}</ul>}
        <Enquire about={p.name} />
      </div>
    </article>
  );
};

const List = ({ title, note, items }) => (
  <Page title={title}>
    <p className="mb-6">{note}</p>
    {items.map((t) => (
      <div key={t.name} className="space-y-3 border-t border-gold py-8">
        <h2 className="text-3xl">{t.name}</h2>
        {t.detail && <p>{t.detail}</p>}
        <Enquire about={t.name} />
      </div>
    ))}
  </Page>
);

const Field = ({ label, as: Tag = 'input', ...props }) => (
  <label className="block">{label}<Tag className="field" {...props} /></label>
);

function Plan() {
  const [link, setLink] = useState('');
  const [arrival, setArrival] = useState('');
  const submit = (e) => {
    e.preventDefault();
    const lines = [...new FormData(e.currentTarget)].filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`);
    setLink(wa(`Hello THE RAJ VOYAGE,\n\nI would like a private Rajasthan journey.\n\n${lines.join('\n')}`));
  };
  return (
    <Page title="Plan your journey">
      <form className="max-w-xl space-y-5" onSubmit={submit} onChange={() => setLink('')}>
        <Field label="Full name" name="Name" required autoComplete="name" />
        <Field label="Email" name="Email" type="email" required autoComplete="email" />
        <Field label="Mobile / WhatsApp number" name="Phone" type="tel" required autoComplete="tel" />
        <Field label="Nationality (optional)" name="Nationality" />
        <Field label="Destinations" name="Destinations" required />
        <Field label="Arrival date" name="Arrival" type="date" required onChange={(e) => setArrival(e.target.value)} />
        <Field label="Departure date" name="Departure" type="date" required min={arrival} />
        <Field label="Adults" name="Adults" type="number" min="1" defaultValue="2" required />
        <Field label="Children" name="Children" type="number" min="0" defaultValue="0" />
        <Field label="Hotel preference" name="Hotel" />
        <Field label="Transport preference" name="Transport" />
        <Field label="Approximate budget (INR)" name="Budget" />
        <Field label="Special requests" name="Requests" as="textarea" rows="4" maxLength="600" />
        <p className="text-sm">Your details go into a WhatsApp message that you send yourself. This is an enquiry, not a confirmed booking.</p>
        <button className="btn" type="submit">Prepare my enquiry</button>
        {link && <a className="btn ml-3 bg-ivory text-ink" href={link} target="_blank" rel="noopener noreferrer">Open WhatsApp</a>}
      </form>
    </Page>
  );
}

const NotFound = () => <Page title="Page not found"><Link className="underline" to="/">Return home</Link></Page>;
const nav = [['Destinations', '/destinations'], ['Journeys', '/journeys'], ['Experiences', '/experiences'], ['Plan', '/plan'], ['About', '/about'], ['Contact', '/contact']];

function App() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return (<>
    <header className="border-b border-sand">
      <nav className="wrap flex flex-wrap items-center justify-between gap-3 py-5">
        <Link to="/" className="font-display text-2xl">The Raj Voyage</Link>
        <div className="flex flex-wrap gap-5 text-sm">{nav.map(([n, to]) => <Link key={to} to={to}>{n}</Link>)}</div>
      </nav>
    </header>
    <main><Routes>
      <Route path="/" element={<Home />} />
      <Route path="/destinations" element={<Page title="Destinations"><Cards /></Page>} />
      <Route path="/destinations/:slug" element={<Destination />} />
      <Route path="/journeys" element={<List title="Tour collections" note="Sample outlines. Routes, durations and prices are confirmed by quotation." items={journeys.map((t) => ({ name: t.title, detail: `${t.days} days (sample), ${t.places}. Price on request.` }))} />} />
      <Route path="/experiences" element={<List title="Experiences" note="Tell us what interests you. Availability is confirmed on enquiry." items={experiences.map((name) => ({ name }))} />} />
      <Route path="/plan" element={<Plan />} />
      <Route path="/about" element={<Page title="About us"><p className="max-w-xl">The Raj Voyage is a travel house in Jaipur, planning private journeys through Rajasthan.</p></Page>} />
      <Route path="/contact" element={<Page title="Contact"><p>Jaipur, Rajasthan, India</p><p className="my-4"><a className="underline" href="tel:+918769157294">+91 87691 57294</a></p><Enquire about="a private journey" /></Page>} />
      <Route path="*" element={<NotFound />} />
    </Routes></main>
    <footer className="border-t border-sand py-12"><div className="wrap">
      <p className="font-display text-3xl">Private Journeys. Royal Heritage.</p>
      <p className="mt-2 text-sm">The Raj Voyage, Jaipur, Rajasthan, India</p>
    </div></footer>
  </>);
}

createRoot(document.getElementById('root')).render(<BrowserRouter><App /></BrowserRouter>);