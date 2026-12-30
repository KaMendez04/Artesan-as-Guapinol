import React, { useState, useRef } from 'react';
import { Upload, X, Loader2 } from 'lucide-react';
import { Button } from './button';
import { uploadImage } from '@/shared/lib/cloudinary';
import { sileo } from 'sileo';
import { ImageCropper } from './image-cropper';

interface ImageUploadProps {
    id?: string;
    value?: string | null;
    onChange: (url: string | null) => void;
    onUploadStart?: () => void;
    onUploadEnd?: () => void;
    /** Ancho entre alto con que se recorta; tiene que ser el mismo con que se muestra. */
    aspect?: number;
}

export function ImageUpload({ id, value, onChange, onUploadStart, onUploadEnd, aspect = 1 }: ImageUploadProps) {
    const [isUploading, setIsUploading] = useState(false);
    const [croppingFile, setCroppingFile] = useState<{ file: File; url: string } | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (!file.type.startsWith('image/')) {
            sileo.error({ title: 'Archivo no válido' });
            return;
        }

        const reader = new FileReader();
        reader.onload = () => {
            setCroppingFile({ file, url: reader.result as string });
        };
        reader.readAsDataURL(file);
        
        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    const handleCropComplete = async (croppedBlob: Blob) => {
        const fileToUpload = new File([croppedBlob], croppingFile?.file.name || 'image.jpg', { type: 'image/jpeg' });
        
        setCroppingFile(null);
        setIsUploading(true);
        onUploadStart?.();

        try {
            const result = await uploadImage(fileToUpload);
            onChange(result.url);
            sileo.success({ title: 'Foto lista' });
        } catch {
            sileo.error({ title: 'Error de subida' });
        } finally {
            setIsUploading(false);
            onUploadEnd?.();
        }
    };

    const handleRemove = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        onChange(null);
    };

    return (
        <div className="flex flex-col gap-4">
            <div
                style={{ aspectRatio: aspect }}
                className={`relative mx-auto w-full overflow-hidden rounded-2xl border border-dashed border-input bg-muted transition-colors hover:border-brand ${aspect === 1 ? 'max-w-60' : ''}`}
                onClick={() => !isUploading && fileInputRef.current?.click()}
            >
                {value ? (
                    <div className="relative h-full w-full">
                        <img
                            src={value}
                            alt="Foto elegida"
                            className="h-full w-full object-cover"
                        />
                        {isUploading && (
                            <div className="absolute inset-0 flex items-center justify-center bg-black/40">
                                <Loader2 className="size-9 animate-spin text-white" />
                            </div>
                        )}
                        <div className="absolute top-2 right-2">
                            <Button
                                type="button"
                                variant="destructive"
                                size="sm"
                                onClick={handleRemove}
                                aria-label="Quitar foto"
                                className="size-11 rounded-full bg-red-700 p-0"
                            >
                                <X className="size-6" />
                            </Button>
                        </div>
                    </div>
                ) : (
                    <div className="flex h-full flex-col items-center justify-center gap-2 text-muted-foreground cursor-pointer">
                        {isUploading ? (
                            <Loader2 className="h-8 w-8 animate-spin text-primary" />
                        ) : (
                            <>
                                <Upload className="h-8 w-8" />
                                <span className="text-sm font-medium">Tocá para poner una foto</span>
                            </>
                        )}
                    </div>
                )}

                <input
                    id={id}
                    type="file"
                    ref={fileInputRef}
                    className="hidden"
                    accept="image/*"
                    onChange={handleFileChange}
                    disabled={isUploading}
                />
            </div>

            {value && !isUploading && (
                <p className="text-xs text-muted-foreground text-center italic">
                    Tocá la foto para cambiarla
                </p>
            )}

            {croppingFile && (
                <ImageCropper
                    image={croppingFile.url}
                    aspect={aspect}
                    onCropComplete={handleCropComplete}
                    onCancel={() => setCroppingFile(null)}
                />
            )}
        </div>
    );
}
