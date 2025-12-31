import { NextResponse } from 'next/server';

export async function GET() {
  const data = {
    nodeVersion: process.version,
    platform: process.platform,
    architecture: process.arch,
    uptimeInSeconds: Math.floor(process.uptime()),
    memoryUsage: process.memoryUsage(),
    timestamp: new Date().toISOString(),
  };

  return NextResponse.json(data);
}
