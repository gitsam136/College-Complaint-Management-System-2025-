const jwt = require('jsonwebtoken');
const token = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjY5MDc4MWI2ZWJlOTRlNDAyOTdhYjQzNyIsImlhdCI6MTc2MjEwMDM5Mn0.Fu_14oamMOlfG4OBpKu-FgdvZMqnIW3bDOSgu0FrxFo';
const decoded = jwt.verify(token, 'your-secret-key');
console.log('Decoded:', decoded);
