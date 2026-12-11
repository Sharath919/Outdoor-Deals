import { runCronPublishing } from '@/lib/server/run-cron-publishing'

// Up to 5 articles x 150s timeout each; 800s is the Vercel Pro (fluid compute) limit.
export const maxDuration = 800
export const dynamic = 'force-dynamic'

export async function GET(request: Request) {
  return runCronPublishing(request)
}

export async function POST(request: Request) {
  return runCronPublishing(request)
}
