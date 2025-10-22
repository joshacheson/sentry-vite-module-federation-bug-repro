import React from 'react';
import Button from './Button';

function App() {
  return (
    <div style={{ padding: '20px' }}>
      <h1>Remote App</h1>
      <p>This is the remote application that exposes the Button component.</p>
      <Button />
    </div>
  );
}

export default App;
