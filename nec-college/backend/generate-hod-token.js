const jwt = require('jsonwebtoken');
require('dotenv').config();

const token = jwt.sign({ id: '6903f928f431aebb38dc7d51' }, process.env.JWT_SECRET);
console.log('Token for csehod@nec.edu.in:', token);
