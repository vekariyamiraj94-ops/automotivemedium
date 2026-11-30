import React from 'react';
import {
  Users,
  Car,
  Receipt,
  ShieldCheck,
  Cpu,
  Clock,
  Sparkles,
} from 'lucide-react';

const WHY_CHOOSE_ITEMS = [
  {
    icon: Users,
    title: 'Experienced Mechanics',
    desc: 'Our team comprises OEM-trained senior automotive engineers and technicians with over a decade of multi-brand mechanical experience.',
  },
  {
    icon: Car,
    title: 'Multi-Brand Expertise',
    desc: 'Comprehensive diagnostic software and proprietary tools designed specifically for Japanese, Korean, Indian, and European car platforms.',
  },
  {
    icon: Receipt,
    title: 'Transparent Pricing',
    desc: 'No hidden estimates or surprise repair charges. Every job card is pre-authorized by you with itemized parts and labour breakdown.',
  },
  {
    icon: ShieldCheck,
    title: 'Quality Spare Parts',
    desc: 'Only genuine OEM/OES certified spare parts installed, backed by direct manufacturer warranties and verified serial tracking.',
  },
  {
    icon: Cpu,
    title: 'Advanced Diagnostics',
    desc: 'Next-generation computerized ECU scan tools, sensor frequency testers, and precision laser alignment systems.',
  },
  {
    icon: Clock,
    title: 'Reliable Service',
    desc: 'On-time intake delivery commitments, active workflow tracking, free pickup & drop options, and dedicated service advisors.',
  },
];

export default function WhyChooseUs() {
  return (
    <section id="why-us" className="public-why-section">
      <div className="public-container">
        <div className="section-header text-center">
          <div className="section-badge">
            <Sparkles size={13} color="#38bdf8" />
            <span>The Automotivemedium Advantage</span>
          </div>
          <h2 className="section-title">
            Why Car Owners <span style={{ color: '#38bdf8' }}>Trust Our Workshops</span>
          </h2>
          <p className="section-subtitle">
            Engineered for reliability, convenience, and dealership-grade automotive maintenance.
          </p>
        </div>

        <div className="why-grid">
          {WHY_CHOOSE_ITEMS.map((item, index) => {
            const Icon = item.icon;
            return (
              <div key={index} className="why-card">
                <div className="why-icon-wrap">
                  <Icon size={24} color="#38bdf8" />
                </div>
                <h3 className="why-title">{item.title}</h3>
                <p className="why-desc">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
