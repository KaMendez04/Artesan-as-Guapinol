import { useState, useEffect } from 'react';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
} from "@/shared/components/ui/dialog";
import { Button } from "@/shared/components/ui/button";
import { ImageIcon, MessageCircle, ChevronLeft, ChevronRight, X } from "lucide-react";
import type { Product } from "@/features/catalog/types/product.types";
import { cn } from "@/shared/utils";
import { formatColones } from "@/shared/utils/money";
import { Skeleton } from "@/shared/components/ui/skeleton";
import { Dialog as DialogPrimitive } from "radix-ui";
import { APP_CONFIG } from "@/shared/constants/config";
import { useStorePhone, formatWhatsappPhone } from "@/features/settings/hooks/useStorePhone";

interface ProductDetailDialogProps {
    product: Product | null;
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    catalogToken?: string;
}

export function ProductDetailDialog({ product, isOpen, onOpenChange, catalogToken }: ProductDetailDialogProps) {
    const [currentImageIndex, setCurrentImageIndex] = useState(0);
    const [isImageLoading, setIsImageLoading] = useState(true);
    const { data: rawPhone } = useStorePhone();

    // Pre-load all images when the dialog is open
    useEffect(() => {
        if (isOpen && product?.images && Array.isArray(product.images)) {
            product.images.forEach((src) => {
                const img = new Image();
                img.src = src;
            });
        }
    }, [isOpen, product?.images]);

    if (!product) return null;

    const images = Array.isArray(product.images) ? product.images : (typeof product.images === 'string' ? [product.images] : []);
    const hasMultipleImages = images.length > 1;

    const nextImage = () => {
        setIsImageLoading(true);
        setCurrentImageIndex((prev) => (prev + 1) % images.length);
    };

    const prevImage = () => {
        setIsImageLoading(true);
        setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length);
    };

    const handleWhatsAppOrder = () => {
        const phone = formatWhatsappPhone(rawPhone);
        const currentImageUrl = images[currentImageIndex];

        const shareUrl = `${APP_CONFIG.PROD_URL}/v/${catalogToken || ''}?pid=${product.idProduct}`;

        const message = `¡Hola! Me interesa este producto de Artesanías Guapinol:

*${product.name}*
Precio: ${formatColones(product.price)}

Ver detalle aquí:
${shareUrl}${currentImageUrl ? `\n\nFoto: ${currentImageUrl}` : ""}`;

        const encodedMessage = encodeURIComponent(message);
        window.open(`https://wa.me/${phone}?text=${encodedMessage}`, '_blank');
    };

    return (
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogContent showCloseButton={false} className={cn(
                "sm:max-w-2xl p-0 overflow-hidden border-0 bg-white rounded-2xl shadow-2xl",
                "light"
            )}>
                <DialogHeader className="sr-only">
                    <DialogTitle>{product.name}</DialogTitle>
                    <DialogDescription>Detalles del producto y galería de imágenes</DialogDescription>
                </DialogHeader>

                {/* Custom close button with visible styling */}
                <DialogPrimitive.Close
                    className="absolute top-3 right-3 z-20 flex size-11 items-center justify-center rounded-full bg-[#5D4037] text-white backdrop-blur-sm transition-all hover:bg-[#5D4037] focus:outline-none focus:ring-2 focus:ring-white/50 shadow-md"
                >
                    <X className="size-6" />
                    <span className="sr-only">Cerrar</span>
                </DialogPrimitive.Close>

                <div className="flex flex-col md:flex-row h-full max-h-[90vh] md:max-h-[600px] overflow-y-auto md:overflow-hidden">
                    {/* ── Image Gallery ── */}
                    <div className="relative w-full md:w-3/5 bg-[#F5F3EB] flex flex-col h-fit md:h-auto min-h-[300px] md:min-h-0">
                        <div className="relative flex-1 flex items-center justify-center overflow-hidden h-[300px] md:h-auto">
                            {images.length > 0 ? (
                                <>
                                    {isImageLoading && (
                                        <Skeleton className="absolute inset-0 z-10 w-full h-full bg-[#E8E5D8]/40" />
                                    )}
                                    <img
                                        src={images[currentImageIndex]}
                                        alt={product.name || ""}
                                        className={cn(
                                            "h-full w-full object-contain transition-all duration-500 ease-in-out",
                                            isImageLoading ? "opacity-0" : "opacity-100"
                                        )}
                                        onLoad={() => setIsImageLoading(false)}
                                    />
                                    {hasMultipleImages && (
                                        <>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="absolute left-3 top-1/2 -translate-y-1/2 size-11 rounded-full bg-white shadow-md transition-all z-10 text-[#5D4037]"
                                                onClick={prevImage}
                                            >
                                                <ChevronLeft className="h-5 w-5" />
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="absolute right-3 top-1/2 -translate-y-1/2 size-11 rounded-full bg-white shadow-md transition-all z-10 text-[#5D4037]"
                                                onClick={nextImage}
                                            >
                                                <ChevronRight className="h-5 w-5" />
                                            </Button>
                                        </>
                                    )}
                                    {/* Image counter */}
                                    {hasMultipleImages && (
                                        <div className="absolute top-3 left-3 rounded-full bg-[#5D4037] px-2.5 py-1 text-xs font-bold text-white backdrop-blur-sm">
                                            {currentImageIndex + 1}/{images.length}
                                        </div>
                                    )}
                                </>
                            ) : (
                                <div className="text-brand/40 flex flex-col items-center gap-3">
                                    <ImageIcon className="size-16" />
                                    <p className="text-sm font-medium text-[#5D4037]">Sin imagen disponible</p>
                                </div>
                            )}
                        </div>
                        
                        {/* Indicators Bar (Below image container) */}
                        {hasMultipleImages && (
                            <div className="flex flex-wrap justify-center bg-[#F5F3EB] border-t border-gray-100">
                                {images.map((_, i) => (
                                    <button
                                        type="button"
                                        aria-label={`Ver foto ${i + 1}`}
                                        key={i}
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            if (i !== currentImageIndex) {
                                                setIsImageLoading(true);
                                                setCurrentImageIndex(i);
                                            }
                                        }}
                                        className="flex size-11 items-center justify-center"
                                    >
                                        <span className={cn("h-2.5 rounded-full transition-all duration-300", i === currentImageIndex ? "w-6 bg-brand" : "w-2.5 bg-[#5D4037]/50")} />
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* ── Product Info ── */}
                    <div className="w-full md:w-2/5 p-6 flex flex-col justify-between md:justify-center md:gap-8 bg-white">
                        <div className="space-y-5">
                            {/* Name & Price */}
                            <div>
                                <h3 className="text-3xl font-bold tracking-tight text-[#5D4037]">
                                    {product.name}
                                </h3>
                                <p className="mt-2 text-3xl font-extrabold text-brand">
                                    {formatColones(product.price)}
                                </p>
                            </div>

                        </div>

                        {/* CTA */}
                        <div className="mt-8 space-y-3 md:mt-0">
                            <Button
                                onClick={handleWhatsAppOrder}
                                className="w-full h-13 bg-brand hover:bg-brand-strong text-white font-bold gap-2.5 text-base shadow-lg shadow-brand/25 active:scale-[0.98] transition-all duration-200 rounded-xl"
                            >
                                <MessageCircle className="h-5 w-5 fill-current" />
                                Comprar por WhatsApp
                            </Button>
                            <p className="text-xs text-center text-[#5D4037]">
                                Respuesta rápida · Pago contra entrega
                            </p>
                        </div>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}
