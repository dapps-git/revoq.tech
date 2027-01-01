const Service = require('../models/Service');

// @desc    Get all services
// @route   GET /api/services
const getServices = async (req, res) => {
  try {
    const services = await Service.find({}).populate('parentService', 'title slug');
    res.json(services);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get single service by slug (with subServices)
// @route   GET /api/services/:slug
const getServiceBySlug = async (req, res) => {
  try {
    const service = await Service.findOne({ slug: req.params.slug }).populate(
      'parentService',
      'title slug'
    );
    if (service) {
      const subServices = await Service.find({ parentService: service._id });
      res.json({ ...service.toObject(), subServices });
    } else {
      res.status(404).json({ message: 'Service not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create a service
// @route   POST /api/services
const createService = async (req, res) => {
  try {
    const {
      title,
      slug,
      desc,
      icon,
      detailedContent,
      image,
      contentSections,
      faqs,
      parentService,
      seoTitle,
      metaDescription,
    } = req.body;
    const normalizedSlug = (slug || title || '')
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9-]+/g, '-')
      .replace(/(^-|-$)+/g, '');
    const service = new Service({
      title,
      slug: normalizedSlug,
      desc,
      icon,
      detailedContent,
      image,
      contentSections: Array.isArray(contentSections) ? contentSections : [],
      faqs: Array.isArray(faqs) ? faqs : [],
      parentService: parentService || null,
      seoTitle,
      metaDescription,
    });
    const createdService = await service.save();
    res.status(201).json(createdService);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Update a service
// @route   PUT /api/services/:id
const updateService = async (req, res) => {
  try {
    const service = await Service.findById(req.params.id);
    if (service) {
      service.title = req.body.title || service.title;
      if (req.body.slug) {
        service.slug = req.body.slug
          .toLowerCase()
          .trim()
          .replace(/[^a-z0-9-]+/g, '-')
          .replace(/(^-|-$)+/g, '');
      }
      service.desc = req.body.desc || service.desc;
      service.icon = req.body.icon || service.icon;
      service.detailedContent = req.body.detailedContent || service.detailedContent;
      service.image = req.body.image || service.image;
      if (Array.isArray(req.body.contentSections)) {
        service.contentSections = req.body.contentSections;
      }
      if (Array.isArray(req.body.faqs)) {
        service.faqs = req.body.faqs;
      }
      if (req.body.parentService !== undefined) {
        service.parentService = req.body.parentService || null;
      }
      if (req.body.seoTitle !== undefined) service.seoTitle = req.body.seoTitle;
      if (req.body.metaDescription !== undefined) service.metaDescription = req.body.metaDescription;

      const updatedService = await service.save();
      res.json(updatedService);
    } else {
      res.status(404).json({ message: 'Service not found' });
    }
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Delete a service
// @route   DELETE /api/services/:id
const deleteService = async (req, res) => {
  try {
    const service = await Service.findById(req.params.id);
    if (service) {
      await service.deleteOne();
      res.json({ message: 'Service removed' });
    } else {
      res.status(404).json({ message: 'Service not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const DEFAULT_SERVICES_CATALOG = [
  {
    title: 'Digital Marketing',
    slug: 'digital-marketing',
    icon: 'Megaphone',
    desc: 'Performance-driven digital marketing strategies to grow traffic, leads, and revenue.',
    seoTitle: 'Digital Marketing Services in Kerala | CrevionAds',
    metaDescription: 'Full-service digital marketing by CrevionAds: SEO, Google Ads, Meta Ads, Social Media Marketing, Local SEO, and Lead Generation.',
    inner: [
      { title: 'Search Engine Optimisation (SEO)', slug: 'search-engine-optimisation-seo' },
      { title: 'Google Ads Management', slug: 'google-ads-management' },
      { title: 'Meta Ads Management', slug: 'meta-ads-management' },
      { title: 'Social Media Marketing', slug: 'social-media-marketing' },
      { title: 'Local SEO', slug: 'local-seo' },
      { title: 'Lead Generation', slug: 'lead-generation' },
    ],
  },
  {
    title: 'Website Development',
    slug: 'website-development',
    icon: 'Globe',
    desc: 'Fast, responsive, conversion-focused websites built for modern businesses.',
    seoTitle: 'Website Development Agency in Kerala | CrevionAds',
    metaDescription: 'Business websites, e-commerce, WordPress, Shopify, custom web development, and website maintenance by CrevionAds.',
    inner: [
      { title: 'Business Website Development', slug: 'business-website-development' },
      { title: 'E-commerce Development', slug: 'ecommerce-development' },
      { title: 'WordPress Development', slug: 'wordpress-development' },
      { title: 'Shopify Development', slug: 'shopify-development' },
      { title: 'Custom Web Development', slug: 'custom-web-development' },
      { title: 'Website Maintenance', slug: 'website-maintenance' },
    ],
  },
  {
    title: 'Software Development',
    slug: 'software-development',
    icon: 'Database',
    desc: 'Scalable custom software, ERP, CRM, mobile apps, and web applications.',
    seoTitle: 'Custom Software & App Development | CrevionAds',
    metaDescription: 'Custom software solutions, ERP, CRM, business management software, mobile apps, and web applications by CrevionAds.',
    inner: [
      { title: 'Custom Software Solutions', slug: 'custom-software-solutions' },
      { title: 'ERP Development', slug: 'erp-development' },
      { title: 'CRM Development', slug: 'crm-development' },
      { title: 'Business Management Software', slug: 'business-management-software' },
      { title: 'Mobile App Development', slug: 'mobile-app-development' },
      { title: 'Web Applications', slug: 'web-applications' },
    ],
  },
  {
    title: 'Branding & Creative Design',
    slug: 'branding-creative-design',
    icon: 'Palette',
    desc: 'Distinctive brand identities, logos, creatives, brochures, and packaging design.',
    seoTitle: 'Branding & Creative Design Agency | CrevionAds',
    metaDescription: 'Logo design, brand identity, graphic design, social media creatives, brochure & catalogue design, and packaging design.',
    inner: [
      { title: 'Logo Design', slug: 'logo-design' },
      { title: 'Brand Identity', slug: 'brand-identity' },
      { title: 'Graphic Design', slug: 'graphic-design' },
      { title: 'Social Media Creatives', slug: 'social-media-creatives' },
      { title: 'Brochure & Catalogue Design', slug: 'brochure-catalogue-design' },
      { title: 'Packaging Design', slug: 'packaging-design' },
    ],
  },
  {
    title: 'Video Production',
    slug: 'video-production',
    icon: 'Video',
    desc: 'High-impact promotional, product, corporate, and AI-powered video production.',
    seoTitle: 'Video Production & Reels Agency | CrevionAds',
    metaDescription: 'Promotional videos, social media reels, video editing, AI video production, product videos, and corporate videos by CrevionAds.',
    inner: [
      { title: 'Promotional Videos', slug: 'promotional-videos' },
      { title: 'Social Media Reels', slug: 'social-media-reels' },
      { title: 'Video Editing', slug: 'video-editing' },
      { title: 'AI Video Production', slug: 'ai-video-production' },
      { title: 'Product Videos', slug: 'product-videos' },
      { title: 'Corporate Videos', slug: 'corporate-videos' },
    ],
  },
  {
    title: 'AI & Automation',
    slug: 'ai-automation',
    icon: 'Bot',
    desc: 'Intelligent AI agents, chatbots, workflow automation, and system integrations.',
    seoTitle: 'AI & Business Automation Solutions | CrevionAds',
    metaDescription: 'AI agent development, business process automation, AI chatbots, workflow automation, and system integration by CrevionAds.',
    inner: [
      { title: 'AI Agent Development', slug: 'ai-agent-development' },
      { title: 'Business Process Automation', slug: 'business-process-automation' },
      { title: 'AI Chatbots', slug: 'ai-chatbots' },
      { title: 'Workflow Automation', slug: 'workflow-automation' },
      { title: 'AI-powered Creative Solutions', slug: 'ai-powered-creative-solutions' },
      { title: 'System Integration', slug: 'system-integration' },
    ],
  },
];

// @desc    Seed default 6 main services & 36 inner services (non-destructive)
// @route   POST /api/services/seed
const seedServicesCatalog = async (req, res) => {
  try {
    let createdCount = 0;

    for (const main of DEFAULT_SERVICES_CATALOG) {
      let parent = await Service.findOne({
        $or: [{ slug: main.slug }, { title: main.title }],
      });

      if (!parent) {
        parent = await Service.create({
          title: main.title,
          slug: main.slug,
          desc: main.desc,
          icon: main.icon,
          seoTitle: main.seoTitle,
          metaDescription: main.metaDescription,
          parentService: null,
        });
        createdCount++;
      }

      for (const sub of main.inner) {
        const existingSub = await Service.findOne({
          $or: [{ slug: sub.slug }, { title: sub.title }],
        });
        if (!existingSub) {
          await Service.create({
            title: sub.title,
            slug: sub.slug,
            desc: `Explore our ${sub.title} solutions and client projects under ${main.title}.`,
            icon: main.icon,
            parentService: parent._id,
            seoTitle: `${sub.title} | ${main.title} | CrevionAds`,
            metaDescription: `Professional ${sub.title} services by CrevionAds. View our ${sub.title} projects and ${main.title.toLowerCase()} solutions.`,
          });
          createdCount++;
        } else if (!existingSub.parentService || String(existingSub.parentService) !== String(parent._id)) {
          existingSub.parentService = parent._id;
          await existingSub.save();
        }
      }
    }

    res.json({ message: `Synced services catalog (${createdCount} added)`, createdCount });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getServices,
  getServiceBySlug,
  createService,
  updateService,
  deleteService,
  seedServicesCatalog,
};
