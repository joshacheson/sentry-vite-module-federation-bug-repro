import React from 'react';

// Import the Button component from the remote app
// @ts-ignore - Module federation types
const RemoteButton = React.lazy(() => import('remote/Button'));

function App() {
  return (
    <div style={{ padding: '20px' }}>
      <h1>Host App</h1>
      <p>This is the host application that consumes the remote Button component.</p>
      <div style={{ marginTop: '20px' }}>
        <h2>Remote Button Component:</h2>
        <React.Suspense fallback={<div>Loading...</div>}>
          <RemoteButton />
        </React.Suspense>
      </div>
      <div style={{ marginTop: '40px', padding: '15px', backgroundColor: '#f0f0f0', borderRadius: '5px' }}>
        <h3>Bug Info:</h3>
        <p>
          When the Sentry Vite Plugin is configured with <code>telemetry: true</code> (default),
          the build process incorrectly merges module federation chunks, causing the
          <code>host_mf_*__loadShare__react__loadShare__*.js</code> chunk to disappear.
        </p>
        <p>
          This breaks module federation's shared module loading at runtime.
        </p>
        <p>
          <strong>Workaround:</strong> Set <code>telemetry: false</code> in the Sentry plugin config.
        </p>
      </div>
    </div>
  );
}

export default App;
