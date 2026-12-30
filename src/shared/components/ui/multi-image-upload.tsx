import React, { useState, useRef } from 'react';
import { Loader2, Plus, Eye, Trash2, MoreVertical } from 'lucide-react';
import { Button } from './button';
import { uploadImage } from '@/shared/lib/cloudinary';
import { sileo } from 'sileo';
import { cn } from '@/shared/utils';
import { ImageCropper } from './image-cropper';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from './dropdown-menu';
import { ConfirmModal } from './confirm-modal';
import { Dialog, DialogContent } from './dialog';

interface MultiImageUploadProps {
    id?: string;
    value?: string[] | null;
    onChange: (urls: string[]) => void;
    maxImages?: number;
    onUploadingChange?: (uploading: boolean) => void;
}

export function MultiImageUpload({ id, value = [], onChange, maxImages = 30, onUploadingChange }: MultiImageUploadProps) {
    const [isUploading, setIsUploading] = useState(false);
    const [croppingFile, setCroppingFile] = useState<{ file: File; url: string } | null>(null);
    const [filesQueue, setFilesQueue] = useState<File[]>([]);
    const [imageToDeleteIndex, setImageToDeleteIndex] = useState<number | null>(null);
    const [previewImageUrl, setPreviewImageUrl] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    // Asegurarnos de que urls siempre sea un array
    const urls = Array.isArray(value) ? value : (typeof value === 'string' ? [value] : []);

    const processNextFile = (queue: File[]) => {
        if (queue.length === 0) return;

        const [next, ...rest] = queue;
        setFilesQueue(rest);

        const reader = new FileReader();
        reader.onload = () => {
            setCroppingFile({ file: next, url: reader.result as string });
        };
        reader.readAsDataURL(next);
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = Array.from(e.target.files || []);
        if (files.length === 0) return;

        const remainingSlots = maxImages - urls.length;
        if (remainingSlots <= 0) {
            sileo.error({ title: 'Límite alcanzado', description: `Máximo ${maxImages} imágenes.` });
            return;
        }

        const filesToProcess = files.slice(0, remainingSlots);
        processNextFile(filesToProcess);
        
        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    const handleCropComplete = async (croppedBlob: Blob) => {
        const fileToUpload = new File([croppedBlob], croppingFile?.file.name || 'image.jpg', { type: 'image/jpeg' });
        
        setCroppingFile(null);
        setIsUploading(true);
        onUploadingChange?.(true);

        try {
            const result = await uploadImage(fileToUpload);
            onChange([...urls, result.url]);
            sileo.success({ title: 'Foto lista' });
        } catch {
            sileo.error({ title: 'Error de subida', description: 'Ocurrió un problema al subir la imagen.' });
        } finally {
            setIsUploading(false);
            onUploadingChange?.(false);
            if (filesQueue.length > 0) {
                processNextFile(filesQueue);
            }
        }
    };

    const handleRemove = (index: number) => {
        const newUrls = [...urls];
        newUrls.splice(index, 1);
        onChange(newUrls);
    };

    return (
        <div className="space-y-4">
            <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-5">
                {urls.map((url, index) => (
                    <div key={url} className="relative aspect-square rounded-xl border border-border overflow-hidden group bg-muted">
                        <img
                            src={url}
                            alt={`Preview ${index + 1}`}
                            className="h-full w-full object-cover"
                        />
                        
                        <div className="absolute right-1 top-1">
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button
                                        type="button"
                                        variant="secondary"
                                        size="icon"
                                        aria-label={`Opciones de la foto ${index + 1}`}
                                        className="size-10 rounded-full bg-card backdrop-blur-sm border-0 shadow-sm"
                                    >
                                        <MoreVertical className="size-5 text-foreground" />
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end" className="w-40">
                                    <DropdownMenuItem onClick={() => setPreviewImageUrl(url)}>
                                        <Eye className="mr-2 h-4 w-4" />
                                        <span>Ver foto</span>
                                    </DropdownMenuItem>
                                    <DropdownMenuItem 
                                        className="text-red-600 dark:text-red-400 focus:text-red-600 dark:focus:text-red-400"
                                        onClick={() => setImageToDeleteIndex(index)}
                                    >
                                        <Trash2 className="mr-2 h-4 w-4" />
                                        <span>Quitar</span>
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        </div>
                    </div>
                ))}

                {urls.length < maxImages && (
                    <div
                        className={cn(
                            "relative aspect-square rounded-xl border-2 border-dashed border-border transition-all hover:border-brand/50 flex flex-col items-center justify-center gap-1.5 cursor-pointer bg-muted",
                            isUploading && "pointer-events-none opacity-50"
                        )}
                        onClick={() => fileInputRef.current?.click()}
                    >
                        {isUploading ? (
                            <Loader2 className="h-5 w-5 animate-spin text-brand" />
                        ) : (
                            <>
                                <Plus className="h-5 w-5 text-muted-foreground" />
                                <span className="text-xs font-medium text-muted-foreground ">Agregar</span>
                            </>
                        )}
                    </div>
                )}
            </div>

            <input
                type="file"
                id={id}
                ref={fileInputRef}
                className="hidden"
                accept="image/*"
                multiple
                onChange={handleFileChange}
                disabled={isUploading}
            />

            <p className="text-xs text-muted-foreground">
                Hasta {maxImages} fotos. La primera es la portada.
            </p>

            {croppingFile && (
                <ImageCropper
                    image={croppingFile.url}
                    onCropComplete={handleCropComplete}
                    onCancel={() => {
                        setCroppingFile(null)
                        processNextFile(filesQueue)
                    }}
                />
            )}

            <ConfirmModal
                open={imageToDeleteIndex !== null}
                onOpenChange={(open) => !open && setImageToDeleteIndex(null)}
                title="¿Quitar esta foto?"
                description="Se quita del producto cuando guardés."
                onConfirm={() => {
                    if (imageToDeleteIndex !== null) {
                        handleRemove(imageToDeleteIndex);
                        setImageToDeleteIndex(null);
                        sileo.success({ title: 'Foto quitada' });
                    }
                }}
            />

            <Dialog open={!!previewImageUrl} onOpenChange={(open) => !open && setPreviewImageUrl(null)}>
                <DialogContent className="sm:max-w-3xl p-0 overflow-hidden border-0 bg-transparent flex items-center justify-center">
                    {previewImageUrl && (
                        <img 
                            src={previewImageUrl} 
                            alt="Preview" 
                            className="max-h-[90vh] w-auto object-contain rounded-lg shadow-2xl" 
                        />
                    )}
                </DialogContent>
            </Dialog>
        </div>
    );
}
