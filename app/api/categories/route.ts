import { NextResponse } from 'next/server'
import db from '@/lib/db'

export async function GET() {
  const categories = await db.prepare('SELECT * FROM categories ORDER BY name').all()
  return NextResponse.json({ categories })
}








