import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Send, Star } from 'lucide-react';
import { feedbackApi } from '../../services';
import { useAsync } from '../../hooks/useAsync';
import { useToast } from '../../context/ToastContext';
import { EmptyState, Field, LoadingState, PageHeader } from '../../components/common/UI';

export default function FeedbackPage() {
  const [searchParams] = useSearchParams();
  const { showToast } = useToast();
  const { data: reviews, loading, reload } = useAsync(() => feedbackApi.listPublic(), []);

  const [bookingRef, setBookingRef] = useState(searchParams.get('bookingRef') || '');
  const [phone, setPhone] = useState(searchParams.get('phone') || '');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await feedbackApi.submitPublic({
        bookingRef,
        phone,
        rating: Number(rating),
        comment,
      });
      showToast('Thank you for sharing your event experience!');
      setComment('');
      reload();
    } catch (err) {
      setError(err.message || 'Unable to submit feedback');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container section-pad">
      <PageHeader
        eyebrow="CLIENT TESTIMONIALS & POST-EVENT REVIEWS"
        title="Customer Feedback"
        description="Feedback can be submitted only after your celebration has been marked completed by our operations team."
      />

      <div className="feedback-layout">
        <section className="panel">
          <div className="panel-head">
            <div>
              <h2>Submit Post-Event Review</h2>
              <p>Verify using your Booking Reference (e.g. BK-PAST01) and phone number.</p>
            </div>
          </div>
          <form className="panel-body form-grid" onSubmit={handleSubmit}>
            <Field label="Booking Reference *">
              <input
                value={bookingRef}
                onChange={(e) => setBookingRef(e.target.value)}
                placeholder="e.g. BK-2001"
                required
              />
            </Field>
            <Field label="Registered Phone Number *">
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="10-digit mobile"
                required
              />
            </Field>
            <Field label="Rating *" full>
              <div className="star-picker">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    type="button"
                    key={n}
                    className={`star-btn ${rating >= n ? 'active' : ''}`}
                    onClick={() => setRating(n)}
                  >
                    <Star size={20} fill={rating >= n ? '#d8b66a' : 'none'} color="#d8b66a" />
                  </button>
                ))}
                <span>{rating} / 5</span>
              </div>
            </Field>
            <Field label="Your Experience *" full>
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Share your thoughts on food quality, presentation, venue coordination, and service..."
                required
              />
            </Field>
            {error && (
              <div className="inline-alert error full">
                <span>{error}</span>
              </div>
            )}
            <div className="form-actions">
              <button type="submit" className="primary-btn" disabled={submitting}>
                <Send size={15} /> {submitting ? 'Submitting...' : 'Submit Feedback'}
              </button>
            </div>
          </form>
        </section>

        <section>
          <h2 className="sub-heading">Verified Event Reviews</h2>
          {loading ? (
            <LoadingState text="Loading reviews..." />
          ) : (reviews || []).length > 0 ? (
            <div className="reviews-stack">
              {reviews.map((fb) => (
                <article className="testimonial-card" key={fb._id}>
                  <div className="stars-row">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} size={15} fill={i < fb.rating ? '#d8b66a' : 'none'} color="#d8b66a" />
                    ))}
                  </div>
                  <p>“{fb.comment}”</p>
                  <div className="testimonial-author">
                    <b>{fb.customerName}</b>
                    <small>
                      {fb.eventId?.eventType || 'Celebration'} · {fb.eventId?.venueId?.name || ''}
                    </small>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <EmptyState text="No customer reviews yet." />
          )}
        </section>
      </div>
    </div>
  );
}
