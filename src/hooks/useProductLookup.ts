import { useState } from 'react';
import { useCartStore } from '@/store/useCartStore';

export function useProductLookup() {
    const addItem = useCartStore((state) => state.addItem);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const lookupAndAdd = async (barcode: string) => {
        setLoading(true);
        setError(null);
        try {
            const res = await fetch(`/api/product/${barcode}`);
            if (!res.ok) {
                throw new Error('Product not found');
            }
            const product = await res.json();

            addItem({
                barcode: product.barcode,
                name: product.name,
                price: product.price,
                unit: product.unit,
            });
            return true;
        } catch (err) {
            console.error(err);
            setError('Product not found in database');
            return false;
        } finally {
            setLoading(false);
        }
    };

    return { lookupAndAdd, loading, error };
}
