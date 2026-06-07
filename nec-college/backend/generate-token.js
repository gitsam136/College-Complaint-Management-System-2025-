const jwt = require('jsonwebtoken');
const token = jwt.sign({ id: '690781b6ebe94e40297ab437' }, process.env.JWT_SECRET || 'your-secret-key');
console.log('Token:', token);
