'use client';

import { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { Image as ImageIcon, UploadCloud, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import api from '@/lib/api';

export default function MediaLibraryPage() {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [uploading, setUploading] = useState(false);
    const [successMessage, setSuccessMessage] = useState<string | null>(null);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setSelectedFile(file);
            const objectUrl = URL.createObjectURL(file);
            setPreviewUrl(objectUrl);
            setSuccessMessage(null);
            setErrorMessage(null);
        }
    };

    const handleUploadClick = () => {
        fileInputRef.current?.click();
    };

    const uploadFile = async () => {
        if (!selectedFile) return;

        setUploading(true);
        setSuccessMessage(null);
        setErrorMessage(null);

        try {
            const formData = new FormData();
            formData.append('file', selectedFile);
            formData.append('type', 'image'); // Modify type based on your API

            // The API interceptor expects standard object data to encrypt
            // However, our interceptor code ignores FormData, which is correct for multipart forms.
            const response = await api.post('/cms/media/upload', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });

            if (response.data.success) {
                setSuccessMessage('File uploaded successfully!');
                setSelectedFile(null);
                setPreviewUrl(null);
            } else {
                setErrorMessage(response.data.message || 'Upload failed');
            }
        } catch (error: any) {
            console.error('Upload Error:', error);
            setErrorMessage(error.response?.data?.message || 'An error occurred during upload.');
        } finally {
            setUploading(false);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-white flex items-center gap-2">
                        <ImageIcon className="w-6 h-6 text-blue-500" />
                        Media Library
                    </h1>
                    <p className="text-slate-400 mt-1">Upload and manage media files for your articles.</p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Upload Section */}
                <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="glass rounded-2xl p-8"
                >
                    <h2 className="text-xl font-semibold text-white mb-6">Upload New Media</h2>
                    
                    <input 
                        type="file" 
                        ref={fileInputRef} 
                        onChange={handleFileSelect} 
                        className="hidden" 
                        accept="image/*,video/*,application/pdf"
                    />

                    <div 
                        onClick={handleUploadClick}
                        className="border-2 border-dashed border-slate-700 hover:border-blue-500 rounded-2xl p-12 text-center transition-colors cursor-pointer group"
                    >
                        <div className="w-16 h-16 bg-blue-500/10 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                            <UploadCloud className="w-8 h-8 text-blue-500" />
                        </div>
                        <p className="text-slate-300 font-medium mb-1">Click or drag file to this area to upload</p>
                        <p className="text-sm text-slate-500">Supports JPG, PNG, GIF, MP4, PDF up to 10MB</p>
                    </div>

                    {selectedFile && (
                        <div className="mt-6">
                            <h3 className="text-sm font-medium text-slate-400 mb-3">Selected File:</h3>
                            <div className="bg-slate-900/50 p-4 rounded-xl flex flex-col gap-4 border border-slate-800">
                                {previewUrl && selectedFile.type.startsWith('image/') && (
                                    <div className="relative w-full h-48 rounded-lg overflow-hidden bg-slate-800 flex items-center justify-center">
                                        <img src={previewUrl} alt="Preview" className="max-h-full max-w-full object-contain" />
                                    </div>
                                )}
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-3 overflow-hidden">
                                        <div className="p-2 bg-blue-500/10 rounded text-blue-400">
                                            <ImageIcon size={16} />
                                        </div>
                                        <div className="truncate">
                                            <p className="text-sm font-medium text-slate-200 truncate">{selectedFile.name}</p>
                                            <p className="text-xs text-slate-500">{(selectedFile.size / 1024 / 1024).toFixed(2)} MB</p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <button
                                onClick={uploadFile}
                                disabled={uploading}
                                className="mt-4 w-full btn-primary py-3 flex justify-center items-center gap-2"
                            >
                                {uploading ? (
                                    <>
                                        <Loader2 className="w-5 h-5 animate-spin" />
                                        Uploading...
                                    </>
                                ) : (
                                    <>
                                        <UploadCloud className="w-5 h-5" />
                                        Confirm Upload
                                    </>
                                )}
                            </button>
                        </div>
                    )}

                    {successMessage && (
                        <div className="mt-4 p-4 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-xl flex items-center gap-3">
                            <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
                            <span className="text-sm">{successMessage}</span>
                        </div>
                    )}

                    {errorMessage && (
                        <div className="mt-4 p-4 bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl flex items-center gap-3">
                            <AlertCircle className="w-5 h-5 flex-shrink-0" />
                            <span className="text-sm">{errorMessage}</span>
                        </div>
                    )}
                </motion.div>

                {/* Info / Recent section */}
                <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="glass rounded-2xl p-8 flex flex-col items-center justify-center text-center text-slate-400 min-h-[400px]"
                >
                    <ImageIcon className="w-16 h-16 text-slate-700 mb-4 opacity-50" />
                    <p className="mb-2">Media browsing is currently restricted to URL references.</p>
                    <p className="text-sm text-slate-500">File uploads directly interface with the MediaController endpoint to store assets in local storage or S3 configured via Laravel backend. Ensure you verify the output URL on successful upload for use in Articles.</p>
                </motion.div>
            </div>
        </div>
    );
}
