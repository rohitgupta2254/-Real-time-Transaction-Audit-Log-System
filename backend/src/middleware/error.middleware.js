const errorHandler = (err, req, res, next) => {
    console.error('Error:', err);
    
    // Default error
    let statusCode = err.statusCode || 500;
    let message = err.message || 'Internal Server Error';
    let errors = null;

    // Handle specific error types
    if (err.name === 'SequelizeValidationError') {
        statusCode = 400;
        message = 'Validation Error';
        errors = err.errors.map(error => ({
            field: error.path,
            message: error.message
        }));
    } else if (err.name === 'SequelizeUniqueConstraintError') {
        statusCode = 409;
        message = 'Duplicate entry';
        errors = err.errors.map(error => ({
            field: error.path,
            message: `${error.path} already exists`
        }));
    } else if (err.name === 'SequelizeDatabaseError') {
        statusCode = 400;
        message = 'Database error';
    }

    // Send error response
    res.status(statusCode).json({
        success: false,
        message: message,
        ...(errors && { errors }),
        ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
    });
};

module.exports = { errorHandler };