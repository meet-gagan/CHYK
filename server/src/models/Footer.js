import mongoose from 'mongoose';

const footerSchema = new mongoose.Schema(
  {
    website: {
      type: String,
      enum: ['chinmaya', 'marathon'],
      default: 'chinmaya',
      index: true,
    },
    isEnabled: {
      type: Boolean,
      default: true,
    },
    disabledMessage: {
      type: String,
      default: '',
    },
    brand: {
      title: {
        type: String,
        default: 'ANTI-DRUG 2027',
      },
      description: {
        type: String,
        default:
          '"WE RISE. WE RUN. WE RESIST." — A youth-focused anti-drug movement inspiring health, strength, purpose, and clean living across Adoni.',
      },
      logoUrl: {
        type: String,
        default: '',
      },
    },
    organizedBy: {
      heading: {
        type: String,
        default: 'ORGANIZED BY:',
      },
      text: {
        type: String,
        default: 'Chinmaya Mission, Adoni & Chinmaya Yuva Kendra, Adoni',
      },
    },
    initiativeBy: {
      heading: {
        type: String,
        default: 'An Initiative By',
      },
      text: {
        type: String,
        default: 'CHINMAYA YUVA KENDRA, ADONI',
      },
    },
    connectWithUs: {
      heading: {
        type: String,
        default: 'CONNECT WITH US',
      },
      description: {
        type: String,
        default:
          'Stay connected with Chinmaya Mission, Adoni. Follow our official channels for daily updates, satsangs, and youth programs.',
      },
      socialLinks: [
        {
          platform: { type: String, required: true },
          label: { type: String, default: '' },
          url: { type: String, default: '' },
          enabled: { type: Boolean, default: true },
        },
      ],
    },
    quickNavigation: {
      heading: {
        type: String,
        default: 'QUICK NAVIGATION',
      },
      links: [
        {
          label: { type: String, required: true },
          url: { type: String, required: true },
          openInNewTab: { type: Boolean, default: false },
          enabled: { type: Boolean, default: true },
          displayOrder: { type: Number, default: 0 },
        },
      ],
    },
    contact: {
      heading: {
        type: String,
        default: 'LOCATION & CONTACT',
      },
      address: {
        line1: { type: String, default: 'Chinmaya Cultural Complex,' },
        line2: { type: String, default: 'Near Arts College Road,' },
        city: { type: String, default: 'Adoni' },
        pincode: { type: String, default: '518301.' },
        state: { type: String, default: 'Andhra Pradesh' },
        country: { type: String, default: 'India' },
      },
      phoneNumbers: [{ type: String }],
      emails: [{ type: String }],
      googleMapsUrl: { type: String, default: '' },
      whatsappNumber: { type: String, default: '' },
      websiteUrl: { type: String, default: '' },
    },
    pledge: {
      heading: {
        type: String,
        default: 'Our Motto',
      },
      title: {
        type: String,
        default: 'TO GIVE MAXIMUM HAPPINESS',
      },
      description: {
        type: String,
        default:
          '"To give maximum happiness to the maximum number of people for the maximum time is our motto." — Pujya Gurudev Swami Chinmayananda',
      },
    },
    bottomFooter: {
      copyrightText: {
        type: String,
        default: '© Chinmaya Mission, Adoni.',
      },
      privacyPolicy: {
        label: { type: String, default: 'Privacy Policy' },
        url: { type: String, default: '/privacy' },
      },
      termsConditions: {
        label: { type: String, default: 'Terms & Conditions' },
        url: { type: String, default: '/terms' },
      },
    },
    appearance: {
      backgroundColor: { type: String, default: '#0B2340' },
      textColor: { type: String, default: '#CBD5E1' },
      headingColor: { type: String, default: '#FFC107' },
      accentColor: { type: String, default: '#F4511E' },
      dividerColor: { type: String, default: 'rgba(255, 255, 255, 0.1)' },
      cardBackgroundColor: { type: String, default: 'rgba(255, 255, 255, 0.05)' },
      cardBorderColor: { type: String, default: 'rgba(255, 255, 255, 0.1)' },
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  { timestamps: true }
);

const Footer = mongoose.model('Footer', footerSchema);
export default Footer;
