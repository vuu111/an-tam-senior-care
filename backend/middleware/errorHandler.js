const errorHandler = (err, req, res, next) => {
  console.error('[API Error]', err.message);

  if (err.name === 'ValidationError') {
    const details = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({
      success: false,
      message: details[0] || 'Dữ liệu đầu vào không hợp lệ',
      errors: details,
    });
  }

  if (err.name === 'CastError') {
    return res.status(400).json({
      success: false,
      message: 'Mã định danh (ID) không hợp lệ',
    });
  }

  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern || {})[0] || 'dữ liệu';
    return res.status(409).json({
      success: false,
      message: `Giá trị ${field} đã tồn tại trong hệ thống`,
    });
  }

  const statusCode = err.statusCode || 500;
  return res.status(statusCode).json({
    success: false,
    message: err.message || 'Lỗi máy chủ nội bộ',
  });
};

const notFound = (req, res) => {
  res.status(404).json({
    success: false,
    message: `Không tìm thấy đường dẫn API: ${req.method} ${req.originalUrl}`,
  });
};

module.exports = { errorHandler, notFound };
