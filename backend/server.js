require('dotenv').config();
const app = require('./src/app');
const sequelize = require('./src/config/database');

const PORT = process.env.PORT || 5000;

// Test database connection
sequelize.authenticate()
    .then(() => {
        console.log('✅ Database connected successfully');
        
        // Sync database (in development)
        if (process.env.NODE_ENV === 'development') {
            sequelize.sync({ alter: true }).then(() => {
                console.log('✅ Database synced');
            });
        }
        
        // Start server
        app.listen(PORT, () => {
            console.log(`🚀 Server running on port ${PORT}`);
        });
    })
    .catch(err => {
        console.error('❌ Database connection failed:', err);
        process.exit(1);
    });

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
    console.error('❌ Unhandled Rejection:', err);
    process.exit(1);
});