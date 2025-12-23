require('dotenv').config();
const models = require('./src/models');

(async () => {
  try {
    const user = await models.User.findOne({ where: { email: 'admin@example.com' } });
    if (!user) {
      console.log('NOUSER');
      return;
    }

    const ok = await user.comparePassword('password123');
    console.log('comparePassword:', ok);
    console.log('hash:', user.password_hash);
  } catch (e) {
    console.error('ERR', e.message);
  } finally {
    process.exit();
  }
})();
