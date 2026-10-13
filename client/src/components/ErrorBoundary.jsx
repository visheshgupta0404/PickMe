import React from 'react';
export class ErrorBoundary extends React.Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    if (this.state.failed) return <main role="alert" className="p-8 text-center">
      <h1 className="text-xl font-bold">The game view could not load</h1>
      <p>Your room session can be restored by reloading this page.</p>
      <button type="button" className="m-4 rounded border px-4 py-2" onClick={() => window.location.reload()}>Reload game</button>
    </main>;
    return this.props.children;
  }
}
