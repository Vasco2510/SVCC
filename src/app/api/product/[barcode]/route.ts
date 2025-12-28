import { NextResponse } from 'next/server';

// Mock DB for prototype
const MOCK_DB: Record<string, { name: string; price: number; stock: number; unit: string }> = {
    '77501234': { name: 'Coca Cola 600ml', price: 2.50, stock: 100, unit: 'un' },
    '77505678': { name: 'Galletas Oreo 6un', price: 1.20, stock: 50, unit: 'un' },
    '12345678': { name: 'Leche Gloria 400g', price: 4.80, stock: 200, unit: 'un' },
    '87654321': { name: 'Arroz Costeño 750g', price: 3.50, stock: 80, unit: 'kg' },
};

export async function GET(
    request: Request,
    { params }: { params: Promise<{ barcode: string }> }
) {
    const barcode = (await params).barcode;

    // Simulate low latency DB call
    await new Promise((resolve) => setTimeout(resolve, 50)); // <10ms target, but local network overhead + simulated delay

    const product = MOCK_DB[barcode];

    if (product) {
        return NextResponse.json({ ...product, barcode });
    }

    // Fallback for demo: generate a random product if not found in mock, so we can test easily
    // In production this would be a 404
    if (true) {
        return NextResponse.json({
            barcode,
            name: `Producto Desconocido ${barcode.slice(-4)}`,
            price: parseFloat((Math.random() * 20 + 1).toFixed(2)),
            stock: 10,
            unit: 'un'
        });
    }

    return NextResponse.json({ error: 'Product not found' }, { status: 404 });
}
