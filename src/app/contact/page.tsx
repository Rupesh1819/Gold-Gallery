"use client";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import GoldTicker from "@/components/GoldTicker";
import StoreActions from "@/components/StoreActions";
import { storeAddress, storeEmail, storePhone } from "@/lib/store";
import { MapPin, Phone, Mail, Clock } from "lucide-react";

export default function ContactPage() {
  return (
    <>
      <GoldTicker />
      <Navbar />

      <main className="container section">
        <div className="text-center mb-8">
          <div className="hero-eyebrow" style={{ color: "var(--color-gold)" }}>Get in Touch</div>
          <h1 className="text-display-md mb-4">Visit Our Store</h1>
          <p className="text-body-lg text-muted" style={{ maxWidth: "560px", margin: "0 auto" }}>
            We would love to welcome you. Visit us in person or reach out through any of the channels below.
          </p>
        </div>

        <div className="contact-grid">
          {/* Contact Info */}
          <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-4)" }}>
            <div className="contact-info-card">
              <div className="contact-info-icon"><MapPin size={20} /></div>
              <div>
                <h3 className="text-label-lg mb-2">Store Address</h3>
                <p className="text-body-md text-muted">
                  Shete Jewellers<br />
                  {storeAddress}
                </p>
              </div>
            </div>

            {storePhone && <div className="contact-info-card">
              <div className="contact-info-icon"><Phone size={20} /></div>
              <div>
                <h3 className="text-label-lg mb-2">Phone</h3>
                <a className="text-body-md" href={`tel:${storePhone}`}>{storePhone}</a>
              </div>
            </div>}

            <div className="contact-info-card">
              <div className="contact-info-icon"><Mail size={20} /></div>
              <div>
                <h3 className="text-label-lg mb-2">Email</h3>
                <a className="text-body-md" href={`mailto:${storeEmail}`}>{storeEmail}</a>
              </div>
            </div>

            <div className="contact-info-card">
              <div className="contact-info-icon"><Clock size={20} /></div>
              <div>
                <h3 className="text-label-lg mb-2">Business Hours</h3>
                <p className="text-body-md text-muted">
                  Monday – Saturday: 8:00 AM – 8:00 PM<br />
                  Sunday: CLOSED
                </p>
              </div>
            </div>
          </div>

          <div>
            <div className="contact-directions">
              <h2 className="text-headline-md">Find us in Chousala</h2>
              <StoreActions />
            </div>

            {/* Quick contact form */}
            <div style={{ border: "var(--border-hairline)", padding: "var(--space-8)" }}>
              <h3 className="text-label-lg mb-6">Send Us a Message</h3>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const form = e.target as HTMLFormElement;
                  const name = (form.elements.namedItem("name") as HTMLInputElement).value;
                  const message = (form.elements.namedItem("message") as HTMLTextAreaElement).value;
                  window.location.href = `mailto:${storeEmail}?subject=${encodeURIComponent(`Inquiry from ${name}`)}&body=${encodeURIComponent(message)}`;
                }}
                style={{ display: "flex", flexDirection: "column", gap: "var(--space-4)" }}
              >
                <div className="input-group">
                  <label className="input-label" htmlFor="contact-name">Your Name</label>
                  <input id="contact-name" type="text" name="name" required className="input-field" />
                </div>
                <div className="input-group">
                  <label className="input-label" htmlFor="contact-message">Message</label>
                  <textarea id="contact-message" name="message" required className="input-field" rows={4}></textarea>
                </div>
                <button type="submit" className="btn btn-primary" style={{ alignSelf: "flex-start" }}>
                  Open Email App
                </button>
              </form>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}
