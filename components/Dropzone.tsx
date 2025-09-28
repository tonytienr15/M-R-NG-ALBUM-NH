import React, { useState, useCallback } from 'react';
import { UploadIcon } from './Icons';

interface DropzoneProps {
  onFileDrop: (files: FileList) => void;
  label: string;
  acceptedTypes?: string;
  className?: string;
  inputId: string;
}

export const Dropzone: React.FC<DropzoneProps> = ({ onFileDrop, label, acceptedTypes = "image/jpeg, image/png, image/webp", className = "h-48", inputId }) => {
  const [isDragging, setIsDragging] = useState(false);

  const handleDragEnter = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      onFileDrop(e.dataTransfer.files);
    }
  }, [onFileDrop]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onFileDrop(e.target.files);
    }
  };

  const baseClasses = "flex flex-col items-center justify-center w-full border-2 border-dashed rounded-lg cursor-pointer transition-colors duration-300";
  const inactiveClasses = "border-slate-700 bg-slate-800/50 hover:bg-slate-800";
  const activeClasses = "border-blue-500 bg-blue-900/50";

  return (
    <div
      className={`${baseClasses} ${isDragging ? activeClasses : inactiveClasses} ${className}`}
      onDragEnter={handleDragEnter}
      onDragLeave={handleDragLeave}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
      onClick={() => document.getElementById(inputId)?.click()}
    >
      <div className="flex flex-col items-center justify-center pt-5 pb-6 text-center">
        <UploadIcon className="w-10 h-10 mb-3 text-slate-400" />
        <p className="mb-2 text-sm text-slate-400">
          <span className="font-semibold">{label}</span>
        </p>
        <p className="text-xs text-slate-500">JPG, PNG, WEBP (min. 1600px cạnh dài)</p>
      </div>
      <input id={inputId} type="file" className="hidden" accept={acceptedTypes} onChange={handleFileChange} multiple />
    </div>
  );
};