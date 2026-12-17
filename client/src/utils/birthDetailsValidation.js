export const initialBirthDetails = {
  fullName: '',
  dateOfBirth: '',
  timeOfBirth: '',
  placeOfBirth: ''
};

export function isRealDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));

  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}

export function getTodayInputValue() {
  const now = new Date();
  const localDate = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
  return localDate.toISOString().split('T')[0];
}

export function validateBirthDetailsField(name, value) {
  const trimmedValue = value.trim();

  if (name === 'fullName') {
    if (!trimmedValue) return 'Full Name is required.';
    if (trimmedValue.length < 2) return 'Full Name must be at least 2 characters.';
    if (trimmedValue.length > 100) return 'Full Name must be 100 characters or fewer.';
  }

  if (name === 'dateOfBirth') {
    if (!trimmedValue) return 'Date of Birth is required.';
    if (!isRealDate(trimmedValue)) return 'Enter a valid date in YYYY-MM-DD format.';
    if (trimmedValue > getTodayInputValue()) return 'Date of Birth cannot be in the future.';
  }

  if (name === 'timeOfBirth') {
    if (!trimmedValue) return 'Time of Birth is required.';
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(trimmedValue)) return 'Enter a valid time in HH:MM format.';
  }

  if (name === 'placeOfBirth') {
    if (!trimmedValue) return 'Place of Birth is required.';
    if (trimmedValue.length < 2) return 'Place of Birth must be at least 2 characters.';
    if (trimmedValue.length > 120) return 'Place of Birth must be 120 characters or fewer.';
  }

  return '';
}

export function validateBirthDetailsForm(formData) {
  return Object.entries(formData).reduce((errors, [name, value]) => {
    const message = validateBirthDetailsField(name, value);
    if (message) {
      errors[name] = message;
    }
    return errors;
  }, {});
}
