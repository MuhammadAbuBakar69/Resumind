import { useState, useCallback, useRef, useEffect } from 'react'
import { useDropzone } from 'react-dropzone'
import { formatSize } from '../lib/utils'
import gsap from 'gsap'
import { motionTokens, prefersReducedMotion } from '~/animations/tokens'

interface FileUploaderProps {
    onFileSelect?: (file: File | null) => void;
}

const FileUploader = ({ onFileSelect }: FileUploaderProps) => {
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const dropzoneRef = useRef<HTMLDivElement | null>(null);

    const onDrop = useCallback((acceptedFiles: File[]) => {
        const file = acceptedFiles[0] || null;
        setSelectedFile(file);
        onFileSelect?.(file);
    }, [onFileSelect]);

    const maxFileSize = 20 * 1024 * 1024; // 20MB in bytes

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        multiple: false,
        accept: { 'application/pdf': ['.pdf'] },
        maxSize: maxFileSize,
    });

    useEffect(() => {
        if (!dropzoneRef.current || prefersReducedMotion()) return;

        if (isDragActive) {
            gsap.to(dropzoneRef.current, {
                scale: 1.02,
                borderColor: '#2563eb',
                backgroundColor: '#eff6ff',
                duration: motionTokens.duration.fast,
                ease: motionTokens.ease.standard,
            });
        } else {
            gsap.to(dropzoneRef.current, {
                scale: 1.0,
                borderColor: '#e5e7eb',
                backgroundColor: '#ffffff',
                duration: motionTokens.duration.fast,
                ease: motionTokens.ease.standard,
            });
        }
    }, [isDragActive]);

    const handleRemove = (e: React.MouseEvent) => {
        e.stopPropagation();
        setSelectedFile(null);
        onFileSelect?.(null);
    };

    return (
        <div ref={dropzoneRef} className="w-full gradient-border transition-all duration-300 rounded-2xl">
            <div {...getRootProps()} className="p-6">
                <input {...getInputProps()} />

                <div className="space-y-4 cursor-pointer">
                    {selectedFile ? (
                        <div className="uploader-selected-file bg-green-50/60 border border-green-200 rounded-xl p-4 flex items-center justify-between shadow-sm animate-in fade-in duration-300">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-lg bg-red-100 flex items-center justify-center text-red-600 font-bold text-xs">
                                    PDF
                                </div>
                                <div>
                                    <p className="text-sm font-semibold text-gray-900 truncate max-w-xs">
                                        {selectedFile.name}
                                    </p>
                                    <p className="text-xs text-gray-500">
                                        {formatSize(selectedFile.size)} • Ready for analysis
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="px-2.5 py-1 bg-green-100 text-green-700 text-xs font-bold rounded-full flex items-center gap-1">
                                    ✓ Selected
                                </span>
                                <button
                                    type="button"
                                    className="p-1.5 hover:bg-red-100 rounded-full text-red-500 transition-colors"
                                    onClick={handleRemove}
                                    title="Remove file"
                                >
                                    ✕
                                </button>
                            </div>
                        </div>
                    ) : (
                        <div className="text-center py-4">
                            <div className="mx-auto w-14 h-14 rounded-full bg-blue-50 flex items-center justify-center mb-3 text-blue-600 text-2xl">
                                📄
                            </div>
                            <p className="text-base text-gray-800">
                                <span className="font-semibold text-blue-600">
                                    Click to upload
                                </span>{" "}
                                or drag & drop your PDF resume
                            </p>
                            <p className="text-xs text-gray-400 mt-1">
                                PDF format supported up to {formatSize(maxFileSize)}
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default FileUploader;

