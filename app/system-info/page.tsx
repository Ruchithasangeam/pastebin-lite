'use client';

import { useEffect, useState } from 'react';

interface SystemInfo {
  nodeVersion: string;
  platform: string;
  architecture: string;
  uptimeInSeconds: number;
  memoryUsage: {
    rss: number;
    heapTotal: number;
    heapUsed: number;
  };
  timestamp: string;
}

export default function SystemInfoPage() {
  const [data, setData] = useState<SystemInfo | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      const res = await fetch('/api/system-info');
      const json = await res.json();
      setData(json);
    } catch (err) {
      console.error('Error fetching system info:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 5000); // auto-refresh
    return () => clearInterval(interval);
  }, []);

  if (loading) return <p style={{ padding: '2rem', color: '#555' }}>Loading system info...</p>;
  if (!data) return <p style={{ padding: '2rem', color: '#555' }}>Failed to load system info.</p>;

  const formatBytes = (bytes: number) => (bytes / (1024 * 1024)).toFixed(2) + ' MB';

  return (
    <div style={{
      padding: '2rem',
      fontFamily: 'Helvetica, Arial, sans-serif',
      backgroundColor: '#fdfdfd',
      color: '#1f2937',
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center'
    }}>
      <h1 style={{ fontSize: '2rem', marginBottom: '0.5rem', fontWeight: 600 }}>System Info Dashboard</h1>
      <p style={{ color: '#6b7280', marginBottom: '2rem', maxWidth: '600px', textAlign: 'center' }}>
        Live Node.js runtime statistics. This page updates automatically every 5 seconds.
      </p>

      <table style={{
        borderCollapse: 'separate',
        borderSpacing: '0',
        width: '100%',
        maxWidth: '700px',
        backgroundColor: '#ffffff',
        borderRadius: '8px',
        overflow: 'hidden',
        boxShadow: '0 4px 12px rgba(0,0,0,0.08)'
      }}>
        <tbody>
          {[
            ['Node Version', data.nodeVersion],
            ['Platform', data.platform],
            ['Architecture', data.architecture],
            ['Uptime (seconds)', data.uptimeInSeconds],
            ['Memory RSS', formatBytes(data.memoryUsage.rss)],
            ['Heap Total', formatBytes(data.memoryUsage.heapTotal)],
            ['Heap Used', formatBytes(data.memoryUsage.heapUsed)],
            ['Timestamp', new Date(data.timestamp).toLocaleString()]
          ].map(([label, value], index) => (
            <tr key={index} style={{ backgroundColor: index % 2 === 0 ? '#f9fafb' : '#ffffff' }}>
              <td style={{
                padding: '0.75rem 1rem',
                fontWeight: 500,
                borderBottom: '1px solid #e5e7eb',
                width: '50%'
              }}>{label}</td>
              <td style={{
                padding: '0.75rem 1rem',
                borderBottom: '1px solid #e5e7eb'
              }}>{value}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <p style={{ marginTop: '1rem', color: '#9ca3af', fontSize: '0.875rem' }}>
        Next.js + Node.js assignment example
      </p>
    </div>
  );
}
