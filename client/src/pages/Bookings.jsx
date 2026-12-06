
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';

import { api } from '../api.js';
import { useAuth } from '../context.jsx';

import {
  useFetch,
  useForm,
  Loader,
  Empty,
  Badge,
  inr,
  fmt
} from '../components.jsx';

// =====================================
// CHECKOUT PAGE
// =====================================

export function Checkout() {
  const { id } = useParams();
  const nav = useNavigate();
  const { toast } = useAuth();

  const [p, , packageError] = useFetch('/packages/' + id);

  const [f, b] = useForm({
    startDate: '',
    travellers: 1
  });

  const [busy, setBusy] = useState(false);

  // Calculate tomorrow in the user's local timezone.
  // The backend requires a future start date.
  const now = new Date();
  const tomorrow = new Date(
    now.getTime() - now.getTimezoneOffset() * 60000 + 86400000
  );
  const minDate = tomorrow.toISOString().slice(0, 10);

  if (!p && packageError) {
    return (
      <div className="wrap">
        <Empty text={packageError} to="/packages" cta="Browse packages" />
      </div>
    );
  }

  if (!p) {
    return (
      <div className="wrap">
        <Loader />
      </div>
    );
  }

  const travellerCount = Number(f.travellers);
  const total = p.price * travellerCount;

  const submit = async (e) => {
    e.preventDefault();

    // Validate the form.
    if (!f.startDate) {
      return toast('Please select your travel start date.', true);
    }

    if (
      !Number.isInteger(travellerCount) ||
      travellerCount < 1 ||
      travellerCount > p.capacity
    ) {
      return toast(
        `Choose between 1 and ${p.capacity} travellers.`,
        true
      );
    }

    if (f.startDate < minDate) {
      return toast('Please select a future travel date.', true);
    }

    if (!id) {
      return toast('Package ID is missing.', true);
    }

    setBusy(true);

    let booking;

    try {
      // STEP 1: Create the booking.
      // IMPORTANT: packageId is required by the backend.
      booking = await api('/bookings', {
        method: 'POST',
        body: {
          packageId: id,
          startDate: f.startDate,
          travellers: travellerCount
        }
      });
    } catch (error) {
      toast(error.message || 'Unable to create booking.', true);
      setBusy(false);
      return;
    }

    try {
      // STEP 2: Process simulated test payment.
      await api(`/bookings/${booking._id}/pay`, {
        method: 'POST'
      });

      toast('Booking requested. Test payment recorded.');

    } catch (error) {
      // The booking already exists, even if payment fails.
      toast(
        'Booking created, but payment failed: ' + error.message,
        true
      );

    } finally {
      // STEP 3: Open the booking details page.
      nav('/bookings/' + booking._id);
      setBusy(false);
    }
  };

  return (
    <div className="section-shell page-shell">

      <div className="page-heading">
        <span className="eyebrow">YOUR JOURNEY STARTS HERE</span>
        <h1>
          Book: <em>{p.title}</em>
        </h1>
      </div>

      <form className="form checkout-form" onSubmit={submit}>

        <p className="muted">
          {p.destinationId?.name}, {p.durationDays} days,
          {' '}{inr(p.price)} per person
        </p>

        <label>
          Start date

          <input
            type="date"
            min={minDate}
            {...b('startDate')}
            required
          />
        </label>

        <label>
          Travellers

          <input
            type="number"
            min="1"
            max={p.capacity}
            {...b('travellers')}
            required
          />
        </label>

        <div className="checkout-total">
          <span>Total booking amount</span>
          <strong>{inr(total)}</strong>
        </div>

        <div className="panel">
          <b>Simulated test payment</b>

          <p className="muted">
            This is a demonstration payment. No real money
            will be charged. No card or bank details are
            collected or stored.
          </p>
        </div>

        <button className="btn" type="submit" disabled={busy}>
          {busy
            ? 'Processing booking...'
            : 'Request booking and pay (test)'}
        </button>

      </form>
    </div>
  );
}

// =====================================
// MY BOOKINGS PAGE
// =====================================

export function MyBookings() {
  const { toast } = useAuth();

  const [bk, load, err] = useFetch('/bookings/mine');

  const cancel = async (booking) => {
    const confirmed = window.confirm(
      `Cancel booking ${booking.bookingRef}?`
    );

    if (!confirmed) return;

    try {
      await api(`/bookings/${booking._id}/cancel`, {
        method: 'PATCH'
      });

      toast('Booking cancelled successfully.');
      load();

    } catch (error) {
      toast(error.message, true);
    }
  };

  return (
    <div className="section-shell page-shell">

      <div className="page-heading">
        <span className="eyebrow">YOUR WAYFARE ACCOUNT</span>
        <h1>
          My <em>bookings.</em>
        </h1>
        <p>Keep track of your travel reservations.</p>
      </div>

      {err && <p className="form-error">{err}</p>}

      {!bk ? (
        <Loader />
      ) : bk.length ? (
        <div className="tablewrap">

          <table>
            <thead>
              <tr>
                <th>Reference</th>
                <th>Package</th>
                <th>Travel dates</th>
                <th>Total</th>
                <th>Status</th>
                <th>Payment</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {bk.map((x) => (
                <tr key={x._id}>

                  <td>{x.bookingRef}</td>

                  <td>{x.packageId?.title || 'Package'}</td>

                  <td>
                    {fmt(x.startDate)} to {fmt(x.endDate)}
                  </td>

                  <td>{inr(x.total)}</td>

                  <td>
                    <Badge s={x.status} />
                  </td>

                  <td>
                    <Badge s={x.paymentStatus} />
                  </td>

                  <td className="actions">

                    <Link
                      className="btn ghost"
                      to={'/bookings/' + x._id}
                    >
                      Details
                    </Link>

                    {['pending', 'confirmed'].includes(x.status) && (
                      <button
                        className="btn ghost"
                        onClick={() => cancel(x)}
                      >
                        Cancel
                      </button>
                    )}

                  </td>

                </tr>
              ))}
            </tbody>
          </table>

        </div>
      ) : (
        <Empty
          text="You have no bookings yet."
          to="/packages"
          cta="Browse packages"
        />
      )}

    </div>
  );
}

// =====================================
// BOOKING DETAIL PAGE
// =====================================

export function BookingDetail() {
  const { id } = useParams();

  const { user, toast } = useAuth();

  const [x, load, err] = useFetch('/bookings/' + id);

  const [f, b] = useForm({
    rating: 5,
    comment: ''
  });

  const [reviewBusy, setReviewBusy] = useState(false);

  if (!x && err) {
    return (
      <div className="wrap">
        <Empty text={err} to="/bookings" cta="Back to bookings" />
      </div>
    );
  }

  if (!x) {
    return (
      <div className="wrap">
        <Loader />
      </div>
    );
  }

  const review = async (e) => {
    e.preventDefault();

    setReviewBusy(true);

    try {
      await api('/reviews', {
        method: 'POST',
        body: {
          packageId: x.packageId._id,
          rating: Number(f.rating),
          comment: f.comment
        }
      });

      toast('Review submitted successfully.');

    } catch (error) {
      toast(error.message, true);

    } finally {
      setReviewBusy(false);
    }
  };

  return (
    <div className="section-shell page-shell">

      <div className="page-heading">
        <span className="eyebrow">BOOKING DETAILS</span>

        <h1>
          Your reservation<em>.</em>
        </h1>
      </div>

      <div className="pass">

        <div className="main">

          <h2>{x.packageId?.title}</h2>

          <p>
            Traveller: {x.userId?.name},
            {' '}{x.travellers} guest(s)
          </p>

          <p>
            {fmt(x.startDate)} to {fmt(x.endDate)}
          </p>

          <p>
            Booking status: <Badge s={x.status} />
          </p>

          <p>
            Payment status: <Badge s={x.paymentStatus} />
            {' '}<span className="muted">(test payment)</span>
          </p>

        </div>

        <div className="stub">

          <span>BOOKING REFERENCE</span>

          <b>{x.bookingRef}</b>

          <span>Total paid / payable</span>

          <strong>{inr(x.total)}</strong>

        </div>

      </div>

      <p>
        <Link
          className="text-link"
          to={user?.role === 'traveller' ? '/bookings' : '/dashboard'}
        >
          ← Back
        </Link>
      </p>

      {user?.role === 'traveller' && x.status === 'completed' && (
        <form className="form review-form" onSubmit={review}>

          <h2>Review your experience</h2>

          <label>
            Rating

            <select {...b('rating')}>
              {[5, 4, 3, 2, 1].map((n) => (
                <option key={n} value={n}>
                  {n} / 5
                </option>
              ))}
            </select>
          </label>

          <label>
            Comment

            <textarea
              rows="4"
              placeholder="How was your experience?"
              {...b('comment')}
            />
          </label>

          <button
            className="btn"
            type="submit"
            disabled={reviewBusy}
          >
            {reviewBusy ? 'Submitting...' : 'Submit review'}
          </button>

        </form>
      )}

    </div>
  );
}
