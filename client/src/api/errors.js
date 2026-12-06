export function errorMessage(error, fallback = 'Something went wrong. Please try again.') {
  return error.response?.data?.message || fallback;
}

export function applyValidationErrors(error, setError) {
  const errors = error.response?.data?.errors || [];
  errors.forEach((item) => {
    if (item.field) {
      setError(item.field, { type: 'server', message: item.message });
    }
  });
  return errors.length > 0;
}
