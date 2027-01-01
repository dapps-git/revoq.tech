const Work = require('../models/Work');

// @desc    Get all works
// @route   GET /api/works
const getWorks = async (req, res) => {
  try {
    const works = await Work.find({});
    res.json(works);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create a work
// @route   POST /api/works
const createWork = async (req, res) => {
  try {
    const { title, category, image, mobileImage, laptopImage, mockups, link, description } = req.body;
    const work = new Work({ title, category, image, mobileImage, laptopImage, mockups, link, description });
    const createdWork = await work.save();
    res.status(201).json(createdWork);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Update a work
// @route   PUT /api/works/:id
const updateWork = async (req, res) => {
  try {
    const work = await Work.findById(req.params.id);
    if (work) {
      work.title = req.body.title || work.title;
      work.category = req.body.category || work.category;
      work.image = req.body.image || work.image;
      work.mobileImage = req.body.mobileImage !== undefined ? req.body.mobileImage : work.mobileImage;
      work.laptopImage = req.body.laptopImage !== undefined ? req.body.laptopImage : work.laptopImage;
      work.mockups = req.body.mockups !== undefined ? req.body.mockups : work.mockups;
      work.link = req.body.link !== undefined ? req.body.link : work.link;
      work.description = req.body.description !== undefined ? req.body.description : work.description;

      const updatedWork = await work.save();
      res.json(updatedWork);
    } else {
      res.status(404).json({ message: 'Work not found' });
    }
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Delete a work
// @route   DELETE /api/works/:id
const deleteWork = async (req, res) => {
  try {
    const work = await Work.findById(req.params.id);
    if (work) {
      await work.deleteOne();
      res.json({ message: 'Work removed' });
    } else {
      res.status(404).json({ message: 'Work not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get work by ID
// @route   GET /api/works/:id
const getWorkById = async (req, res) => {
  try {
    const work = await Work.findById(req.params.id);
    if (work) {
      res.json(work);
    } else {
      res.status(404).json({ message: 'Work not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getWorks,
  getWorkById,
  createWork,
  updateWork,
  deleteWork,
};
