import React from 'react';
import { Link } from 'react-router-dom';
import { aboutContent } from '../../config/aboutContent';
import { contactPhone, telephoneUrl, whatsappUrl } from '../../config/contact';
import { PageHeader } from '../../components/common/UI';

export default function AboutPage() {
  return <div className="container section-pad about-page">
    <PageHeader eyebrow="WOWFOOD CATERERS & EVENT MANAGEMENT" title="About WOWFOOD" description={aboutContent.introduction} />
    <div className="intro-pillars">{aboutContent.services.map((service) => <article className="pillar-card" key={service.title}><h2>{service.title}</h2><p>{service.text}</p></article>)}</div>
    <div className="about-contact"><h2>Let’s plan your event</h2><p>Tell us what you need and request a quotation.</p><div className="card-actions-row"><Link to="/enquiry" className="primary-btn">Plan Your Event</Link>{contactPhone && <a className="secondary-btn" href={telephoneUrl}>Call +{contactPhone}</a>}{contactPhone && <a className="secondary-btn" href={whatsappUrl} target="_blank" rel="noreferrer">WhatsApp</a>}</div></div>
  </div>;
}
