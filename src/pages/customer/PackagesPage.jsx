import React from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Sparkles, Users } from 'lucide-react';
import { prototypeEnabled } from '../../services/prototypeStore';
import { catalogApi } from '../../services';
import { useAsync } from '../../hooks/useAsync';
import { money } from '../../utils/format';
import { EmptyState, LoadingState, PageHeader, Pill } from '../../components/common/UI';

export default function PackagesPage() {
  const { data: packages, loading, error, reload } = useAsync(() => catalogApi.getPublicPackages(), []);

  return (
    <div className="container section-pad">
      <PageHeader
        eyebrow="CATERING PACKAGES"
        title="Curated Tiers for Every Guest Count"
        description="Choose from Essential, Grand, or Royal dining experiences—or request a bespoke custom quotation tailored to your celebration."
        action={
          <Link to="/enquiry" className="primary-btn">
            <Sparkles size={16} /> Request Custom Quotation
          </Link>
        }
      />

      {loading && <LoadingState text="Loading catering packages..." />}
      {error && <div className="inline-alert error" role="alert">{error} <button type="button" onClick={reload}>Retry</button></div>}

      {!loading && !error && (
        (packages || []).length > 0 ? (
          <div className="customer-card-grid three">
            {packages.map((pkg) => (
              <article className={`pkg-highlight-card ${pkg.tier === 'Grand' ? 'featured' : ''}`} key={pkg._id}>
                <div className="pkg-top">
                  <Pill tone={pkg.tier === 'Royal' ? 'violet' : pkg.tier === 'Grand' ? 'amber' : 'green'}>
                    {pkg.tier} Tier
                  </Pill>
                  <span><Users size={14} /> {pkg.guestRange}</span>
                </div>
                <h3>{pkg.name}</h3>
                {pkg.isSample && <small>Demo package - sample pricing</small>}
                <p>{pkg.description}</p>
                <div className="pkg-price">
                  {pkg.showPrice ? (
                    <>
                      <strong>{money(pkg.pricePerPlate)}</strong>
                      <span>/ plate</span>
                    </>
                  ) : (
                    <strong>Price on Custom Quote</strong>
                  )}
                </div>
                <ul className="pkg-inclusions">
                  {(pkg.inclusions || []).map((inc, idx) => (
                    <li key={idx}>
                      <CheckCircle2 size={14} /> {inc}
                    </li>
                  ))}
                </ul>
                {pkg.isDemoFallback && !prototypeEnabled ? <p>Sample only. Enquiries require the live service.</p> : <Link to={`/enquiry?packageId=${pkg._id}`} className="primary-btn full-width">Select &amp; Enquire</Link>}
              </article>
            ))}
          </div>
        ) : (
          <EmptyState text="No published packages yet." />
        )
      )}

      <div className="custom-quote-banner">
        <div>
          <h3>Need a bespoke menu or multi-day wedding package?</h3>
          <p>
            Our culinary directors prepare tailored quotations with custom live counters, Jain/vegan menus, and
            extra hospitality services.
          </p>
        </div>
        <Link to="/enquiry" className="primary-btn">
          Request Custom Quote
        </Link>
      </div>
    </div>
  );
}
