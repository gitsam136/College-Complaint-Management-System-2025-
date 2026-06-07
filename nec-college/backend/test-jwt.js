const jwt = require('jsonwebtoken');
const token = jwt.sign({ id: '690781b6ebe94e40297ab437' }, 'your-secret-key');
const decoded = jwt.verify(token, 'your-secret-key');
console.log('Decoded:', decoded);
