import React, { useState, useRef } from 'react';
import { Image as ImageIcon, MessageSquare, X, UploadCloud } from 'lucide-react';
import { InputMode } from '../types';

interface InputSectionProps {
  mode: InputMode;
  setMode: (mode: InputMode) => void;
  textInput: string;
  setTextInput: (text: string) => void;
  imageInput: string | null;
  setImageInput: (image: string | null) => void;
}

const InputSection: React.FC<InputSectionProps> = ({
  mode,
  setMode,
  textInput,
  setTextInput,
  imageInput,
  setImageInput
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragActive, setDragActive] = useState(false);

  const processFile = (file: File) => {
    if (file.size > 5 * 1024 * 1024) {
      alert("File too large. Please upload an image under 5MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = (event) => {
      setImageInput(event.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") setDragActive(true);
    else if (e.type === "dragleave") setDragActive(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) processFile(e.dataTransfer.files[0]);
  };

  return (
    <div className="w-full space-y-4">
      {/* Tabs */}
      <div className="flex p-1 bg-gray-100/80 rounded-2xl border border-gray-200/50">
        <button
          onClick={() => setMode(InputMode.TEXT)}
          className={`flex-1 flex items-center justify-center py-2.5 text-sm font-semibold rounded-xl transition-all ${mode === InputMode.TEXT
            ? 'bg-white text-pink-600 shadow-sm border border-pink-100'
            : 'text-gray-500 hover:text-gray-700'
            }`}
        >
          <MessageSquare size={16} className="mr-2" />
          Paste Text
        </button>
        <button
          onClick={() => setMode(InputMode.IMAGE)}
          className={`flex-1 flex items-center justify-center py-2.5 text-sm font-semibold rounded-xl transition-all ${mode === InputMode.IMAGE
            ? 'bg-white text-pink-600 shadow-sm border border-pink-100'
            : 'text-gray-500 hover:text-gray-700'
            }`}
        >
          <ImageIcon size={16} className="mr-2" />
          Upload Chat
        </button>
      </div>

      {/* Input Area */}
      <div className="relative">
        {mode === InputMode.TEXT ? (
          <textarea
            value={textInput}
            onChange={(e) => setTextInput(e.target.value)}
            placeholder="Paste the message here..."
            className="w-full h-44 p-5 rounded-2xl border-2 border-gray-100 bg-white focus:border-pink-300 focus:ring-4 focus:ring-pink-50 outline-none transition-all placeholder:text-gray-300 text-gray-700 text-lg shadow-inner"
          />
        ) : (
          <div
            className={`w-full h-44 rounded-2xl border-2 border-dashed flex flex-col items-center justify-center transition-all cursor-pointer relative overflow-hidden bg-gray-50/30 ${dragActive ? 'border-pink-500 bg-pink-50/30' : 'border-gray-200 hover:border-pink-300 hover:bg-white'
              }`}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
            onClick={() => !imageInput && fileInputRef.current?.click()}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => e.target.files?.[0] && processFile(e.target.files[0])}
            />

            {imageInput ? (
              <div className="w-full h-full relative group">
                <img src={imageInput} alt="Uploaded" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <button
                    onClick={(e) => { e.stopPropagation(); setImageInput(null); }}
                    className="bg-white text-red-500 p-2 rounded-full shadow-lg transform hover:scale-110 transition-transform"
                  >
                    <X size={20} />
                  </button>
                </div>
              </div>
            ) : (
              <div className="text-center p-6 space-y-2">
                <div className="w-14 h-14 bg-pink-100 text-pink-500 rounded-full flex items-center justify-center mx-auto shadow-sm">
                  <UploadCloud size={28} />
                </div>
                <div>
                  <p className="text-sm font-bold text-gray-700">Drop screenshot here</p>
                  <p className="text-xs text-gray-400">or click to browse</p>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default InputSection;