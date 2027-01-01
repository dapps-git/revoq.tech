const Job = require('../models/Job');

// @desc    Get all jobs
// @route   GET /api/jobs
const getJobs = async (req, res) => {
  try {
    const filter = req.query.active === 'true' ? { isActive: true } : {};
    const jobs = await Job.find(filter).sort({ createdAt: -1 });
    res.json(jobs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create a job opening
// @route   POST /api/jobs
const createJob = async (req, res) => {
  try {
    const { position, experience, workMode, description, isActive } = req.body;
    const job = new Job({
      position,
      experience,
      workMode: workMode || 'Onsite',
      description,
      isActive: isActive !== undefined ? isActive : true,
    });
    const createdJob = await job.save();
    res.status(201).json(createdJob);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Update a job opening
// @route   PUT /api/jobs/:id
const updateJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (job) {
      job.position = req.body.position ?? job.position;
      job.experience = req.body.experience ?? job.experience;
      job.workMode = req.body.workMode ?? job.workMode;
      job.description = req.body.description ?? job.description;
      if (req.body.isActive !== undefined) {
        job.isActive = req.body.isActive;
      }

      const updatedJob = await job.save();
      res.json(updatedJob);
    } else {
      res.status(404).json({ message: 'Job not found' });
    }
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Delete a job opening
// @route   DELETE /api/jobs/:id
const deleteJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (job) {
      await job.deleteOne();
      res.json({ message: 'Job removed' });
    } else {
      res.status(404).json({ message: 'Job not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getJobs,
  createJob,
  updateJob,
  deleteJob,
};

