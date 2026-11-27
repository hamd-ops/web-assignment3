const express = require('express');
const router = express.Router();
const Service = require('../models/service');

router.get('/', async (req, res, next) => {
  try {
    const services = await Service.find().sort({ serviceDate: -1 });
    res.render('Services/list', { title: 'Service History', services });
  } catch (error) {
    next(error);
  }
});

module.exports = router;