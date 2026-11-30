import React, { useState, useEffect } from 'react';
import {
  Wrench,
  Gauge,
  Wind,
  Disc,
  BatteryCharging,
  Sparkles,
  Cpu,
  Car,
  Clock,
  Check,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';
import api from '../../services/api';

const SERVICE_CATEGORIES = [
  { id: 'regular', name: 'Regular Car Servicing', icon: Wrench, color: '#3b82f6' },
  { id: 'engine', name: 'Engine & Mechanical Repair', icon: Gauge, color: '#f59e0b' },
  { id: 'ac', name: 'Car AC Services', icon: Wind, color: '#06b6d4' },
  { id: 'brake', name: 'Brake & Suspension', icon: Disc, color: '#ef4444' },
  { id: 'tyre', name: 'Tyre & Battery Services', icon: BatteryCharging, color: '#10b981' },
  { id: 'wash', name: 'Car Washing & Detailing', icon: Sparkles, color: '#8b5cf6' },
  { id: 'electrical', name: 'Electrical & Diagnostics', icon: Cpu, color: '#ec4899' },
  { id: 'other', name: 'Other Services', icon: Car, color: '#6366f1' },
];

export default function ServicesSection({ onSelectService }) {
  const [activeCategory, setActiveCategory] = useState('regular');
  const [dbPackages, setDbPackages] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Fetch active service packages from MongoDB
    api
      .get('/service-packages')
      .then((res) => {
        if (res.data) {
          setDbPackages(Array.isArray(res.data) ? res.data : []);
        }
      })
      .catch((err) => {
        console.error('Failed to fetch service packages:', err);
      })
      .finally(() => setLoading(false));
  }, []);

  // Map service names to their respective categories
  const getCategoryServices = () => {
    switch (activeCategory) {
      case 'regular':
        return [
          { name: 'General Service', desc: 'Complete 40-point vehicle inspection, engine diagnostics and top-ups' },
          { name: 'Basic Service', desc: 'Essential fluid checks, wiper inspection, battery test and basic tuning' },
          { name: 'Comprehensive Service', desc: 'Deep bumper-to-bumper inspection, filter replacements and brake servicing' },
          { name: 'Engine Oil Change', desc: '100% synthetic or semi-synthetic premium engine oil replacement' },
          { name: 'Oil Filter Replacement', desc: 'OEM grade oil filter installation to protect engine block' },
          { name: 'Air Filter Replacement', desc: 'Clean air intake filter for optimal fuel combustion and mileage' },
          { name: 'AC Filter Replacement', desc: 'Cabin air purification filter replacement for hygienic ventilation' },
          { name: 'Periodic Maintenance', desc: 'Scheduled mileage-based manufacturer recommended service interval' },
        ];
      case 'engine':
        return [
          { name: 'Engine Repair', desc: 'Precision engine trouble-shooting, valve adjustment and tuning' },
          { name: 'Engine Overhauling', desc: 'Complete engine dismantling, cylinder hone and internal component rebuild' },
          { name: 'Clutch Repair', desc: 'Clutch plate replacement, flywheel resurfacing and smooth gear engagement' },
          { name: 'Gearbox Repair', desc: 'Manual and automatic transmission servicing, gear fluid and synchro check' },
          { name: 'Radiator Repair', desc: 'Coolant flush, radiator core cleaning and leak pressure testing' },
          { name: 'Cooling System Repair', desc: 'Water pump inspection, thermostat replacement and hose overhaul' },
          { name: 'Fuel System Repair', desc: 'Fuel injector ultrasonic cleaning, fuel pump pressure analysis' },
          { name: 'Belt Replacement', desc: 'Timing belt and accessory drive serpentine belt tensioning and replacement' },
        ];
      case 'ac':
        return [
          { name: 'AC Gas Refilling', desc: 'R134a eco-friendly refrigerant gas vacuum, leak check and recharge' },
          { name: 'AC Repair', desc: 'Cooling coil inspection, blower motor servicing and thermostat repair' },
          { name: 'AC Compressor Repair', desc: 'Compressor clutch, pulley bearing overhaul and refrigerant pressure test' },
          { name: 'AC Cooling Check', desc: 'Digital duct temperature sensor analysis and multi-vent airflow audit' },
          { name: 'AC Filter Cleaning', desc: 'Anti-bacterial foam cleaning and dust particle elimination' },
          { name: 'AC Condenser Repair', desc: 'Condenser fin straightening, de-greasing and leak soldering' },
        ];
      case 'brake':
        return [
          { name: 'Brake Pad Replacement', desc: 'High-friction ceramic and semi-metallic front & rear pad replacement' },
          { name: 'Brake Disc Repair', desc: 'Rotor disc lathe resurfacing and precision thickness calibration' },
          { name: 'Brake Oil Replacement', desc: 'DOT 4 hydraulic fluid flush and anti-lock braking system bleed' },
          { name: 'Suspension Repair', desc: 'Bushings, link rods, lower control arms and ball joints overhaul' },
          { name: 'Shock Absorber Replacement', desc: 'Gas-charged struts and dampener shock replacement for smooth ride' },
          { name: 'Wheel Alignment', desc: '3D computerized camber, caster and toe-angle laser alignment' },
          { name: 'Wheel Balancing', desc: 'High-speed dynamic rim balancer weight calibration' },
        ];
      case 'tyre':
        return [
          { name: 'Tyre Replacement', desc: 'New multi-brand tyre mounting: Bridgestone, MRF, Michelin, Apollo' },
          { name: 'Tyre Puncture Repair', desc: 'Tubeless mushroom patch puncture repair and rim seal check' },
          { name: 'Battery Replacement', desc: 'OEM high-cranking capacity automotive battery with multi-year warranty' },
          { name: 'Battery Charging', desc: 'Controlled deep-cycle bench charging and terminal corrosion treatment' },
          { name: 'Battery Health Check', desc: 'Digital conductance impedance and alternator voltage load testing' },
          { name: 'Wheel Rotation', desc: 'Cross-pattern rotation to ensure uniform tread wear and longer tyre life' },
        ];
      case 'wash':
        return [
          { name: 'Exterior Car Wash', desc: 'High-pressure underbody wash and scratch-free microfiber shampoo clean' },
          { name: 'Interior Cleaning', desc: 'Dashboard UV protection dress, floor carpet and upholstery vacuuming' },
          { name: 'Foam Wash', desc: 'Snow foam shampoo soak for deep dirt lift and lustrous gloss finish' },
          { name: 'Full Body Polish', desc: 'Machine buffing with carnauba wax to remove minor swirl marks' },
          { name: 'Interior Deep Cleaning', desc: 'Steam sterilization, roof lining scrub and odor removal treatment' },
          { name: 'Ceramic Coating', desc: '9H nano-ceramic protective shield against rain, sun and chemical etching' },
          { name: 'Paint Protection', desc: 'Polyurethane clear PPF film installation on high-impact panels' },
          { name: 'Headlight Restoration', desc: 'UV oxidation removal, multi-stage wet sand and clearcoat restoration' },
        ];
      case 'electrical':
        return [
          { name: 'Computerized Scanning', desc: 'OBD-II comprehensive electronic vehicle scan and diagnostic trouble code read' },
          { name: 'ECU Diagnosis', desc: 'Engine control module parameter verification and sensor response checks' },
          { name: 'Wiring Repair', desc: 'Harness short-circuit tracing, relay testing and connector crimping' },
          { name: 'Sensor Repair', desc: 'O2, MAF, throttle position and ABS wheel speed sensor troubleshooting' },
          { name: 'Headlight Repair', desc: 'Bulb upgrades, beam leveling motor fix and fog lamp assembly repair' },
          { name: 'Alternator Repair', desc: 'Rectifier diode, voltage regulator and stator coil rebuild' },
          { name: 'Starter Motor Repair', desc: 'Solenoid switch and armature carbon brush overhaul' },
        ];
      default:
        return [
          { name: 'Denting & Painting', desc: 'Dust-free paint booth baking with automated OEM computerized color match' },
          { name: 'Windshield Replacement', desc: 'Laminated safety glass replacement with leak-proof urethane sealant' },
          { name: 'Glass Repair', desc: 'Resin injection for bullseye stone-chip windshield damage prevention' },
          { name: 'Car Insurance Claim Assistance', desc: 'Cashless claims processing and tie-up surveyor documentation support' },
          { name: 'Roadside Assistance', desc: '24/7 on-call towing, emergency jump-start and flat tyre rescue' },
          { name: 'Pickup & Drop Service', desc: 'Convenient doorstep vehicle collection and sanitized delivery' },
          { name: 'Pre-Purchase Car Inspection', desc: '150-point technical health audit before buying a used vehicle' },
        ];
    }
  };

  const services = getCategoryServices();

  // Find dynamic price from MongoDB ServicePackages collection if available
  const getServicePrice = (serviceName) => {
    const found = dbPackages.find(
      (p) => p.name && p.name.toLowerCase().trim() === serviceName.toLowerCase().trim()
    );
    if (found && found.basePrice) {
      return `₹${found.basePrice.toLocaleString('en-IN')}`;
    }
    // Return custom quote label if not explicitly fixed in database
    return 'Custom Estimate';
  };

  const handleBookService = (serviceName) => {
    if (onSelectService) {
      onSelectService(serviceName);
    } else {
      const el = document.querySelector('#book-service');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section id="services" className="public-services-section">
      <div className="public-container">
        {/* Section Header */}
        <div className="section-header text-center">
          <div className="section-badge">
            <Wrench size={13} color="#38bdf8" />
            <span>Comprehensive Multi-Brand Catalog</span>
          </div>
          <h2 className="section-title">
            Our Professional <span style={{ color: '#38bdf8' }}>Car Care Services</span>
          </h2>
          <p className="section-subtitle">
            From routine maintenance and multi-point health checkups to advanced mechanical rebuilds and computerized diagnostics.
          </p>
        </div>

        {/* Category Tabs */}
        <div className="services-category-tabs">
          {SERVICE_CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            const isActive = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                className={`service-tab-btn ${isActive ? 'active' : ''}`}
                onClick={() => setActiveCategory(cat.id)}
              >
                <Icon size={16} />
                <span>{cat.name}</span>
              </button>
            );
          })}
        </div>

        {/* Services Cards Grid */}
        <div className="services-grid">
          {services.map((item, index) => {
            const price = getServicePrice(item.name);
            return (
              <div key={index} className="service-card">
                <div className="service-card-header">
                  <div className="service-icon-wrap">
                    <Wrench size={18} color="#38bdf8" />
                  </div>
                  <div className="service-price-tag">
                    {price}
                  </div>
                </div>

                <h3 className="service-card-title">{item.name}</h3>
                <p className="service-card-desc">{item.desc}</p>

                <div className="service-card-features">
                  <div className="feature-pill">
                    <Check size={12} color="#10b981" />
                    <span>Genuine OEM Parts</span>
                  </div>
                  <div className="feature-pill">
                    <ShieldCheck size={12} color="#38bdf8" />
                    <span>Warranty Included</span>
                  </div>
                </div>

                <div className="service-card-footer">
                  <button
                    className="btn btn-primary service-book-btn"
                    onClick={() => handleBookService(item.name)}
                  >
                    <span>Book Now</span>
                    <ArrowRight size={14} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
