"use client";

import { useEffect, useRef, useState } from 'react';
import { BrowserMultiFormatReader, NotFoundException } from '@zxing/library';
import { useProductLookup } from '@/hooks/useProductLookup';
import { cn } from '@/lib/utils';
import { X } from 'lucide-react';

interface ScannerProps {
    onClose: () => void;
    isOpen: boolean;
}

export function Scanner({ onClose, isOpen }: ScannerProps) {
    const videoRef = useRef<HTMLVideoElement>(null);
    const [codeReader] = useState(() => new BrowserMultiFormatReader());
    const { lookupAndAdd } = useProductLookup();
    const lastScanRef = useRef<number>(0);

    // Audio Context for reliable beep without external files
    const playBeep = () => {
        try {
            const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
            if (!AudioContext) return;

            const ctx = new AudioContext();
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();

            osc.connect(gain);
            gain.connect(ctx.destination);

            osc.type = 'sine';
            osc.frequency.setValueAtTime(1000, ctx.currentTime);
            gain.gain.setValueAtTime(0.1, ctx.currentTime);

            osc.start();
            gain.gain.exponentialRampToValueAtTime(0.00001, ctx.currentTime + 0.1);
            osc.stop(ctx.currentTime + 0.1);
        } catch (e) {
            console.error("Audio play failed", e);
        }
    };

    useEffect(() => {
        if (!isOpen) {
            codeReader.reset();
            return;
        }

        const startScanner = async () => {
            if (!videoRef.current) return;

            try {
                const videoInputDevices = await codeReader.listVideoInputDevices();
                // Prefer back camera
                const selectedDeviceId = videoInputDevices.find(device =>
                    device.label.toLowerCase().includes('back') ||
                    device.label.toLowerCase().includes('trasera')
                )?.deviceId || videoInputDevices[0].deviceId;

                await codeReader.decodeFromVideoDevice(
                    selectedDeviceId,
                    videoRef.current,
                    (result, err) => {
                        if (result) {
                            const now = Date.now();
                            // Debounce: 1000ms
                            if (now - lastScanRef.current > 1000) {
                                lastScanRef.current = now;
                                const barcode = result.getText();
                                console.log('Scanned:', barcode);
                                playBeep();
                                lookupAndAdd(barcode);

                                // Visual feedback could be added here (e.g. flash screen)
                            }
                        }
                        if (err && !(err instanceof NotFoundException)) {
                            // console.error(err);
                        }
                    }
                );
            } catch (err) {
                console.error("Failed to start scanner", err);
            }
        };

        startScanner();

        return () => {
            codeReader.reset();
        };
    }, [isOpen, codeReader, lookupAndAdd]);

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 bg-black flex flex-col">
            {/* Controls */}
            <div className="absolute top-4 right-4 z-20">
                <button
                    onClick={onClose}
                    className="bg-white/20 backdrop-blur-md p-3 rounded-full text-white hover:bg-white/30 transition-all"
                >
                    <X size={32} />
                </button>
            </div>

            {/* Camera View */}
            <div className="flex-1 relative flex items-center justify-center overflow-hidden">
                <video
                    ref={videoRef}
                    className="absolute inset-0 w-full h-full object-cover"
                />

                {/* Laser Overlay */}
                <div className="relative z-10 w-[80%] max-w-sm aspect-square border-2 border-white/30 rounded-lg shadow-[0_0_100px_rgba(0,0,0,0.5)]">
                    <div className="absolute top-1/2 left-0 w-full h-[2px] bg-red-500 shadow-[0_0_10px_#ff0000] animate-pulse" />
                    <div className="absolute inset-0 bg-red-500/10 pointer-events-none" /> {/* Red tint */}
                </div>
            </div>

            <div className="p-6 bg-black text-white text-center">
                <p className="text-lg font-medium">Escaneando código de barras...</p>
                <p className="text-sm text-gray-400 mt-1">Mantenga el código dentro del recuadro</p>
            </div>
        </div>
    );
}
