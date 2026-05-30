import React, { useState, useRef } from "react";
import { X, UploadCloud, Video, AlertCircle, FileVideo } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { VideoClip } from "../types";

interface UploadModalProps {
  onClose: () => void;
  onUpload: (newClip: Omit<VideoClip, "id" | "likes" | "comments">) => void;
  userName: string;
}

export default function UploadModal({ onClose, onUpload, userName }: UploadModalProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const processFile = (file: File) => {
    if (!file.type.startsWith("video/")) {
      setError("Please select a valid video file (e.g., MP4, WebM, OGG).");
      setSelectedFile(null);
      setPreviewUrl(null);
      return;
    }
    
    // Check file size limit (let's suggest 50MB for clean performance)
    if (file.size > 50 * 1024 * 1024) {
      setError("File exceeds 50MB. Please use a shorter or lower-resolution clip for preview.");
      setSelectedFile(null);
      setPreviewUrl(null);
      return;
    }

    setError(null);
    setSelectedFile(file);
    const objUrl = URL.createObjectURL(file);
    setPreviewUrl(objUrl);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const triggerPicker = () => {
    fileInputRef.current?.click();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile || !title.trim()) {
      setError("Please provide a title and choose a video clip.");
      return;
    }

    if (previewUrl) {
      onUpload({
        authorName: userName || "Anonymous Creator",
        videoUrl: previewUrl,
        title: title.trim(),
        description: description.trim(),
        isUserUploaded: true,
      });
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 bg-black/85 z-55 flex items-center justify-center p-4 backdrop-blur-md">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-neutral-900 border border-neutral-800 rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]"
      >
        {/* Header */}
        <div className="p-5 border-b border-neutral-800/80 flex items-center justify-between bg-neutral-950/40">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-indigo-500/10 text-indigo-400 flex items-center justify-center border border-indigo-500/20">
              <Video className="w-4.5 h-4.5" />
            </div>
            <div>
              <h3 className="font-extrabold text-sm text-neutral-100">Upload New Clip</h3>
              <p className="text-[11px] text-neutral-500 font-medium">Add video to Nexus Reels</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-neutral-800 text-neutral-450 hover:text-neutral-200 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-5">
          {error && (
            <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-3 flex items-start gap-2.5 text-xs text-red-400">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Drag & Drop Space */}
          <div
            onDragEnter={handleDrag}
            onDragOver={handleDrag}
            onDragLeave={handleDrag}
            onDrop={handleDrop}
            onClick={previewUrl ? undefined : triggerPicker}
            className={`relative rounded-2xl border-2 border-dashed transition-all duration-200 flex flex-col items-center justify-center p-8 text-center cursor-pointer min-h-[220px] ${
              previewUrl 
                ? "border-neutral-800 bg-neutral-950/20 cursor-default" 
                : dragActive
                ? "border-indigo-500 bg-indigo-500/5"
                : "border-neutral-800 hover:border-neutral-700 bg-neutral-950/40"
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="video/*"
              onChange={handleFileChange}
              className="hidden"
            />

            {previewUrl ? (
              <div className="w-full flex flex-col items-center gap-3">
                <div className="relative aspect-video max-w-xs bg-black rounded-lg border border-neutral-800 overflow-hidden shadow-md">
                  <video
                    src={previewUrl}
                    controls
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex items-center gap-2 text-xs text-neutral-400 font-medium bg-neutral-900 border border-neutral-800 rounded-lg p-2.5 pr-4 pl-3.5 shadow-sm">
                  <FileVideo className="w-4 h-4 text-indigo-400 shrink-0" />
                  <span className="truncate max-w-[180px]">{selectedFile?.name}</span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setPreviewUrl(null);
                      setSelectedFile(null);
                    }}
                    className="text-red-400 hover:text-red-300 ml-2 font-bold hover:scale-105 transition-transform"
                  >
                    Change
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="p-4 bg-neutral-900 rounded-full border border-neutral-800 inline-flex shadow-sm">
                  <UploadCloud className="w-7 h-7 text-neutral-400" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-neutral-200">
                    Drag & Drop your video or <span className="text-indigo-400">browse</span>
                  </h4>
                  <p className="text-[10px] text-neutral-500 mt-1">
                    Supports high-fidelity media formats (MP4, WebM), up to 50MB size limit.
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Title Input */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-bold text-neutral-400 uppercase tracking-wider block">
              Clip Title
            </label>
            <input
              type="text"
              required
              maxLength={60}
              placeholder="e.g. Hiking up the scenic Yosemite Valley Trail!"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-3 outline-none focus:border-indigo-500 text-xs font-medium focus:ring-1 focus:ring-indigo-500/20 text-neutral-105 placeholder-neutral-600 transition-all duration-150"
            />
          </div>

          {/* Description Input */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-bold text-neutral-400 uppercase tracking-wider block">
              Highlight description (Optional)
            </label>
            <textarea
              maxLength={220}
              rows={3}
              placeholder="Tell people about your video! Add #yosemite #hike #adventure..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-3 outline-none focus:border-indigo-500 text-xs font-medium focus:ring-1 focus:ring-indigo-500/20 text-neutral-105 placeholder-neutral-600 transition-all duration-150 resize-none"
            />
          </div>

          {/* Form Actions */}
          <div className="flex gap-3 justify-end pt-3 border-t border-neutral-800/60 bg-neutral-950/-10 absolute bottom-0 left-0 right-0 p-5 px-6 relative bg-neutral-900 z-10">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl border border-neutral-800 hover:border-neutral-700 bg-neutral-950/20 text-neutral-400 hover:text-neutral-200 font-semibold text-xs transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!selectedFile || !title.trim()}
              className="px-6 py-2.5 rounded-xl bg-indigo-650 hover:bg-indigo-500 disabled:opacity-40 disabled:hover:bg-indigo-650 text-white font-bold text-xs shadow-md shadow-indigo-600/10 flex items-center gap-1.5 transition-all cursor-pointer"
            >
              Share Clip
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
