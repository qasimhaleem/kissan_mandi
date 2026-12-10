import type { Metadata } from 'next';
import Link from 'next/link';
import { Scale, ShieldCheck, FileText, Lock, Gavel, Landmark, ArrowLeft } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Terms of Service & Privacy Policy — KissanMandi (Pak-Agri Judiciary)',
  description:
    'KissanMandi Terms of Service, Agricultural Direct-Trade Rules, and Privacy Policy governed under Pakistan Agricultural Marketing & Electronic Transactions Judiciary.',
};

const SECTIONS = [
  { id: 'jurisdiction', label: '1. Pak-Agri Legal Framework' },
  { id: 'electronic-contracts', label: '2. Digital Bidding & Contracts' },
  { id: 'farmer-buyer-duties', label: '3. Farmer & Buyer Duties' },
  { id: 'cod-weighment', label: '4. Weighment & COD Settlement' },
  { id: 'zero-commission', label: '5. Zero-Commission Intermediary' },
  { id: 'dispute-arbitration', label: '6. Agri-Dispute Arbitration' },
  { id: 'privacy-peca', label: '7. Privacy & PECA 2016 Compliance' },
  { id: 'governing-law', label: '8. Governing Courts & Contact' },
];

export default function TermsOfServicePage() {
  return (
    <div className="w-full pb-20">
      {/* Legal Header */}
      <section className="bg-[#0B1910] text-white border-b border-[#183322] py-14 sm:py-16">
        <div className="km-container max-w-5xl space-y-5">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-km-green-300 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to KissanMandi</span>
          </Link>

          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-km-green-300/20 border border-km-green-300/40 text-km-green-200 text-xs font-bold uppercase tracking-wider">
              <Scale className="w-3.5 h-3.5" />
              <span>Pak-Agri Judiciary Compliant</span>
            </span>
            <span className="text-xs text-neutral-400 font-mono">
              Effective: January 2026 · Version 2.0
            </span>
          </div>

          <h1 className="font-heading font-black text-3xl sm:text-5xl text-white tracking-tight">
            Terms of Service & Privacy Policy
          </h1>
          <p className="text-sm sm:text-base text-neutral-300 max-w-3xl leading-relaxed font-light">
            These Terms of Service and Privacy Policy govern direct agricultural produce trading, electronic bidding, and personal data protection on KissanMandi Pakistan in accordance with the statutory laws of the Islamic Republic of Pakistan.
          </p>
        </div>
      </section>

      {/* Main Content + Sticky TOC */}
      <section className="km-container max-w-5xl pt-10 sm:pt-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Sticky Sidebar TOC */}
          <aside className="hidden lg:block lg:col-span-4 sticky top-24 bg-white rounded-3xl border border-km-green-200/80 p-6 shadow-km-sm space-y-4">
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-km-green-700">
              Statutory Contents
            </p>
            <nav aria-label="Legal sections" className="flex flex-col gap-1">
              {SECTIONS.map((sec) => (
                <a
                  key={sec.id}
                  href={`#${sec.id}`}
                  className="px-3 py-2 rounded-xl text-xs font-semibold text-km-ink-muted hover:text-km-ink hover:bg-km-cream-100 transition-colors"
                >
                  {sec.label}
                </a>
              ))}
            </nav>
            <div className="pt-3 border-t border-km-green-100 text-[11px] text-km-ink-subtle leading-relaxed">
              KissanMandi Pakistan Technologies Ltd. operates in alignment with PAMRA Act 2018, ETO 2002, Sale of Goods Act 1930, and PECA 2016.
            </div>
          </aside>

          {/* Legal Clauses */}
          <div className="lg:col-span-8 space-y-8">
            {/* 1 */}
            <article id="jurisdiction" className="scroll-mt-24 bg-white rounded-3xl border border-km-green-200/80 p-7 sm:p-9 shadow-km-sm space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-km-green-100 text-km-green-800 flex items-center justify-center">
                  <Landmark className="w-5 h-5" />
                </div>
                <h2 className="font-heading text-xl sm:text-2xl font-bold text-km-ink">
                  1. Pak-Agri Regulatory & Statutory Framework
                </h2>
              </div>
              <p className="text-sm text-km-ink-muted leading-relaxed">
                KissanMandi operates as a digital direct-trading facilitation platform aligned with the{' '}
                <strong className="text-km-ink">Punjab Agricultural Marketing Regulatory Authority (PAMRA) Act 2018</strong>{' '}
                (as amended), alongside provincial agricultural produce marketing frameworks including the{' '}
                <strong className="text-km-ink">Sindh Agricultural Produce Markets Act</strong>,{' '}
                <strong className="text-km-ink">Khyber Pakhtunkhwa Agricultural & Livestock Produce Markets Act</strong>, and{' '}
                <strong className="text-km-ink">Balochistan Agricultural Produce Markets Ordinance</strong>.
              </p>
              <p className="text-sm text-km-ink-muted leading-relaxed">
                Direct farm-gate sales between bona fide growers (Farmers) and commercial purchasers (Buyers, Flour Mills, Rice Shellers, Exporters, and Wholesale Traders) outside traditional commission-agent (arhti) yards are fully permitted under modernised direct-marketing provisions of Pakistani agricultural law.
              </p>
            </article>

            {/* 2 */}
            <article id="electronic-contracts" className="scroll-mt-24 bg-white rounded-3xl border border-km-green-200/80 p-7 sm:p-9 shadow-km-sm space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-km-green-100 text-km-green-800 flex items-center justify-center">
                  <Gavel className="w-5 h-5" />
                </div>
                <h2 className="font-heading text-xl sm:text-2xl font-bold text-km-ink">
                  2. Electronic Bidding & Contract Validity
                </h2>
              </div>
              <p className="text-sm text-km-ink-muted leading-relaxed">
                All produce listings, timestamped buyer bids, and farmer acceptances recorded on KissanMandi carry legal recognition as electronic records and agreements under the{' '}
                <strong className="text-km-ink">Electronic Transactions Ordinance (ETO) 2002</strong> and the{' '}
                <strong className="text-km-ink">Contract Act 1872</strong> of Pakistan.
              </p>
              <ul className="list-disc ps-5 space-y-2 text-sm text-km-ink-muted">
                <li>A Buyer’s submitted bid constitutes a formal offer to purchase the specified quantity at the quoted PKR per unit rate.</li>
                <li>A binding farm-gate procurement agreement forms once the Farmer clicks <strong className="text-km-ink">Accept Bid</strong> in the Farmer Studio, unlocking mutual direct contact details for dispatch coordination.</li>
                <li>Bids may be withdrawn by a Buyer strictly prior to Farmer acceptance.</li>
              </ul>
            </article>

            {/* 3 */}
            <article id="farmer-buyer-duties" className="scroll-mt-24 bg-white rounded-3xl border border-km-green-200/80 p-7 sm:p-9 shadow-km-sm space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-km-green-100 text-km-green-800 flex items-center justify-center">
                  <FileText className="w-5 h-5" />
                </div>
                <h2 className="font-heading text-xl sm:text-2xl font-bold text-km-ink">
                  3. Farmer & Commercial Buyer Obligations
                </h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-km-cream-100 border border-km-cream-300/70 space-y-2">
                  <h3 className="font-heading font-bold text-sm text-km-ink">Farmer Commitments</h3>
                  <ul className="list-disc ps-4 space-y-1.5 text-xs text-km-ink-muted">
                    <li>Upload authentic, unedited photographs of the actual harvest lot.</li>
                    <li>Accurately declare crop variety, unit weight (KG, Maund 40kg, Ton, Crate), district, and available volume.</li>
                    <li>Honour accepted bids without arbitrary last-minute price hikes.</li>
                  </ul>
                </div>
                <div className="p-4 rounded-2xl bg-km-cream-100 border border-km-cream-300/70 space-y-2">
                  <h3 className="font-heading font-bold text-sm text-km-ink">Buyer Commitments</h3>
                  <ul className="list-disc ps-4 space-y-1.5 text-xs text-km-ink-muted">
                    <li>Place genuine, commercially executable bids respecting minimum order rules.</li>
                    <li>Arrange timely transport and physical quality inspection at the farm gate.</li>
                    <li>Never deduct unlawful middleman cuts, munshiana, or unauthorised weight cuts.</li>
                  </ul>
                </div>
              </div>
            </article>

            {/* 4 */}
            <article id="cod-weighment" className="scroll-mt-24 bg-white rounded-3xl border border-km-green-200/80 p-7 sm:p-9 shadow-km-sm space-y-4">
              <h2 className="font-heading text-xl sm:text-2xl font-bold text-km-ink">
                4. Quality Inspection, Weighment & Cash-on-Delivery (COD)
              </h2>
              <p className="text-sm text-km-ink-muted leading-relaxed">
                Transactions are governed by the <strong className="text-km-ink">Sale of Goods Act 1930 (Pakistan)</strong>. Buyers hold the statutory right to inspect physical produce quality, moisture content, and grading at the farm loading point prior to loading. Weighment must be performed on calibrated digital or certified weighbridges (kanta) in strict adherence to the{' '}
                <strong className="text-km-ink">Weights & Measures (International System) Enforcement Act</strong>. Payment is settled directly between Buyer and Farmer via Cash on Delivery or direct bank transfer upon loading handover.
              </p>
            </article>

            {/* 5 */}
            <article id="zero-commission" className="scroll-mt-24 bg-white rounded-3xl border border-km-green-200/80 p-7 sm:p-9 shadow-km-sm space-y-4">
              <h2 className="font-heading text-xl sm:text-2xl font-bold text-km-ink">
                5. Zero-Commission Digital Intermediary Clause
              </h2>
              <p className="text-sm text-km-ink-muted leading-relaxed">
                KissanMandi charges <strong className="text-km-ink">0% commission</strong> on agricultural trades. KissanMandi acts solely as a technology marketplace connecting verified growers and buyers and does not take custody, title, or escrow possession of physical produce or settlement funds unless explicitly agreed in writing under a future institutional contract.
              </p>
            </article>

            {/* 6 */}
            <article id="dispute-arbitration" className="scroll-mt-24 bg-white rounded-3xl border border-km-green-200/80 p-7 sm:p-9 shadow-km-sm space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-km-green-100 text-km-green-800 flex items-center justify-center">
                  <Scale className="w-5 h-5" />
                </div>
                <h2 className="font-heading text-xl sm:text-2xl font-bold text-km-ink">
                  6. Dispute Resolution & Pak-Agri Arbitration
                </h2>
              </div>
              <p className="text-sm text-km-ink-muted leading-relaxed">
                In the event of any trade disagreement regarding grade mismatch, non-payment, or delivery default:
              </p>
              <ol className="list-decimal ps-5 space-y-2 text-sm text-km-ink-muted">
                <li><strong className="text-km-ink">Platform Mediation:</strong> Parties shall first report the dispute to KissanMandi Regional Support (<span className="font-mono">0800-KISSAN</span>) within 48 hours with timestamped bid records and weighbridge slips.</li>
                <li><strong className="text-km-ink">Market Committee / PAMRA Tribunal:</strong> Unresolved agricultural trade disputes may be referred to the relevant District Agricultural Produce Market Committee or PAMRA Dispute Resolution Committee under the PAMRA Act 2018.</li>
                <li><strong className="text-km-ink">Statutory Arbitration:</strong> Formal commercial claims shall be resolved via binding arbitration in accordance with the <strong className="text-km-ink">Arbitration Act 1940 (Pakistan)</strong>.</li>
              </ol>
            </article>

            {/* 7 */}
            <article id="privacy-peca" className="scroll-mt-24 bg-km-green-50/70 rounded-3xl border-2 border-km-green-300 p-7 sm:p-9 shadow-km-sm space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-km-green-700 text-white flex items-center justify-center">
                  <Lock className="w-5 h-5" />
                </div>
                <h2 className="font-heading text-xl sm:text-2xl font-bold text-km-ink">
                  7. Privacy Policy & Data Protection (PECA 2016)
                </h2>
              </div>
              <p className="text-sm text-km-ink-muted leading-relaxed">
                KissanMandi strictly protects Farmer and Buyer identity data in compliance with the{' '}
                <strong className="text-km-ink">Prevention of Electronic Crimes Act (PECA) 2016</strong> and Pakistan’s Personal Data Protection principles:
              </p>
              <ul className="list-disc ps-5 space-y-2 text-sm text-km-ink-muted">
                <li><strong className="text-km-ink">Data Collected:</strong> Full name, mobile number, district, optional email, farm acreage/CNIC (Farmers), business name/NTN (Buyers), produce photos, and bid history.</li>
                <li><strong className="text-km-ink">Purpose Limitation:</strong> Contact details are strictly used for account verification, direct trade execution, and farm-gate logistics. We <strong className="text-km-ink">never sell, rent, or broker</strong> farmer phone numbers or CNIC records to third-party advertisers.</li>
                <li><strong className="text-km-ink">Security & Deletion:</strong> Passwords are encrypted via bcrypt hashing, sessions are secured with signed JWT tokens, and users may request full account and personal data erasure at any time via <span className="font-semibold text-km-green-800">support@kissanmandi.pk</span>.</li>
              </ul>
            </article>

            {/* 8 */}
            <article id="governing-law" className="scroll-mt-24 bg-white rounded-3xl border border-km-green-200/80 p-7 sm:p-9 shadow-km-sm space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-km-green-100 text-km-green-800 flex items-center justify-center">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <h2 className="font-heading text-xl sm:text-2xl font-bold text-km-ink">
                  8. Governing Law & Judicial Jurisdiction
                </h2>
              </div>
              <p className="text-sm text-km-ink-muted leading-relaxed">
                These Terms and Privacy Policy are governed exclusively by the laws of the{' '}
                <strong className="text-km-ink">Islamic Republic of Pakistan</strong>. Subject to statutory agricultural arbitration, the competent civil and commercial courts of{' '}
                <strong className="text-km-ink">Lahore, Punjab</strong> shall hold jurisdiction over proceedings arising under this Agreement.
              </p>
              <div className="pt-2 flex flex-wrap items-center gap-3">
                <Link href="/about#contact" className="km-btn-outline text-xs py-2.5 px-5">
                  Contact Legal & Compliance Desk
                </Link>
                <Link href="/marketplace#auth" className="km-btn-primary text-xs py-2.5 px-5">
                  Proceed to Marketplace
                </Link>
              </div>
            </article>
          </div>
        </div>
      </section>
    </div>
  );
}
