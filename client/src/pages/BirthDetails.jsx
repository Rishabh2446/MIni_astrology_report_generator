import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiRequest } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import {
  getTodayInputValue,
  initialBirthDetails,
  validateBirthDetailsField,
  validateBirthDetailsForm
} from '../utils/birthDetailsValidation.js';

export default function BirthDetails() {
  const navigate = useNavigate();
  const { token, user } = useAuth();
  const [formData, setFormData] = useState(initialBirthDetails);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [message, setMessage] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [loadingDetails, setLoadingDetails] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const today = getTodayInputValue();

  useEffect(() => {
    let ignore = false;

    async function loadBirthDetails() {
      try {
        const data = await apiRequest('/api/birth-details', { token });

        if (ignore) return;

        if (data.birthDetails) {
          setFormData({
            fullName: data.birthDetails.fullName || '',
            dateOfBirth: data.birthDetails.dateOfBirth || '',
            timeOfBirth: data.birthDetails.timeOfBirth || '',
            placeOfBirth: data.birthDetails.placeOfBirth || ''
          });
        } else {
          setFormData((current) => ({ ...current, fullName: current.fullName || user?.name || '' }));
        }
      } catch (error) {
        if (!ignore) {
          setSubmitError('Unable to load saved birth details. You can still submit the form.');
        }
      } finally {
        if (!ignore) {
          setLoadingDetails(false);
        }
      }
    }

    if (token) {
      loadBirthDetails();
    }

    return () => {
      ignore = true;
    };
  }, [token, user?.name]);

  function handleChange(event) {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
    setMessage('');
    setSubmitError('');

    if (touched[name]) {
      setErrors((current) => ({ ...current, [name]: validateBirthDetailsField(name, value) }));
    }
  }

  function handleBlur(event) {
    const { name, value } = event.target;
    setTouched((current) => ({ ...current, [name]: true }));
    setErrors((current) => ({ ...current, [name]: validateBirthDetailsField(name, value) }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage('');
    setSubmitError('');

    const validationErrors = validateBirthDetailsForm(formData);
    setTouched({ fullName: true, dateOfBirth: true, timeOfBirth: true, placeOfBirth: true });
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      setSubmitError('Please correct the highlighted fields.');
      return;
    }

    setSubmitting(true);

    try {
      const data = await apiRequest('/api/birth-details', {
        method: 'PUT',
        body: formData,
        token
      });

      setMessage(`${data.message} Opening your report page...`);
      window.setTimeout(() => navigate('/report'), 500);
    } catch (error) {
      if (error.errors) {
        setErrors((current) => ({ ...current, ...error.errors }));
      }
      setSubmitError(error.message);
    } finally {
      setSubmitting(false);
    }
  }

  function renderFieldError(name) {
    const hasError = Boolean(touched[name] && errors[name]);

    return (
      <span className={hasError ? 'field-error' : 'field-error field-error-hidden'} id={`${name}-error`}>
        {hasError ? errors[name] : '\u00a0'}
      </span>
    );
  }

  function inputClassName(name) {
    return touched[name] && errors[name] ? 'input-error' : '';
  }

  if (loadingDetails) {
    return <div className="page-center muted">Loading birth details...</div>;
  }

  return (
    <section className="form-page">
      <div className="section-heading">
        <p className="eyebrow">Protected area</p>
        <h1>Enter birth details</h1>
        <p className="muted">These details will be saved securely and used to generate your astrology report.</p>
      </div>

      <form className="card details-form" onSubmit={handleSubmit} noValidate>
        {message && <div className="alert alert-success">{message}</div>}
        {submitError && <div className="alert alert-error">{submitError}</div>}

        <label>
          Full Name
          <input
            type="text"
            name="fullName"
            value={formData.fullName}
            onChange={handleChange}
            onBlur={handleBlur}
            placeholder="Your full name"
            maxLength="100"
            autoComplete="name"
            className={inputClassName('fullName')}
            aria-invalid={Boolean(touched.fullName && errors.fullName)}
            aria-describedby={touched.fullName && errors.fullName ? 'fullName-error' : undefined}
            required
          />
          {renderFieldError('fullName')}
        </label>

        <label>
          Date of Birth
          <input
            type="date"
            name="dateOfBirth"
            value={formData.dateOfBirth}
            onChange={handleChange}
            onBlur={handleBlur}
            max={today}
            className={inputClassName('dateOfBirth')}
            aria-invalid={Boolean(touched.dateOfBirth && errors.dateOfBirth)}
            aria-describedby={touched.dateOfBirth && errors.dateOfBirth ? 'dateOfBirth-error' : undefined}
            required
          />
          {renderFieldError('dateOfBirth')}
        </label>

        <label>
          Time of Birth
          <input
            type="time"
            name="timeOfBirth"
            value={formData.timeOfBirth}
            onChange={handleChange}
            onBlur={handleBlur}
            step="60"
            className={inputClassName('timeOfBirth')}
            aria-invalid={Boolean(touched.timeOfBirth && errors.timeOfBirth)}
            aria-describedby={touched.timeOfBirth && errors.timeOfBirth ? 'timeOfBirth-error' : undefined}
            required
          />
          {renderFieldError('timeOfBirth')}
        </label>

        <label>
          Place of Birth
          <input
            type="text"
            name="placeOfBirth"
            value={formData.placeOfBirth}
            onChange={handleChange}
            onBlur={handleBlur}
            placeholder="City, Country"
            maxLength="120"
            autoComplete="address-level2"
            className={inputClassName('placeOfBirth')}
            aria-invalid={Boolean(touched.placeOfBirth && errors.placeOfBirth)}
            aria-describedby={touched.placeOfBirth && errors.placeOfBirth ? 'placeOfBirth-error' : undefined}
            required
          />
          {renderFieldError('placeOfBirth')}
        </label>

        <button className="button" type="submit" disabled={submitting}>
          {submitting ? 'Saving details...' : 'Save and continue'}
        </button>
      </form>
    </section>
  );
}
