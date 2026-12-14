import { NextRequest, NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';
import { validateMapData } from '@/lib/map/validate';

const MAP_FILE_PATH = path.join(process.cwd(), 'src', 'data', 'map.json');

// GET: Отдаём карту публично
export async function GET() {
  try {
    const fileContents = await fs.readFile(MAP_FILE_PATH, 'utf8');
    const data = JSON.parse(fileContents);
    
    validateMapData(data); 
    
    return NextResponse.json(data, {
      headers: { 'Cache-Control': 'no-cache, must-revalidate' }
    });
  } catch (error) {
    return NextResponse.json({ error: 'Map not found or invalid' }, { status: 500 });
  }
}

// PUT: Сохраняем карту (ТОЛЬКО ДЛЯ АДМИНА)
export async function PUT(request: NextRequest) {
  // TODO: Здесь должна быть проверка авторизации!
  
  try {
    const body = await request.json();
    
    const validData = validateMapData(body); 
    
    await fs.writeFile(MAP_FILE_PATH, JSON.stringify(validData, null, 2), 'utf8');
    
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Invalid map data' }, 
      { status: 400 }
    );
  }
}