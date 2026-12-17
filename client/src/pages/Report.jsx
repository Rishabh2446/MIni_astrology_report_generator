import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';

function formatDegree(planet) {
  if (planet.degreeText) return planet.degreeText;
  if (Number.isFinite(planet.degreeWithinSign)) return `${planet.degreeWithinSign.toFixed(2)}°`;
  return '—';
}

function formatOffset(report) {
  if (report.location.timezoneOffsetText) return report.location.timezoneOffsetText;
  if (Number.isFinite(report.location.timezoneOffsetHours)) return `UTC ${report.location.timezoneOffsetHours >= 0 ? '+' : ''}${report.location.timezoneOffsetHours}`;
  return '—';
}

export default function Report() {
  const { token, user } = useAuth();
  const [birthDetails, setBirthDetails] = useState(null);
  const [report, setReport] = useState(null);
  const [loadingDetails, setLoadingDetails] = useState(true);
  const [detailsError, setDetailsError] = useState('');
  const [reportLoading, setReportLoading] = useState(false);
  const [reportError, setReportError] = useState(null);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let ignore = false;

    async function loadReport() {
      setLoadingDetails(true);
      setDetailsError('');
      setReport(null);
      setReportError(null);
      setReportLoading(false);

      let details = null;

      try {
        const detailsData = await apiRequest('/api/birth-details', { token });
        details = detailsData.birthDetails;
        if (!ignore) {
          setBirthDetails(details);
        }
      } catch (error) {
        if (!ignore) {
          setDetailsError(error.message);
        }
      }

      if (!ignore) {
        setLoadingDetails(false);
      }

      if (!details || ignore) {
        return;
      }

      setReportLoading(true);

      try {
        const reportData = await apiRequest('/api/report', { token });
        if (!ignore) {
          setReport(reportData.report);
        }
      } catch (error) {
        if (!ignore) {
          setReportError({
            message: error.message,
            code: error.code,
            diagnostic: error.diagnostic
          });
        }
      } finally {
        if (!ignore) {
          setReportLoading(false);
        }
      }
    }

    if (token) {
      loadReport();
    }

    return () => {
      ignore = true;
    };
  }, [token, retryCount]);

  if (loadingDetails) {
    return <div className="page-center muted">Loading your birth details...</div>;
  }

  return (
    <section className="report-page">
      <div className="section-heading">
        <p className="eyebrow">Protected report</p>
        <h1>{user?.name}'s astrology report</h1>
        <p className="muted">Generated from your saved birth details using FreeAstrologyAPI.</p>
      </div>

      {detailsError && <div className="alert alert-error">{detailsError}</div>}

      {!detailsError && !birthDetails ? (
        <div className="card empty-state">
          <h2>No birth details yet</h2>
          <p className="muted">Enter your birth details before generating the report.</p>
          <Link className="button" to="/birth-details">
            Enter birth details
          </Link>
        </div>
      ) : null}

      {birthDetails ? (
        <div className="card report-card birth-input-card">
          <div className="report-header">
            <span className="planet">☉</span>
            <div>
              <h2>Birth details</h2>
              <p className="muted">These verified inputs were used for the astrology calculation.</p>
            </div>
          </div>
          <dl className="details-grid">
            <div>
              <dt>Full Name</dt>
              <dd>{birthDetails.fullName}</dd>
            </div>
            <div>
              <dt>Date of Birth</dt>
              <dd>{birthDetails.dateOfBirth}</dd>
            </div>
            <div>
              <dt>Time of Birth</dt>
              <dd>{birthDetails.timeOfBirth}</dd>
            </div>
            <div>
              <dt>Place of Birth</dt>
              <dd>{birthDetails.placeOfBirth}</dd>
            </div>
          </dl>
        </div>
      ) : null}

      {reportLoading ? (
        <div className="card loading-card">
          <span className="spinner" aria-hidden="true"></span>
          <div>
            <h2>Generating your report</h2>
            <p className="muted">Resolving your birth location, timezone, and planetary positions...</p>
          </div>
        </div>
      ) : null}

      {reportError && !reportLoading ? (
        <div className="card fallback-card">
          <h2>Report temporarily unavailable</h2>
          <p>{reportError.message}</p>
          <ul className="diagnostic-list">
            <li>Your birth details are safely saved and shown above.</li>
            <li>Check that FREE_ASTROLOGY_API_KEY is present in server/.env and restart the server after changing it.</li>
            <li>If the free API is rate-limited or unavailable, wait a moment and retry.</li>
            {reportError.diagnostic?.endpoint ? <li>Diagnostic endpoint: {reportError.diagnostic.endpoint}</li> : null}
            {reportError.diagnostic?.upstreamStatus ? <li>External service status: {reportError.diagnostic.upstreamStatus}</li> : null}
          </ul>
          <div className="hero-actions">
            <button type="button" className="button" onClick={() => setRetryCount((count) => count + 1)}>
              Retry report
            </button>
            <Link className="button button-secondary" to="/birth-details">
              Edit birth details
            </Link>
          </div>
        </div>
      ) : null}

      {report && !reportLoading ? (
        <>
          <div className="summary-grid">
            <div className="summary-card">
              <span>Ascendant</span>
              <strong>{report.summary.ascendantSign}</strong>
            </div>
            <div className="summary-card">
              <span>Sun Sign</span>
              <strong>{report.summary.sunSign}</strong>
            </div>
            <div className="summary-card">
              <span>Moon Sign</span>
              <strong>{report.summary.moonSign}</strong>
            </div>
            <div className="summary-card">
              <span>Moon Nakshatra</span>
              <strong>{report.summary.moonNakshatra}</strong>
            </div>
          </div>

          <div className="card report-card">
            <h2>Calculation details</h2>
            <dl className="details-grid report-meta-grid">
              <div>
                <dt>Resolved location</dt>
                <dd>{report.location.resolvedName}</dd>
              </div>
              <div>
                <dt>Coordinates</dt>
                <dd>{report.location.latitude.toFixed(4)}, {report.location.longitude.toFixed(4)}</dd>
              </div>
              <div>
                <dt>Timezone</dt>
                <dd>{report.location.timezone} ({formatOffset(report)})</dd>
              </div>
              <div>
                <dt>Generated</dt>
                <dd>{new Date(report.generatedAt).toLocaleString()}{report.cached ? ' · cached' : ''}</dd>
              </div>
            </dl>
            {report.location.timezoneWarning ? <p className="warning-note">{report.location.timezoneWarning}</p> : null}
          </div>

          <div className="card report-card">
            <h2>Vedic planetary positions</h2>
            <p className="muted">Lahiri ayanamsha, topocentric calculation, English output.</p>
            <div className="planet-table-wrapper">
              <table className="planet-table">
                <caption>Planetary placements for {report.input.fullName}</caption>
                <thead>
                  <tr>
                    <th>Planet</th>
                    <th>Sign</th>
                    <th>Degree</th>
                    <th>House</th>
                    <th>Nakshatra</th>
                    <th>Pada</th>
                    <th>Retrograde</th>
                  </tr>
                </thead>
                <tbody>
                  {report.planets.map((planet) => (
                    <tr key={planet.key}>
                      <td>{planet.planet}</td>
                      <td>{planet.zodiacSign}</td>
                      <td>{formatDegree(planet)}</td>
                      <td>{planet.house || '—'}</td>
                      <td>{planet.nakshatra || '—'}</td>
                      <td>{planet.nakshatraPada || '—'}</td>
                      <td>{planet.retrograde ? 'Yes' : 'No'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      ) : null}
    </section>
  );
}
