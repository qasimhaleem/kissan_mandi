'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  Mail,
  Phone,
  MapPin,
  Send,
  CheckCircle2,
  AlertCircle,
  Clock,
  ShieldCheck,
  Target,
  HeartHandshake,
  ArrowRight,
  Sprout,
} from 'lucide-react';
import { API_BASE } from '@/lib/api';

export default function AboutContactPage() {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<'farmer' | 'buyer' | 'other'>('farmer');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [referenceId, setReferenceId] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!name.trim() || !message.trim() || (!phone.trim() && !email.trim())) {
      setError('Please enter your name, message, and either a phone number or email.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`${API_BASE}/inquiries`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          phone: phone.trim(),
          email: email.trim(),
          role,
          subject: subject.trim() || 'General Inquiry',
          message: message.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error?.message || data.message || 'Unable to send message.');
      }
      setReferenceId(data.referenceId || 'INQ-' + Date.now().toString().slice(-6));
      setSubmitted(true);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Network error. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="w-full pb-16">
      {/* 1. WHO WE ARE — EDITORIAL HERO */}
      <section className="km-container pt-6 sm:pt-10 pb-14 lg:pb-20">
        <div className="relative rounded-[2rem] overflow-hidden min-h-[380px] sm:min-h-[440px] flex items-end shadow-km-lg">
          <Image
            src="/images/km-about-fields.jpg"
            alt="Fertile emerald fields across Punjab and Indus Valley at sunrise"
            fill
            priority
            sizes="100vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#08150D]/90 via-[#08150D]/45 to-transparent" />

          <div className="relative z-10 p-7 sm:p-12 lg:p-14 max-w-3xl space-y-4">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-km-green-300/20 backdrop-blur-md border border-km-green-300/40 text-km-green-200 text-xs font-bold uppercase tracking-wider">
              <Sprout className="w-3.5 h-3.5" />
              <span>Who We Are</span>
            </span>
            <h1 className="font-heading font-black text-3xl sm:text-5xl lg:text-6xl text-white leading-[1.06] tracking-tight">
              Built for Pakistan’s Growers & Commercial Buyers.
            </h1>
            <p className="text-sm sm:text-lg text-white/85 font-light max-w-2xl">
              KissanMandi eliminates the traditional middleman layer so farmers retain 100% of their harvest value and commercial buyers source directly from verified farms.
            </p>
          </div>
        </div>
      </section>

      {/* 2. MISSION & STORY — CLEAN VISUAL SPLIT */}
      <section className="km-container pb-16 lg:pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 space-y-6">
            <span className="km-eyebrow">Our Story</span>
            <h2 className="font-heading text-h2 text-km-ink">
              Replacing opaque broker cuts with transparent digital trade.
            </h2>
            <p className="text-base text-km-ink-muted leading-relaxed">
              For decades, smallholder growers depended on commission agents (arhtis), losing up to 11% of every harvest to unilateral deductions and delayed payouts. KissanMandi puts an open, photo-verified auction desk in every farmer’s hand.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
              {[
                {
                  icon: Target,
                  title: 'Producer First',
                  desc: '0% commission — farmers keep every rupee.',
                },
                {
                  icon: ShieldCheck,
                  title: 'Verified Lots',
                  desc: 'Real field photos & district verification.',
                },
                {
                  icon: HeartHandshake,
                  title: 'Direct COD',
                  desc: 'Inspect & settle directly at farm-gate loading.',
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="bg-white rounded-2xl border border-km-green-200/80 p-4 space-y-2 shadow-km-sm"
                  >
                    <div className="w-9 h-9 rounded-xl bg-km-green-100 text-km-green-800 flex items-center justify-center">
                      <Icon className="w-4 h-4" />
                    </div>
                    <h3 className="font-heading font-bold text-sm text-km-ink">
                      {item.title}
                    </h3>
                    <p className="text-xs text-km-ink-muted leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                );
              })}
            </div>

            <div className="pt-2">
              <Link href="/marketplace#auth" className="km-btn-primary text-sm">
                <span>Join the Marketplace</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative aspect-[4/3] rounded-[2rem] overflow-hidden shadow-km-lg border-4 border-white">
              <Image
                src="/images/km-direct-trade.jpg"
                alt="Direct inspection between Pakistani farmer and wholesale buyer"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 3. HOW TO CONTACT US — COMBINED CONTACT DESK */}
      <section id="contact" className="km-container scroll-mt-24">
        <div className="bg-white rounded-[2rem] border border-km-green-200/80 shadow-km-md p-7 sm:p-12 lg:p-14 space-y-10">
          <div className="max-w-2xl space-y-2">
            <span className="km-eyebrow">Contact Us</span>
            <h2 className="font-heading text-h2 text-km-ink">
              Talk directly with our regional agri-support desk.
            </h2>
            <p className="text-sm sm:text-base text-km-ink-muted">
              Need help listing a harvest, verifying a commercial buyer account, or resolving a farm-gate trade question? Reach us by phone, email, or message below.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Regional Contact Cards */}
            <div className="lg:col-span-4 space-y-4">
              <div className="p-6 rounded-2xl bg-km-cream-100 border border-km-cream-300/70 space-y-2">
                <div className="w-10 h-10 rounded-xl bg-km-green-700 text-white flex items-center justify-center">
                  <Phone className="w-5 h-5" />
                </div>
                <h3 className="font-heading font-bold text-base text-km-ink">
                  Toll-Free Helpline
                </h3>
                <a
                  href="tel:0800547726"
                  className="block font-heading text-lg font-black text-km-green-800 hover:underline tabular-nums"
                >
                  0800-KISSAN (547726)
                </a>
                <p className="text-xs text-km-ink-muted flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-km-green-700" />
                  <span>Mon–Sat · 7:00 AM – 9:00 PM PKT</span>
                </p>
              </div>

              <div className="p-6 rounded-2xl bg-km-cream-100 border border-km-cream-300/70 space-y-2">
                <div className="w-10 h-10 rounded-xl bg-km-green-700 text-white flex items-center justify-center">
                  <Mail className="w-5 h-5" />
                </div>
                <h3 className="font-heading font-bold text-base text-km-ink">
                  Email Desk
                </h3>
                <a
                  href="mailto:support@kissanmandi.pk"
                  className="block text-sm font-bold text-km-green-800 hover:underline"
                >
                  support@kissanmandi.pk
                </a>
                <p className="text-xs text-km-ink-muted">
                  Average response under 2 business hours
                </p>
              </div>

              <div className="p-6 rounded-2xl bg-km-cream-100 border border-km-cream-300/70 space-y-2">
                <div className="w-10 h-10 rounded-xl bg-km-green-700 text-white flex items-center justify-center">
                  <MapPin className="w-5 h-5" />
                </div>
                <h3 className="font-heading font-bold text-base text-km-ink">
                  Field Hubs
                </h3>
                <p className="text-xs text-km-ink-muted leading-relaxed">
                  Lahore Trade Corridor · Multan Mango Hub · Faisalabad Grain Desk · Mardan Horticulture Office
                </p>
              </div>
            </div>

            {/* Interactive Contact Form */}
            <div className="lg:col-span-8 bg-km-cream-50 rounded-3xl border border-km-green-200/70 p-6 sm:p-8">
              {submitted ? (
                <div className="py-10 text-center space-y-4">
                  <div className="w-16 h-16 rounded-2xl bg-km-green-100 text-km-green-700 flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-9 h-9" />
                  </div>
                  <h3 className="font-heading text-2xl font-bold text-km-ink">
                    Message Received
                  </h3>
                  <p className="text-sm text-km-ink-muted max-w-md mx-auto">
                    Thank you, <strong>{name}</strong>. Our regional field team has logged your inquiry and will reach out shortly.
                  </p>
                  <div className="inline-block px-4 py-2 rounded-full bg-white border border-km-green-300 text-xs font-mono font-bold text-km-green-800">
                    Reference ID: {referenceId}
                  </div>
                  <div className="pt-3">
                    <button
                      type="button"
                      onClick={() => {
                        setSubmitted(false);
                        setName('');
                        setPhone('');
                        setEmail('');
                        setSubject('');
                        setMessage('');
                      }}
                      className="km-btn-outline text-sm"
                    >
                      Send Another Message
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  {error && (
                    <div
                      role="alert"
                      className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-900 text-xs font-semibold flex items-center gap-2"
                    >
                      <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0" />
                      <span>{error}</span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="c-name" className="block text-xs font-bold text-km-ink mb-1.5">
                        Full Name *
                      </label>
                      <input
                        id="c-name"
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g. Muhammad Usman"
                        className="km-input"
                      />
                    </div>
                    <div>
                      <label htmlFor="c-role" className="block text-xs font-bold text-km-ink mb-1.5">
                        I am a
                      </label>
                      <select
                        id="c-role"
                        value={role}
                        onChange={(e) => setRole(e.target.value as 'farmer' | 'buyer' | 'other')}
                        className="km-input"
                      >
                        <option value="farmer">Farmer / Grower</option>
                        <option value="buyer">Commercial Buyer / Mill</option>
                        <option value="other">Partner / Other</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="c-phone" className="block text-xs font-bold text-km-ink mb-1.5">
                        Phone Number
                      </label>
                      <input
                        id="c-phone"
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="03001234567"
                        className="km-input"
                      />
                    </div>
                    <div>
                      <label htmlFor="c-email" className="block text-xs font-bold text-km-ink mb-1.5">
                        Email Address
                      </label>
                      <input
                        id="c-email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="name@example.com"
                        className="km-input"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="c-subject" className="block text-xs font-bold text-km-ink mb-1.5">
                      Subject
                    </label>
                    <input
                      id="c-subject"
                      type="text"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      placeholder="e.g. Bulk Wheat Procurement or Listing Assistance"
                      className="km-input"
                    />
                  </div>

                  <div>
                    <label htmlFor="c-message" className="block text-xs font-bold text-km-ink mb-1.5">
                      Message *
                    </label>
                    <textarea
                      id="c-message"
                      rows={4}
                      required
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="How can our team assist you?"
                      className="km-input"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full km-btn-primary py-3.5 text-sm font-bold"
                  >
                    <Send className="w-4 h-4" />
                    <span>{submitting ? 'Sending Message...' : 'Send Message'}</span>
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
