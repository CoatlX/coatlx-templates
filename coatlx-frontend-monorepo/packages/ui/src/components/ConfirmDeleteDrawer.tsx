import * as React from 'react';
import { useState, useEffect } from 'react';
import { X, AlertTriangle, Loader2 } from 'lucide-react';
import { cn } from '../utils';

interface ConfirmDeleteDrawerProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void;
    title: string;
    itemName: string;
    warningText: string;
    confirmPlaceholder?: string;
    confirmButtonText?: string;
    isLoading?: boolean;
}

export default function ConfirmDeleteDrawer({
    isOpen,
    onClose,
    onConfirm,
    title,
    itemName,
    warningText,
    confirmPlaceholder = 'Escribe el nombre para confirmar',
    confirmButtonText = 'Confirmar Eliminación',
    isLoading = false,
}: ConfirmDeleteDrawerProps) {
    const [inputValue, setInputValue] = useState('');

    // Reset input value when the drawer is opened or closed
    useEffect(() => {
        if (!isOpen) {
            setInputValue('');
        }
    }, [isOpen]);

    const isConfirmed = inputValue.trim().toLowerCase() === itemName.trim().toLowerCase();

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (isConfirmed && !isLoading) {
            onConfirm();
        }
    };

    return (
        <>
            {/* Backdrop Overlay with blur */}
            <div
                onClick={isLoading ? undefined : onClose}
                className={cn(
                    "fixed inset-0 z-50 bg-black/60 backdrop-blur-xs transition-opacity duration-300",
                    isOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
                )}
            />

            {/* Slide-over Drawer Panel */}
            <div
                className={cn(
                    "fixed top-0 right-0 z-50 h-full w-full max-w-md bg-white border-l-4 border-brand-primary p-6 shadow-2xl transition-transform duration-300 ease-in-out flex flex-col justify-between",
                    isOpen ? "translate-x-0" : "translate-x-full"
                )}
            >
                {/* Drawer Content */}
                <div>
                    {/* Header */}
                    <div className="flex items-center justify-between border-b border-neutral-100 pb-4 mb-6">
                        <div className="flex items-center gap-2 text-brand-primary">
                            <AlertTriangle size={20} className="animate-pulse" />
                            <h3 className="text-base font-black uppercase tracking-wider text-neutral-900">{title}</h3>
                        </div>
                        <button
                            onClick={onClose}
                            disabled={isLoading}
                            className="p-1 text-neutral-400 hover:text-black hover:bg-neutral-50 transition-colors disabled:opacity-50"
                        >
                            <X size={20} />
                        </button>
                    </div>

                    {/* Warning Notice Card */}
                    <div className="bg-red-50/50 border border-brand-primary/20 p-4 mb-6">
                        <p className="text-xs font-semibold text-brand-primary leading-relaxed">
                            {warningText}
                        </p>
                    </div>

                    {/* Target Item Highlight */}
                    <div className="mb-6 bg-neutral-50 p-4 border border-neutral-200">
                        <span className="block text-[10px] font-black uppercase tracking-widest text-neutral-400 mb-1">
                            Elemento Seleccionado
                        </span>
                        <span className="text-sm font-black text-neutral-800 font-mono break-all bg-neutral-200/50 px-2 py-1 border border-neutral-200">
                            {itemName}
                        </span>
                    </div>

                    {/* Confirmation Input Form */}
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="block text-[10px] font-black uppercase tracking-widest text-neutral-500 mb-1.5 leading-tight">
                                Para confirmar, escribe: <span className="font-extrabold text-black lowercase font-mono">"{itemName}"</span> abajo
                            </label>
                            <input
                                type="text"
                                value={inputValue}
                                onChange={(e) => setInputValue(e.target.value)}
                                disabled={isLoading}
                                placeholder={confirmPlaceholder}
                                className="w-full px-3 py-2 border-2 border-neutral-200 focus:outline-none focus:border-brand-primary text-xs font-semibold rounded-none disabled:opacity-50"
                                autoComplete="off"
                            />
                        </div>
                    </form>
                </div>

                {/* Action Buttons Footer */}
                <div className="flex flex-col gap-2 pt-4 border-t border-neutral-100">
                    <button
                        onClick={onConfirm}
                        disabled={!isConfirmed || isLoading}
                        className={cn(
                            "w-full py-3 px-4 font-black uppercase tracking-widest text-xs transition-all flex items-center justify-center gap-2 rounded-none",
                            isConfirmed && !isLoading
                                ? "bg-brand-primary text-white hover:bg-brand-primary-hover cursor-pointer"
                                : "bg-neutral-100 text-neutral-400 border border-neutral-200 cursor-not-allowed"
                        )}
                    >
                        {isLoading ? (
                            <>
                                <Loader2 size={14} className="animate-spin" />
                                PROCESANDO...
                            </>
                        ) : (
                            confirmButtonText
                        )}
                    </button>
                    <button
                        onClick={onClose}
                        disabled={isLoading}
                        className="w-full py-2.5 px-4 text-xs font-bold text-neutral-600 hover:text-black hover:bg-neutral-50 border border-neutral-200 transition-colors rounded-none disabled:opacity-50 cursor-pointer"
                    >
                        Cancelar
                    </button>
                </div>
            </div>
        </>
    );
}
