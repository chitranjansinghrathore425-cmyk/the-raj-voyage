import React, { useState } from 'react';

const Field = ({ label, as: Tag = 'input', ...props }) => (
  <label className="block">{label}<Tag className="field" {...props} /></label>
);

export default function Plan() {
  const [arrival, setArrival] = useState('');
  const [state, setState] = useState({ busy: false, error: '', link: '', reference: '' });

  const submit = async (event) => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget));
    setState({ busy: true, error: '', link: '', reference: '' });
    try {
      const res = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      const out = await res.json();
      if (!res.ok) throw new Error(out.error);
      const message = `Hello THE RAJ VOYAGE,\n\nMy enquiry reference is ${out.reference}.\nName: ${data.name}\nDestinations: ${data.destinations}\nDates: ${data.arrival} to ${data.departure}\nTravellers: ${data.adults} adults, ${data.children || 0} children\nBudget: ${data.budget || 'Not specified'}`;
      setState({ busy: false, error: '', reference: out.reference, link: `https://wa.me/918769157294?text=${encodeURIComponent(message)}` });
    } catch (err) {
      setState({ busy: false, link: '', reference: '', error: err.message || 'Something went wrong. Please use WhatsApp.' });
    }
  };

  if (state.reference) return (
    <section className="wrap space-y-6 py-16">
      <h1 className="text-5xl">Enquiry received</h1>
      <p>Your reference is <strong>{state.reference}</strong>. Please save it. This is not a confirmed booking.</p>
      <a className="btn" href={state.link} target="_blank" rel="noopener noreferrer">Continue on WhatsApp</a>
    </section>
  );

  return (
    <section className="wrap py-16">
      <h1 className="mb-10 text-5xl">Plan your journey</h1>
      <form className="max-w-xl space-y-5" onSubmit={submit}>
        <Field label="Full name" name="name" required maxLength="100" autoComplete="name" />
        <Field label="Email" name="email" type="email" required autoComplete="email" />
        <Field label="Mobile / WhatsApp number" name="phone" type="tel" required maxLength="20" autoComplete="tel" />
        <Field label="Nationality (optional)" name="nationality" />
        <Field label="Destinations" name="destinations" required maxLength="200" />
        <Field label="Arrival date" name="arrival" type="date" required onChange={(e) => setArrival(e.target.value)} />
        <Field label="Departure date" name="departure" type="date" required min={arrival} />
        <Field label="Adults" name="adults" type="number" min="1" max="50" defaultValue="2" required />
        <Field label="Children" name="children" type="number" min="0" max="50" defaultValue="0" />
        <Field label="Hotel preference" name="hotel" />
        <Field label="Transport preference" name="transport" />
        <Field label="Approximate budget (INR)" name="budget" />
        <Field label="Special requests" name="requests" as="textarea" rows="4" maxLength="600" />
        <input name="website" className="hidden" tabIndex="-1" autoComplete="off" aria-hidden="true" />
        <label className="flex gap-3 text-sm">
          <input type="checkbox" required />
          I agree that The Raj Voyage may store these details and contact me about this enquiry. I can ask for them to be deleted.
        </label>
        {state.error && <p role="alert">{state.error}</p>}
        <button className="btn" type="submit" disabled={state.busy}>{state.busy ? 'Sending…' : 'Send enquiry'}</button>
      </form>
    </section>
  );
}