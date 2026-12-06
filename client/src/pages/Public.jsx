import { useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../context.jsx';
import { useFetch, Loader, Empty, Pager, inr } from '../components.jsx';

const CATS = ['Beach', 'Mountain', 'City', 'Heritage', 'Wildlife', 'Adventure'];

export const DestCard = ({ d }) => (
  <Link to={'/destinations/' + d._id} className="destination-card">
    <div className="destination-card-image">
      {d.images?.[0] ? (
        <img src={d.images[0]} alt={d.name} loading="lazy" />
      ) : (
        <div className="image-fallback" aria-label="Destination image unavailable">
          <span>{d.category || 'Destination'}</span>
        </div>
      )}
      <span className="image-arrow" aria-hidden="true">↗</span>
    </div>
    <div className="destination-card-copy">
      <div className="card-meta">
        <span>{d.category || 'Destination'}</span>
        {d.country && <span>{d.country}</span>}
      </div>
      <h3>{d.name}</h3>
      {d.bestSeason && <p>Best from {d.bestSeason}</p>}
    </div>
  </Link>
);

const PkgCard = ({ p }) => (
  <Link to={'/packages/' + p._id} className="package-card">
    <div className="package-card-image">
      {p.images?.[0] ? (
        <img src={p.images[0]} alt={p.title} loading="lazy" />
      ) : (
        <div className="image-fallback"><span>Travel experience</span></div>
      )}
    </div>
    <div className="package-card-copy">
      <span className="card-meta">{p.destinationId?.name || 'Wayfare experience'}</span>
      <h3>{p.title}</h3>
      <div className="package-card-bottom">
        <span>{p.durationDays} days</span>
        <strong>{inr(p.price)} <small>/ person</small></strong>
      </div>
    </div>
  </Link>
);

export function Home() {
  const nav = useNavigate();
  const [q, setQ] = useState('');
  const [d] = useFetch('/destinations?limit=6');

  const handleSearch = (e) => {
    e.preventDefault();
    nav('/destinations?q=' + encodeURIComponent(q.trim()));
  };

  return (
    <div className="home-page">
      <section className="home-hero">
        <div className="home-hero-copy">
          <span className="eyebrow"><i /> Travel, at your own pace</span>
          <h1>Go where the<br /><em>day takes you.</em></h1>
          <p className="home-hero-description">
            Find places worth taking the long way for. Discover destinations,
            shape your own itinerary and book experiences with local hosts.
          </p>

          <form className="destination-search" onSubmit={handleSearch}>
            <label htmlFor="home-destination">Where would you like to go?</label>
            <div className="destination-search-row">
              <input
                id="home-destination"
                type="search"
                placeholder="Try Goa, Jaipur or the Himalayas"
                value={q}
                onChange={(e) => setQ(e.target.value)}
              />
              <button type="submit">Find a place <span aria-hidden="true">↗</span></button>
            </div>
          </form>

          <div className="home-hero-footnote">
            <span>01</span>
            <span>For the curious, not the hurried.</span>
          </div>
        </div>

        <div className="home-hero-image-wrap">
          <img
            className="home-hero-image"
            src="https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1500&q=85"
            alt="Layered mountain peaks in soft evening light"
            fetchPriority="high"
          />
          <div className="hero-photo-caption">
            <span>THE OUTDOORS, OPEN-ENDED</span>
            <span>HIMALAYAN RANGE</span>
          </div>
          <div className="hero-photo-index">A WAYFARE FIELD NOTE <b>№ 01</b></div>
        </div>
      </section>

      <section className="home-intro section-shell">
        <div className="home-intro-heading">
          <span className="eyebrow">A LITTLE MORE INTENTIONAL</span>
          <h2>Good trips begin<br />with a sense of <em>possibility.</em></h2>
        </div>
        <div className="home-intro-copy">
          <p>
            Not every journey needs a checklist. Sometimes it starts with a
            coastline you have never seen, a neighbourhood you want to wander,
            or a few extra days with nowhere particular to be.
          </p>
          <Link className="text-link" to="/destinations">Browse the collection <span>↗</span></Link>
        </div>
      </section>

      <section className="home-destinations section-shell">
        <div className="section-heading-row">
          <div>
            <span className="eyebrow">A PLACE TO START</span>
            <h2>Somewhere in mind?</h2>
          </div>
          <Link className="text-link desktop-link" to="/destinations">All destinations <span>↗</span></Link>
        </div>

        {!d ? (
          <Loader />
        ) : d.items?.length ? (
          <div className="destination-grid">
            {d.items.map((x) => <DestCard key={x._id} d={x} />)}
          </div>
        ) : (
          <Empty text="Our destination collection is being updated. Please check back soon." />
        )}

        <Link className="text-link mobile-link" to="/destinations">See all destinations <span>↗</span></Link>
      </section>

      <section className="home-categories-band">
        <div className="section-shell category-layout">
          <div className="category-intro">
            <span className="eyebrow">FOLLOW A FEELING</span>
            <h2>What are you<br /><em>in the mood for?</em></h2>
            <p>Choose a starting point. The rest can unfold from there.</p>
          </div>
          <div className="category-list">
            {CATS.map((c, index) => (
              <Link key={c} to={'/destinations?category=' + encodeURIComponent(c)}>
                <span className="category-number">0{index + 1}</span>
                <span>{c}</span>
                <span className="category-arrow">↗</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="home-how section-shell">
        <div className="home-how-title">
          <span className="eyebrow">A SIMPLE WAY TO GET THERE</span>
          <h2>From first thought<br />to <em>out-the-door.</em></h2>
        </div>
        <div className="home-how-list">
          <article>
            <span>01 / DISCOVER</span>
            <h3>Find somewhere</h3>
            <p>Look through destinations and follow the places that catch your eye.</p>
          </article>
          <article>
            <span>02 / PLAN</span>
            <h3>Make it yours</h3>
            <p>Put together a day-by-day itinerary that leaves room to explore.</p>
          </article>
          <article>
            <span>03 / BOOK</span>
            <h3>Take the first step</h3>
            <p>Browse available packages and arrange an experience with a local host.</p>
          </article>
        </div>
      </section>

      <section className="home-closing">
        <div className="section-shell closing-inner">
          <span className="eyebrow">WHENEVER YOU ARE READY</span>
          <h2>There is a world<br />outside your <em>usual.</em></h2>
          <Link to="/destinations" className="closing-link">Find your somewhere <span>↗</span></Link>
        </div>
      </section>
    </div>
  );
}

export function Destinations() {
  const [sp, setSp] = useSearchParams();
  const q = sp.get('q') || '';
  const category = sp.get('category') || '';
  const page = +sp.get('page') || 1;
  const [d, , err] = useFetch(`/destinations?q=${encodeURIComponent(q)}&category=${encodeURIComponent(category)}&page=${page}`);
  const upd = (o) => setSp({ q, category, page: 1, ...o });

  return (
    <div className="section-shell page-shell">
      <div className="page-heading">
        <span className="eyebrow">THE WAYFARE COLLECTION</span>
        <h1>Places to <em>go.</em></h1>
        <p>Explore coastlines, mountain towns, old cities and the places in between.</p>
      </div>

      <form className="filter-bar" onSubmit={(e) => { e.preventDefault(); upd({ q: e.target.q.value }); }}>
        <input name="q" defaultValue={q} placeholder="Search by destination" aria-label="Search destinations" />
        <select value={category} onChange={(e) => upd({ category: e.target.value })} aria-label="Filter by category">
          <option value="">All kinds of places</option>
          {CATS.map((c) => <option key={c}>{c}</option>)}
        </select>
        <button type="submit">Search <span>↗</span></button>
      </form>

      {err && <p className="form-error" role="alert">{err}</p>}
      {!d ? <Loader /> : d.items?.length ? (
        <div className="destination-grid listing-grid">
          {d.items.map((x) => <DestCard key={x._id} d={x} />)}
        </div>
      ) : (
        <Empty text="No destinations match those filters." to="/destinations" cta="Clear filters" />
      )}
      {d && <Pager page={page} pages={d.pages} set={(p) => setSp({ q, category, page: p })} />}
    </div>
  );
}

export function DestinationDetail() {
  const { id } = useParams();
  const { user, setUser, toast } = useAuth();
  const [d] = useFetch('/destinations/' + id);
  const [pk] = useFetch('/packages?destinationId=' + id);

  if (!d) return <div className="section-shell page-shell"><Loader /></div>;

  const saved = user?.savedDestinations?.some((s) => (s._id || s) === id);
  const save = async () => {
    try {
      setUser(await api('/auth/save/' + id, { method: 'POST' }));
      toast(saved ? 'Removed from saved' : 'Saved to your list');
    } catch (e) {
      toast(e.message, true);
    }
  };

  return (
    <div className="section-shell page-shell">
      <div className="detail-layout destination-detail-layout">
        <div className="detail-copy">
          <span className="eyebrow">{d.category || 'DESTINATION'}{d.country ? ` / ${d.country}` : ''}</span>
          <h1>{d.name}<em>.</em></h1>
          <p className="detail-description">{d.description}</p>
          {d.bestSeason && <p className="detail-season">A good time to visit <strong>{d.bestSeason}</strong></p>}
          <div className="detail-actions">
            {user && <button className="button button-secondary" onClick={save}>{saved ? 'Remove from saved' : 'Save this place'}</button>}
            {user?.role === 'traveller' && <Link className="button button-primary" to={'/trips?dest=' + encodeURIComponent(d.name)}>Plan a trip here <span>↗</span></Link>}
          </div>
        </div>
        <div className="detail-image">
          {d.images?.[0] ? <img src={d.images[0]} alt={d.name} /> : <div className="image-fallback"><span>{d.name}</span></div>}
          <span className="detail-image-caption">A PLACE IN THE COLLECTION</span>
        </div>
      </div>

      <section className="content-section">
        <div className="section-heading-row">
          <div><span className="eyebrow">MAKE A FEW DAYS OF IT</span><h2>Experiences nearby</h2></div>
        </div>
        {!pk ? <Loader /> : pk.length ? <div className="package-grid">{pk.map((p) => <PkgCard key={p._id} p={p} />)}</div> : <Empty text="There are no packages for this destination yet." />}
      </section>
    </div>
  );
}

export function Packages() {
  const [q, setQ] = useState('');
  const [max, setMax] = useState('');
  const [d] = useFetch(`/packages?q=${encodeURIComponent(q)}&maxPrice=${encodeURIComponent(max)}`);

  return (
    <div className="section-shell page-shell">
      <div className="page-heading">
        <span className="eyebrow">LOCAL HOSTS, THOUGHTFUL EXPERIENCES</span>
        <h1>Ways to <em>wander.</em></h1>
        <p>Browse trips and experiences, with the practical details close at hand.</p>
      </div>
      <div className="filter-bar package-filters">
        <input placeholder="Search experiences" aria-label="Search packages" value={q} onChange={(e) => setQ(e.target.value)} />
        <input type="number" min="0" placeholder="Maximum price per person (₹)" aria-label="Maximum price" value={max} onChange={(e) => setMax(e.target.value)} />
      </div>
      {!d ? <Loader /> : d.length ? <div className="package-grid">{d.map((p) => <PkgCard key={p._id} p={p} />)}</div> : <Empty text="No packages match those filters." />}
    </div>
  );
}

export function PackageDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [p] = useFetch('/packages/' + id);
  const [rv] = useFetch('/reviews/package/' + id);

  if (!p) return <div className="section-shell page-shell"><Loader /></div>;

  const avg = rv?.length ? (rv.reduce((s, r) => s + r.rating, 0) / rv.length).toFixed(1) : null;

  return (
    <div className="section-shell page-shell">
      <div className="detail-layout package-detail-layout">
        <div className="detail-copy">
          <span className="eyebrow">{p.destinationId?.name || 'WAYFARE EXPERIENCE'}</span>
          <h1>{p.title}<em>.</em></h1>
          <p className="detail-description">{p.description}</p>
          <div className="package-facts">
            <div><span>DURATION</span><strong>{p.durationDays} days</strong></div>
            <div><span>GROUP SIZE</span><strong>Up to {p.capacity}</strong></div>
            {avg && <div><span>GUEST RATING</span><strong>{avg} / 5</strong></div>}
          </div>
          <h3 className="subsection-title">Included in this experience</h3>
          <ul className="inclusion-list">{p.inclusions.map((i) => <li key={i}>{i}</li>)}</ul>
          <div className="booking-cta">
            <div><span>Price per person</span><strong>{inr(p.price)}</strong></div>
            {!user ? <Link className="button button-primary" to="/login" state={{ from: '/packages/' + id }}>Log in to book <span>↗</span></Link> : user.role === 'traveller' ? <Link className="button button-primary" to={'/checkout/' + id}>Check availability <span>↗</span></Link> : <p className="muted">Only traveller accounts can book this experience.</p>}
          </div>
        </div>
        <div className="detail-image package-detail-image">
          {p.images?.[0] ? <img src={p.images[0]} alt={p.title} /> : <div className="image-fallback"><span>{p.title}</span></div>}
          <span className="detail-image-caption">HOSTED BY {p.providerId?.name || 'A LOCAL PARTNER'}</span>
        </div>
      </div>

      <section className="content-section review-section">
        <div className="section-heading-row"><div><span className="eyebrow">NOTES FROM TRAVELLERS</span><h2>Guest reviews</h2></div></div>
        {!rv ? <Loader /> : rv.length ? <div className="review-grid">{rv.map((r) => <article className="review-card" key={r._id}><div className="review-rating">{r.rating} / 5</div><p>{r.comment}</p><span>{r.userId?.name || 'Traveller'}</span></article>)}</div> : <Empty text="No reviews yet. Travellers can leave a review after a completed trip." />}
      </section>
    </div>
  );
}
