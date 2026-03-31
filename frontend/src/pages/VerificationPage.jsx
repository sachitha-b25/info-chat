import React, { useState } from 'react';
import Layout from '../components/layout/Layout';
import VerificationInput from '../components/verification/VerificationInput';
import VerificationResults from '../components/verification/VerificationResults';
import LoadingState from '../components/common/LoadingState';
import ErrorState from '../components/common/ErrorState';
import { verifyInformation } from '../api/verify';

/**
 * Main Verification Page
 * Handles the complete verification workflow
 */
const VerificationPage = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [results, setResults] = useState(null);
  const [lastQuery, setLastQuery] = useState('');

  const handleVerify = async (query) => {
    try {
      setLoading(true);
      setError(null);
      setLastQuery(query);

      const response = await verifyInformation(query);
      setResults(response);
    } catch (err) {
      setError({
        title: 'Verification Failed',
        message: err.message || 'Unable to process verification request',
        details: err.response?.data?.detail || err.toString()
      });
    } finally {
      setLoading(false);
    }
  };

  const handleRetry = () => {
    if (lastQuery) {
      handleVerify(lastQuery);
    }
  };

  return (
    <Layout title="Verification System">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Input Section */}
        <div className="pt-12 pb-8">
          <VerificationInput onSubmit={handleVerify} isLoading={loading} />
        </div>

        {/* Results Section */}
        <div className="pb-12">
          {loading && <LoadingState />}

          {error && !loading && (
            <div className="py-8">
              <ErrorState
                title={error.title}
                message={error.message}
                details={error.details}
                showDetails={true}
                onRetry={handleRetry}
              />
            </div>
          )}

          {results && !loading && !error && (
            <div className="animate-fadeIn">
              <VerificationResults data={results} />
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default VerificationPage;
