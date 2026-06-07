const jwt = require('jsonwebtoken');
require('dotenv').config();

const token = jwt.sign({ id: '6904479ad85c8d8b5ad70e0f' }, process.env.JWT_SECRET);
console.log('Token for student@nec.edu.in:', token);
