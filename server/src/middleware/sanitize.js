function sanitizeValue(value) {
  if (Array.isArray(value)) {
    for (let index = value.length - 1; index >= 0; index -= 1) {
      const item = value[index];
      if (item && typeof item === 'object') {
        sanitizeValue(item);
      }
    }
    return;
  }

  if (!value || typeof value !== 'object') {
    return;
  }

  for (const key of Object.keys(value)) {
    if (key.startsWith('$') || key.includes('.')) {
      delete value[key];
    } else if (value[key] && typeof value[key] === 'object') {
      sanitizeValue(value[key]);
    }
  }
}

export function sanitizeRequest(req, res, next) {
  sanitizeValue(req.body);
  sanitizeValue(req.query);
  sanitizeValue(req.params);
  next();
}
