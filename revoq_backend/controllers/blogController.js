const Blog = require('../models/Blog');

// @desc    Get all blogs
// @route   GET /api/blogs
const getBlogs = async (req, res) => {
  try {
    const blogs = await Blog.find({}).sort({ createdAt: -1 });
    res.json(blogs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get single blog by slug
// @route   GET /api/blogs/:slug
const getBlogBySlug = async (req, res) => {
  try {
    const blog = await Blog.findOne({ slug: req.params.slug });
    if (blog) {
      res.json(blog);
    } else {
      res.status(404).json({ message: 'Blog not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create a blog
// @route   POST /api/blogs
const createBlog = async (req, res) => {
  try {
    const {
      title,
      titleAr,
      slug,
      excerpt,
      excerptAr,
      content,
      contentAr,
      image,
      author,
      category,
      categoryAr,
      tags,
      status,
      publishDate,
      showOnHomepage,
      isFeatured,
      seoTitle,
      metaDescription,
      focusKeyword,
      secondaryKeywords,
      imageAlt,
      canonicalUrl,
      ogImage,
      internalLinks,
      externalLinks,
      relatedBlogSlugs,
      includeInSitemap,
      enableArticleSchema,
    } = req.body;

    const blog = new Blog({
      title,
      titleAr,
      slug,
      excerpt,
      excerptAr,
      content,
      contentAr,
      image,
      author,
      category,
      categoryAr,
      tags,
      status: status || 'Published',
      publishDate,
      showOnHomepage: showOnHomepage !== undefined ? showOnHomepage : true,
      isFeatured: isFeatured !== undefined ? isFeatured : false,
      seoTitle,
      metaDescription,
      focusKeyword,
      secondaryKeywords,
      imageAlt,
      canonicalUrl,
      ogImage,
      internalLinks,
      externalLinks,
      relatedBlogSlugs,
      includeInSitemap,
      enableArticleSchema,
    });

    const createdBlog = await blog.save();
    res.status(201).json(createdBlog);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Update a blog
// @route   PUT /api/blogs/:id
const updateBlog = async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);
    if (blog) {
      const fields = [
        'title',
        'titleAr',
        'slug',
        'excerpt',
        'excerptAr',
        'content',
        'contentAr',
        'image',
        'author',
        'category',
        'categoryAr',
        'tags',
        'status',
        'publishDate',
        'showOnHomepage',
        'isFeatured',
        'seoTitle',
        'metaDescription',
        'focusKeyword',
        'secondaryKeywords',
        'imageAlt',
        'canonicalUrl',
        'ogImage',
        'internalLinks',
        'externalLinks',
        'relatedBlogSlugs',
        'includeInSitemap',
        'enableArticleSchema',
      ];

      fields.forEach((field) => {
        if (req.body[field] !== undefined) {
          blog[field] = req.body[field];
        }
      });

      const updatedBlog = await blog.save();
      res.json(updatedBlog);
    } else {
      res.status(404).json({ message: 'Blog not found' });
    }
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Delete a blog
// @route   DELETE /api/blogs/:id
const deleteBlog = async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);
    if (blog) {
      await blog.deleteOne();
      res.json({ message: 'Blog removed' });
    } else {
      res.status(404).json({ message: 'Blog not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getBlogs,
  getBlogBySlug,
  createBlog,
  updateBlog,
  deleteBlog,
};
