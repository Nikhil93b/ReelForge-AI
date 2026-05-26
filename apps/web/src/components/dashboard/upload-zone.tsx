"use client";

import { useState, useCallback } from "react";
import { Upload, X, FileVideo, AlertCircle, Loader2, CheckCircle2 } from "lucide-react";
import { Button } from "@reelforge/ui";

interface UploadZoneProps {
  onFileSelect?: (file: File) => void;
  onUploadComplete?: (uploadData: any) => void;
}

export function UploadZone({ onFileSelect, onUploadComplete }: UploadZoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadStatus, setUploadStatus] = useState<"idle" | "uploading" | "complete" | "error">("idle");

  const ALLOWED_TYPES = [
    "video/mp4",
    "video/quicktime",
    "video/x-msvideo",
    "video/x-matroska",
    "video/webm",
  ];
  const MAX_SIZE = 2 * 1024 * 1024 * 1024; // 2GB

  const validateFile = (file: File): boolean => {
    setError(null);

    if (!ALLOWED_TYPES.includes(file.type)) {
      setError("Invalid file type. Please upload MP4, MOV, AVI, MKV, or WebM.");
      return false;
    }

    if (file.size > MAX_SIZE) {
      setError("File size exceeds 2GB limit.");
      return false;
    }

    return true;
  };

  const handleFile = useCallback(
    (file: File) => {
      if (validateFile(file)) {
        setSelectedFile(file);
        onFileSelect?.(file);
      }
    },
    [onFileSelect]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      setIsDragging(false);

      const files = Array.from(e.dataTransfer.files);
      if (files.length > 0) {
        handleFile(files[0]);
      }
    },
    [handleFile]
  );

  const handleDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleFileInput = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = e.target.files;
      if (files && files.length > 0) {
        handleFile(files[0]);
      }
    },
    [handleFile]
  );

  const handleRemoveFile = () => {
    setSelectedFile(null);
    setError(null);
    setUploadProgress(0);
    setUploadStatus("idle");
  };

  const handleUpload = async () => {
    if (!selectedFile) return;

    setIsUploading(true);
    setUploadStatus("uploading");
    setError(null);

    try {
      const initiateResponse = await fetch("/api/upload/initiate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          filename: selectedFile.name,
          contentType: selectedFile.type,
          fileSize: selectedFile.size,
        }),
      });

      if (!initiateResponse.ok) {
        throw new Error("Failed to initiate upload");
      }

      const { uploadId, key, uploadUrl } = await initiateResponse.json();

      const xhr = new XMLHttpRequest();
      xhr.upload.addEventListener("progress", (e) => {
        if (e.lengthComputable) {
          const progress = Math.round((e.loaded / e.total) * 100);
          setUploadProgress(progress);
        }
      });

      xhr.addEventListener("load", async () => {
        if (xhr.status === 200) {
          const completeResponse = await fetch("/api/upload/complete", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              uploadId,
              key,
              filename: selectedFile.name,
              size: selectedFile.size,
              mimeType: selectedFile.type,
            }),
          });

          if (!completeResponse.ok) {
            throw new Error("Failed to complete upload");
          }

          const completeData = await completeResponse.json();
          setUploadStatus("complete");
          setIsUploading(false);
          onUploadComplete?.(completeData);
        } else {
          throw new Error("Upload failed");
        }
      });

      xhr.addEventListener("error", () => {
        throw new Error("Upload failed");
      });

      xhr.open("PUT", uploadUrl);
      xhr.send(selectedFile);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
      setUploadStatus("error");
      setIsUploading(false);
    }
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + " " + sizes[i];
  };

  if (selectedFile) {
    return (
      <div className="border-2 border-dashed rounded-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
              {uploadStatus === "complete" ? (
                <CheckCircle2 className="h-6 w-6 text-green-600" />
              ) : uploadStatus === "uploading" ? (
                <Loader2 className="h-6 w-6 text-primary animate-spin" />
              ) : (
                <FileVideo className="h-6 w-6 text-primary" />
              )}
            </div>
            <div>
              <p className="font-medium">{selectedFile.name}</p>
              <p className="text-sm text-muted-foreground">
                {formatFileSize(selectedFile.size)}
              </p>
            </div>
          </div>
          {!isUploading && (
            <button
              onClick={handleRemoveFile}
              className="p-2 hover:bg-muted rounded-lg transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>

        {uploadStatus === "uploading" && (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Uploading...</span>
              <span className="font-medium">{uploadProgress}%</span>
            </div>
            <div className="h-2 bg-muted rounded-full overflow-hidden">
              <div
                className="h-full bg-primary transition-all duration-300"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
          </div>
        )}

        {uploadStatus === "complete" && (
          <div className="flex items-center gap-2 text-sm text-green-600">
            <CheckCircle2 className="h-4 w-4" />
            <span>Upload completed successfully</span>
          </div>
        )}

        {uploadStatus === "error" && (
          <div className="flex items-center gap-2 text-sm text-destructive">
            <AlertCircle className="h-4 w-4" />
            <span>{error}</span>
          </div>
        )}

        {uploadStatus === "idle" && (
          <Button onClick={handleUpload} className="w-full">
            <Upload className="mr-2 h-4 w-4" />
            Upload Video
          </Button>
        )}
      </div>
    );
  }

  return (
    <div>
      <div
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        className={`
          border-2 border-dashed rounded-lg p-12 text-center transition-colors
          ${isDragging ? "border-primary bg-primary/5" : "border-muted-foreground/25 hover:border-primary/50"}
        `}
      >
        <input
          type="file"
          accept="video/*"
          onChange={handleFileInput}
          className="hidden"
          id="file-upload"
        />
        <label
          htmlFor="file-upload"
          className="cursor-pointer flex flex-col items-center gap-4"
        >
          <div
            className={`
              flex h-16 w-16 items-center justify-center rounded-full
              ${isDragging ? "bg-primary text-primary-foreground" : "bg-muted"}
            `}
          >
            <Upload className="h-8 w-8" />
          </div>
          <div>
            <p className="text-lg font-medium">
              {isDragging ? "Drop your video here" : "Drag and drop your video"}
            </p>
            <p className="text-sm text-muted-foreground mt-1">
              or click to browse
            </p>
          </div>
        </label>
      </div>

      {error && uploadStatus === "idle" && (
        <div className="flex items-center gap-2 mt-4 text-sm text-destructive">
          <AlertCircle className="h-4 w-4" />
          <p>{error}</p>
        </div>
      )}
    </div>
  );
}
