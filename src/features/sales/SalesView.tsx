"use client";

import { useState } from "react";
import { useCartStore } from "@/store/useCartStore";
import { Scanner } from "@/features/scanner/Scanner";
import { Trash2, Plus, Minus, ScanBarcode, ShoppingCart } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

export default function SalesView() {
    const [isScannerOpen, setIsScannerOpen] = useState(false);
    const { items, total, addItem, removeItem, updateQuantity } = useCartStore();

    const handleOpenScanner = () => setIsScannerOpen(true);
    const handleCloseScanner = () => setIsScannerOpen(false);

    return (
        <div className="min-h-screen bg-[var(--background)] flex flex-col relative overflow-hidden">
            {/* Header */}
            <header className="bg-[var(--color-primary-blue)] text-white p-4 shadow-lg flex justify-between items-center z-10">
                <h1 className="text-xl font-bold tracking-wide flex items-center gap-2">
                    <ShoppingCart className="w-6 h-6" />
                    Venta Actual
                </h1>
                <div className="font-mono text-xl font-bold text-[var(--color-accent-yellow)]">
                    S/ {total.toFixed(2)}
                </div>
            </header>

            {/* Main Content (Cart List) */}
            <main className="flex-1 overflow-y-auto p-4 pb-32 space-y-3">
                {items.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full text-gray-400 opacity-50 mt-20">
                        <ScanBarcode size={64} className="mb-4" />
                        <p className="text-lg">Carrito vacío</p>
                        <p className="text-sm">Inicia el escáner para agregar productos</p>
                    </div>
                ) : (
                    <AnimatePresence>
                        {items.map((item) => (
                            <motion.div
                                key={item.barcode}
                                layout
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, x: -100 }}
                                className="bg-white dark:bg-zinc-900 border border-gray-100 dark:border-zinc-800 rounded-xl p-4 shadow-sm flex items-center justify-between"
                            >
                                <div className="flex-1">
                                    <h3 className="font-semibold text-lg leading-tight text-[var(--foreground)]">{item.name}</h3>
                                    <div className="text-sm text-gray-500 flex gap-2 mt-1">
                                        <span className="font-mono bg-gray-100 dark:bg-zinc-800 px-1 rounded">{item.barcode}</span>
                                        <span>{item.unit}</span>
                                    </div>
                                    <div className="font-bold text-[var(--color-primary-blue)] mt-1">
                                        S/ {item.price.toFixed(2)}
                                    </div>
                                </div>

                                <div className="flex flex-col items-end gap-2">
                                    {/* Qty Controls */}
                                    <div className="flex items-center bg-gray-100 dark:bg-zinc-800 rounded-lg p-1">
                                        <button
                                            onClick={() => updateQuantity(item.barcode, item.quantity - 1)}
                                            className="p-2 hover:bg-white dark:hover:bg-zinc-700 rounded-md transition-colors text-[var(--color-alert-red)]"
                                        >
                                            <Minus size={18} />
                                        </button>
                                        <span className="min-w-[3ch] text-center font-bold text-lg">{item.quantity}</span>
                                        <button
                                            onClick={() => addItem(item)}
                                            className="p-2 hover:bg-white dark:hover:bg-zinc-700 rounded-md transition-colors text-[var(--color-primary-blue)]"
                                        >
                                            <Plus size={18} />
                                        </button>
                                    </div>

                                    {/* Actions */}
                                    <div className="text-xs font-mono font-bold text-gray-600">
                                        Sub: S/ {(item.price * item.quantity).toFixed(2)}
                                    </div>
                                    <button
                                        onClick={() => removeItem(item.barcode)}
                                        className="text-gray-400 hover:text-[var(--color-alert-red)] transition-colors p-1"
                                    >
                                        <Trash2 size={20} />
                                    </button>
                                </div>
                            </motion.div>
                        ))}
                    </AnimatePresence>
                )}
            </main>

            {/* Floating Action Buffer */}
            <div className="fixed bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-[var(--background)] to-transparent z-20">
                {!isScannerOpen && (
                    <button
                        onClick={handleOpenScanner}
                        className="w-full bg-[var(--color-primary-blue)] text-white font-bold text-lg py-4 rounded-2xl shadow-xl shadow-blue-900/20 active:scale-95 transition-transform flex items-center justify-center gap-2"
                    >
                        <ScanBarcode size={24} />
                        {items.length === 0 ? "INICIAR VENTA" : "AÑADIR PRODUCTO"}
                    </button>
                )}
            </div>

            {/* Scanner Overlay */}
            <Scanner isOpen={isScannerOpen} onClose={handleCloseScanner} />
        </div>
    );
}
