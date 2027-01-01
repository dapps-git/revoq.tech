const dotenv = require('dotenv');
const Service = require('./models/Service');
const connectDB = require('./config/db');

dotenv.config();

const coreServices = [
  {
    title: 'Digital Marketing',
    slug: 'digital-marketing',
    desc: 'Performance-driven SEO, Google & Meta Ads, and lead generation tailored for Dubai & GCC markets.',
    image: '/images/1460925895917-afdab827c52f.jpg',
    detailedContent:
      'We help businesses across Dubai, the UAE, and the wider GCC scale qualified leads and revenue through data-backed SEO, paid search, social media marketing, and high-intent conversion campaigns.',
    contentSections: [
      { heading: 'Search Engine Optimisation (SEO)', body: 'Technical, on-page, and authority SEO built for competitive UAE & GCC search terms.' },
      { heading: 'Google Ads Management', body: 'High-intent Search, Shopping, and Performance Max campaigns with strict ROAS tracking.' },
      { heading: 'Meta Ads Management', body: 'Full-funnel Instagram & Facebook ad creatives and audience targeting across the GCC.' },
      { heading: 'Social Media Marketing', body: 'Consistent brand storytelling, content calendars, and community growth.' },
      { heading: 'Local SEO', body: 'Google Business Profile optimisation and local map-pack visibility across Dubai & Emirates.' },
      { heading: 'Lead Generation', body: 'Landing funnels and CRM-connected lead capture engineered for sales teams.' },
    ],
    seoTitle: 'Digital Marketing Agency in Dubai & GCC | Revoq Technologies',
    metaDescription: 'SEO, Google Ads, Meta Ads, Social Media Marketing, Local SEO and Lead Generation for Dubai & GCC businesses.',
  },
  {
    title: 'Website Development',
    slug: 'website-development',
    desc: 'High-speed business websites, e-commerce stores, Shopify, WordPress, and custom web platforms.',
    image: '/images/1551288049-bebda4e38f71.jpg',
    detailedContent:
      'From bespoke Next.js corporate platforms to high-converting Shopify and WordPress stores, we build fast, bilingual-ready websites engineered for Dubai and GCC audiences.',
    contentSections: [
      { heading: 'Business Website Development', body: 'Credible, fast-loading company websites designed to win enterprise trust.' },
      { heading: 'E-commerce Development', body: 'Conversion-focused online stores with GCC payment gateways and multi-currency support.' },
      { heading: 'WordPress Development', body: 'Custom themes, clean ACF/block architectures, and hardened security.' },
      { heading: 'Shopify Development', body: 'Custom storefronts, theme engineering, and app integrations for D2C brands.' },
      { heading: 'Custom Web Development', body: 'Hand-coded React / Next.js platforms built from scratch around your brand.' },
      { heading: 'Website Maintenance', body: 'Ongoing uptime monitoring, speed optimisation, backups, and security updates.' },
    ],
    seoTitle: 'Website Development in Dubai & GCC | Revoq Technologies',
    metaDescription: 'Business websites, E-commerce, WordPress, Shopify, Custom Web Development and Maintenance for Dubai & GCC.',
  },
  {
    title: 'Software Development',
    slug: 'software-development',
    desc: 'Custom ERP, CRM, business management systems, mobile apps, and scalable web applications.',
    image: '/images/1556742049-0cfed4f6a45d.jpg',
    detailedContent:
      'We architect and ship custom software, ERP/CRM platforms, and cross-platform mobile and web applications that streamline operations for growing teams across the UAE and GCC.',
    contentSections: [
      { heading: 'Custom Software Solutions', body: 'Tailored internal tools and customer-facing platforms built to your exact workflow.' },
      { heading: 'ERP Development', body: 'Unified inventory, finance, procurement, and multi-branch operations systems.' },
      { heading: 'CRM Development', body: 'Pipeline tracking, automated follow-ups, and team performance dashboards.' },
      { heading: 'Business Management Software', body: 'End-to-end operational portals for bookings, billing, and reporting.' },
      { heading: 'Mobile App Development', body: 'iOS and Android applications with smooth UX and real-time backend sync.' },
      { heading: 'Web Applications', body: 'Secure, role-based SaaS and cloud web apps built for scale.' },
    ],
    seoTitle: 'Software Development in Dubai & GCC | Revoq Technologies',
    metaDescription: 'Custom Software, ERP, CRM, Business Management Software, Mobile Apps and Web Applications in Dubai & GCC.',
  },
  {
    title: 'Branding & Creative Design',
    slug: 'branding-creative-design',
    desc: 'Distinctive logos, brand identities, social creatives, brochures, and packaging design.',
    image: '/images/1497366216548-37526070297c.jpg',
    detailedContent:
      'We craft memorable visual identities and marketing collateral that help ambitious brands stand out across Dubai and GCC retail, corporate, and digital touchpoints.',
    contentSections: [
      { heading: 'Logo Design', body: 'Timeless, versatile brand marks engineered for print, signage, and digital.' },
      { heading: 'Brand Identity', body: 'Complete visual systems including typography, color palettes, and brand guidelines.' },
      { heading: 'Graphic Design', body: 'High-impact visuals for campaigns, events, pitch decks, and digital ads.' },
      { heading: 'Social Media Creatives', body: 'Scroll-stopping post templates, carousels, and ad creatives.' },
      { heading: 'Brochure & Catalogue Design', body: 'Print-ready and interactive digital catalogues for B2B and retail teams.' },
      { heading: 'Packaging Design', body: 'Shelf-ready product packaging and dielines tailored for retail launch.' },
    ],
    seoTitle: 'Branding & Creative Design in Dubai & GCC | Revoq Technologies',
    metaDescription: 'Logo Design, Brand Identity, Graphic Design, Social Media Creatives, Brochures and Packaging in Dubai & GCC.',
  },
  {
    title: 'Video Production',
    slug: 'video-production',
    desc: 'Promotional films, social reels, AI video production, product showcases, and corporate videos.',
    image: '/images/1519389950473-47ba0277781c.jpg',
    detailedContent:
      'From high-energy Instagram Reels and product explainers to AI-assisted video production and corporate films, we produce visual stories built to capture attention and convert.',
    contentSections: [
      { heading: 'Promotional Videos', body: 'Campaign-ready brand and offer videos built for ads and landing pages.' },
      { heading: 'Social Media Reels', body: 'Fast-paced vertical edits optimised for Instagram, TikTok, and YouTube Shorts.' },
      { heading: 'Video Editing', body: 'Clean pacing, color grading, motion graphics, and sound design.' },
      { heading: 'AI Video Production', body: 'Next-generation AI-assisted visual storytelling for rapid campaign output.' },
      { heading: 'Product Videos', body: 'Crisp feature highlights and studio-style product showcases.' },
      { heading: 'Corporate Videos', body: 'Company profiles, leadership interviews, and event coverage.' },
    ],
    seoTitle: 'Video Production in Dubai & GCC | Revoq Technologies',
    metaDescription: 'Promotional Videos, Social Media Reels, Video Editing, AI Video Production, Product and Corporate Videos.',
  },
  {
    title: 'AI & Automation',
    slug: 'ai-automation',
    desc: 'AI agents, WhatsApp & web chatbots, workflow automation, and intelligent system integrations.',
    image: '/images/1517694712202-14dd9538aa97.jpg',
    detailedContent:
      'We deploy practical AI agents, automated workflows, and connected business systems that cut manual overhead and deliver instant 24/7 customer experiences across Dubai and the GCC.',
    contentSections: [
      { heading: 'AI Agent Development', body: 'Autonomous task-executing agents connected to your knowledge base and APIs.' },
      { heading: 'Business Process Automation', body: 'Eliminate repetitive manual data entry, approvals, and reporting.' },
      { heading: 'AI Chatbots', body: 'Bilingual English & Arabic WhatsApp and website assistants for 24/7 lead capture.' },
      { heading: 'Workflow Automation', body: 'Seamless triggers across CRM, email, billing, and team notifications.' },
      { heading: 'AI-powered Creative Solutions', body: 'Scalable AI-assisted content, visual, and campaign production pipelines.' },
      { heading: 'System Integration', body: 'Reliable API bridges connecting your ERP, CRM, storefront, and analytics.' },
    ],
    seoTitle: 'AI & Automation Solutions in Dubai & GCC | Revoq Technologies',
    metaDescription: 'AI Agents, Business Process Automation, AI Chatbots, Workflow Automation and System Integration in Dubai & GCC.',
  },
];

const seedServices = async () => {
  try {
    await connectDB();

    // Remove legacy template slugs so the 6 core services stay clean
    await Service.deleteMany({
      slug: {
        $in: [
          'custom-websites',
          'dynamic-websites',
          'ecommerce-websites',
          'corporate-websites',
          'landing-pages',
        ],
      },
    });

    for (const svc of coreServices) {
      await Service.findOneAndUpdate(
        { slug: svc.slug },
        { $set: svc },
        { upsert: true, returnDocument: 'after' }
      );
    }

    const count = await Service.countDocuments();
    console.log(`Services in MongoDB: ${count}`);
    process.exit(0);
  } catch (err) {
    console.error('Seed services error:', err.message);
    process.exit(1);
  }
};

seedServices();
