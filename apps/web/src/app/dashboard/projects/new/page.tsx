"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/ui/components/card";
import { Button } from "@/ui/components/button";
import { Input } from "@/ui/components/input";
import { Label } from "@/ui/components/label";
import { Switch } from "@/ui/components/switch";
import { ArrowLeft, Upload as UploadIcon, X, Music, Video, Download, CheckCircle, Clock, XCircle } from "lucide-react";
import Link from "next/link";

interface User {
  id: string;
  name: string;
  email: string;
}

export default function NewProjectPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [projectName, setProjectName] = useState("");
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [audioUploading, setAudioUploading] = useState(false);
  const [audioUrl, setAudioUrl] = useState("");
  const [videoFiles, setVideoFiles] = useState<File[]>([]);
  const [videoUploading, setVideoUploading] = useState(false);
  const [videoUrls, setVideoUrls] = useState<string[]>([]);
  
  // AI Configuration states
  const [beatDetectionSync, setBeatDetectionSync] = useState(true);
  const [aiSuggestedTransitions, setAiSuggestedTransitions] = useState(true);
  const [aiPrompt, setAiPrompt] = useState("");
  
  // Processing states
  const [isSynthesizing, setIsSynthesizing] = useState(false);
  const [processingStatus, setProcessingStatus] = useState<{
    audioAnalyzed: boolean;
    videoProcessed: boolean;
    aiSynthesis: 'pending' | 'in-progress' | 'completed';
  }>({
    audioAnalyzed: false,
    videoProcessed: false,
    aiSynthesis: 'pending',
  });
  
  // Project and reel output
  const [projectId, setProjectId] = useState<string | null>(null);
  const [reelUrl, setReelUrl] = useState<string | null>(null);
  const [credits, setCredits] = useState<number | null>(null);
  
  // Drag and drop states
  const [audioDragOver, setAudioDragOver] = useState(false);
  const [videoDragOver, setVideoDragOver] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("token");
    const userData = localStorage.getItem("user");
    
    if (!token || !userData) {
      router.push("/auth/signin");
      return;
    }

    try {
      setUser(JSON.parse(userData));
    } catch (error) {
      router.push("/auth/signin");
    } finally {
      setIsLoading(false);
    }

    // Fetch user credits
    fetchCredits(token);
  }, [router]);

  async function fetchCredits(token: string) {
    try {
      const response = await fetch("/api/user/credits", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (response.ok) {
        const data = await response.json();
        setCredits(data.credits);
      }
    } catch (error) {
      console.error("Failed to fetch credits:", error);
    }
  }

  // File size validation constants
  const MAX_AUDIO_SIZE = 50 * 1024 * 1024; // 50MB
  const MAX_VIDEO_SIZE = 100 * 1024 * 1024; // 100MB
  const MAX_VIDEO_CLIPS = 10;

  function validateAudioFile(file: File): { valid: boolean; error?: string } {
    const validFormats = ['audio/mpeg', 'audio/wav', 'audio/m4a', 'audio/mp3', 'audio/x-m4a'];
    
    if (!validFormats.includes(file.type)) {
      return { valid: false, error: "Invalid file format. Please upload MP3, WAV, or M4A." };
    }
    
    if (file.size > MAX_AUDIO_SIZE) {
      return { valid: false, error: `File size exceeds 50MB limit. Your file is ${(file.size / (1024 * 1024)).toFixed(2)}MB.` };
    }
    
    return { valid: true };
  }

  function validateVideoFile(file: File): { valid: boolean; error?: string } {
    const validFormats = ['video/mp4', 'video/quicktime', 'video/webm', 'video/x-msvideo'];
    
    if (!validFormats.includes(file.type)) {
      return { valid: false, error: "Invalid video format. Please upload MP4, MOV, or WebM." };
    }
    
    if (file.size > MAX_VIDEO_SIZE) {
      return { valid: false, error: `File size exceeds 100MB limit. Your file is ${(file.size / (1024 * 1024)).toFixed(2)}MB.` };
    }
    
    return { valid: true };
  }

  async function handleAudioUpload(file: File) {
    const validation = validateAudioFile(file);
    if (!validation.valid) {
      setError(validation.error || "Invalid file");
      return;
    }

    setAudioUploading(true);
    setError("");

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("type", "audio");

      const token = localStorage.getItem("token");
      const response = await fetch("/api/upload", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Failed to upload audio");
        return;
      }

      setAudioUrl(data.url);
      setAudioFile(file);
    } catch (err) {
      console.error("Audio upload error:", err);
      setError("An error occurred while uploading audio. Please try again.");
    } finally {
      setAudioUploading(false);
    }
  }

  function handleAudioInputChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) {
      handleAudioUpload(file);
    }
  }

  async function handleVideoUpload(files: File[]) {
    if (videoFiles.length + files.length > MAX_VIDEO_CLIPS) {
      setError(`Maximum ${MAX_VIDEO_CLIPS} video clips allowed. You currently have ${videoFiles.length} clips.`);
      return;
    }

    // Validate all files first
    for (const file of files) {
      const validation = validateVideoFile(file);
      if (!validation.valid) {
        setError(validation.error || "Invalid video file");
        return;
      }
    }

    setVideoUploading(true);
    setError("");

    try {
      const token = localStorage.getItem("token");
      const uploadPromises = files.map(async (file) => {
        const formData = new FormData();
        formData.append("file", file);
        formData.append("type", "video");

        const response = await fetch("/api/upload", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        });

        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.error || "Failed to upload video");
        }
        return { url: data.url, file };
      });

      const results = await Promise.all(uploadPromises);
      setVideoUrls((prev) => [...prev, ...results.map(r => r.url)]);
      setVideoFiles((prev) => [...prev, ...results.map(r => r.file)]);
    } catch (err) {
      console.error("Video upload error:", err);
      setError("An error occurred while uploading videos. Please try again.");
    } finally {
      setVideoUploading(false);
    }
  }

  function handleVideoInputChange(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files || []);
    if (files.length > 0) {
      handleVideoUpload(files);
    }
  }

  function removeAudio() {
    setAudioFile(null);
    setAudioUrl("");
  }

  function removeVideo(index: number) {
    setVideoFiles((prev) => prev.filter((_, i) => i !== index));
    setVideoUrls((prev) => prev.filter((_, i) => i !== index));
  }

  // Drag and drop handlers
  function handleAudioDragOver(e: React.DragEvent) {
    e.preventDefault();
    setAudioDragOver(true);
  }

  function handleAudioDragLeave(e: React.DragEvent) {
    e.preventDefault();
    setAudioDragOver(false);
  }

  function handleAudioDrop(e: React.DragEvent) {
    e.preventDefault();
    setAudioDragOver(false);
    
    const file = e.dataTransfer.files[0];
    if (file) {
      handleAudioUpload(file);
    }
  }

  function handleVideoDragOver(e: React.DragEvent) {
    e.preventDefault();
    setVideoDragOver(true);
  }

  function handleVideoDragLeave(e: React.DragEvent) {
    e.preventDefault();
    setVideoDragOver(false);
  }

  function handleVideoDrop(e: React.DragEvent) {
    e.preventDefault();
    setVideoDragOver(false);
    
    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      handleVideoUpload(files);
    }
  }

  async function startSynthesis() {
    if (!audioFile || videoFiles.length === 0) {
      setError("Please upload both audio and video clips");
      return;
    }

    if (!projectName.trim()) {
      setError("Please enter a project name");
      return;
    }

    setIsSynthesizing(true);
    setError("");
    setProcessingStatus(prev => ({ ...prev, aiSynthesis: 'in-progress' }));

    try {
      const token = localStorage.getItem("token");
      
      // First, create the project
      const projectResponse = await fetch("/api/projects", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ 
          name: projectName,
          audioUrl,
          videoUrls
        }),
      });

      if (!projectResponse.ok) {
        const data = await projectResponse.json();
        throw new Error(data.error || "Failed to create project");
      }

      const projectData = await projectResponse.json();
      setProjectId(projectData.id);

      // Start the synthesis process
      setProcessingStatus(prev => ({ ...prev, audioAnalyzed: true, videoProcessed: true }));
      
      const synthesisResponse = await fetch(`/api/projects/${projectData.id}/synthesize`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          beatDetectionSync,
          aiSuggestedTransitions,
          aiPrompt
        }),
      });

      if (!synthesisResponse.ok) {
        const data = await synthesisResponse.json();
        throw new Error(data.error || "Failed to start synthesis");
      }

      setProcessingStatus(prev => ({ ...prev, videoProcessed: true }));

      // Poll for synthesis completion
      const pollInterval = setInterval(async () => {
        try {
          const statusResponse = await fetch(`/api/projects/${projectData.id}/status`, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          });

          if (!statusResponse.ok) {
            throw new Error("Failed to check status");
          }

          const statusData = await statusResponse.json();

          if (statusData.status === 'completed') {
            clearInterval(pollInterval);
            setReelUrl(statusData.reelUrl);
            setProcessingStatus(prev => ({ ...prev, aiSynthesis: 'completed' }));
            setIsSynthesizing(false);
          } else if (statusData.status === 'failed') {
            clearInterval(pollInterval);
            throw new Error(statusData.error || "Synthesis failed");
          }
        } catch (err) {
          clearInterval(pollInterval);
          throw err;
        }
      }, 2000); // Poll every 2 seconds

    } catch (err) {
      console.error("Synthesis error:", err);
      setError(err instanceof Error ? err.message : "An error occurred during synthesis. Please try again.");
      setIsSynthesizing(false);
      setProcessingStatus(prev => ({ ...prev, aiSynthesis: 'pending', audioAnalyzed: false, videoProcessed: false }));
    }
  }

  function cancelSynthesis() {
    setIsSynthesizing(false);
    setProcessingStatus(prev => ({ ...prev, aiSynthesis: 'pending', audioAnalyzed: false, videoProcessed: false }));
    setError("");
  }

  async function handleDownload() {
    if (!reelUrl) return;

    try {
      const response = await fetch(reelUrl);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${projectName || 'reel'}.mp4`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (err) {
      console.error("Download error:", err);
      setError("Failed to download reel. Please try again.");
    }
  }

  async function handleSocialShare(platform: 'tiktok' | 'instagram' | 'youtube') {
    if (!reelUrl) return;

    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`/api/projects/${projectId}/share`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ platform, reelUrl }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || `Failed to share to ${platform}`);
      }

      const data = await response.json();
      if (data.shareUrl) {
        window.open(data.shareUrl, '_blank');
      } else {
        setError(`Shared to ${platform} successfully`);
      }
    } catch (err) {
      console.error("Share error:", err);
      setError(err instanceof Error ? err.message : `Failed to share to ${platform}`);
    }
  }

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-lg">Loading...</div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Page Header */}
      <div className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="flex items-center gap-4 px-6 py-4">
          <Button variant="ghost" size="icon" asChild>
            <Link href="/dashboard/projects">
              <ArrowLeft className="h-5 w-5" />
            </Link>
          </Button>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">ReelForge AI Studio</h1>
            <p className="text-sm text-muted-foreground">
              Create AI-powered video reels
            </p>
          </div>
        </div>
      </div>

      {/* Two-Column Layout */}
      <div className="flex gap-6 p-6">
        {/* Left Column - Main Workspace (65%) */}
        <div className="flex-1 space-y-6 max-w-[65%]">
          {error && (
            <div className="bg-destructive/10 text-destructive p-3 rounded-md text-sm">
              {error}
            </div>
          )}

          {/* Project Name Input */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Project Name</CardTitle>
              <CardDescription>
                Give your reel project a name
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <Label htmlFor="project-name">Project Name</Label>
                <Input
                  id="project-name"
                  value={projectName}
                  onChange={(e) => setProjectName(e.target.value)}
                  placeholder="Enter project name"
                  disabled={isSynthesizing}
                  maxLength={100}
                />
                <p className="text-xs text-muted-foreground">
                  {projectName.length}/100 characters
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Step 1: Audio Upload */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">STEP 1: Upload Your Reel Audio (REQUIRED)</CardTitle>
              <CardDescription>
                Upload your audio file to create the beat-synced reel
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div 
                className={`border-2 rounded-lg p-8 transition-colors ${
                  audioDragOver ? 'border-primary bg-primary/5' : 'border-dashed hover:border-primary/50'
                }`}
                onDragOver={handleAudioDragOver}
                onDragLeave={handleAudioDragLeave}
                onDrop={handleAudioDrop}
              >
                {audioFile ? (
                  <div className="flex items-center justify-between bg-muted p-4 rounded-md">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                        <Music className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <p className="text-sm font-medium">{audioFile.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {(audioFile.size / (1024 * 1024)).toFixed(2)} MB
                        </p>
                      </div>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={removeAudio}
                      disabled={isSynthesizing}
                    >
                      <X className="h-5 w-5" />
                    </Button>
                  </div>
                ) : (
                  <div className="text-center">
                    <Input
                      type="file"
                      accept="audio/*"
                      onChange={handleAudioInputChange}
                      disabled={audioUploading || isSynthesizing}
                      className="hidden"
                      id="audio-upload"
                    />
                    <label
                      htmlFor="audio-upload"
                      className="cursor-pointer inline-flex flex-col items-center gap-3"
                    >
                      <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center">
                        <UploadIcon className="h-8 w-8 text-primary" />
                      </div>
                      <div>
                        <p className="text-sm font-medium">
                          {audioUploading ? "Uploading..." : "Click to upload or drag and drop"}
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">
                          MP3, WAV, M4A (up to 50MB)
                        </p>
                      </div>
                    </label>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Step 2: Video Upload & Gallery */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">STEP 2: Select Your Video Clips (REQUIRED)</CardTitle>
              <CardDescription>
                Upload up to 10 video clips for your reel
              </CardDescription>
            </CardHeader>
            <CardContent>
              {videoFiles.length > 0 ? (
                <div className="space-y-4">
                  {/* Horizontal Asset Gallery */}
                  <div className="flex gap-3 overflow-x-auto pb-2">
                    {videoFiles.map((file, index) => (
                      <div key={index} className="flex-shrink-0 w-32 group">
                        <div className="relative aspect-[9/16] bg-muted rounded-lg overflow-hidden">
                          <div className="absolute inset-0 flex items-center justify-center">
                            <Video className="h-8 w-8 text-muted-foreground" />
                          </div>
                          <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                            <Button
                              type="button"
                              variant="destructive"
                              size="icon"
                              onClick={() => removeVideo(index)}
                              disabled={isSynthesizing}
                            >
                              <X className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                        <p className="text-xs text-center mt-2 truncate">{file.name}</p>
                      </div>
                    ))}
                    {videoFiles.length < 10 && (
                      <div className="flex-shrink-0 w-32">
                        <div className="aspect-[9/16] border-2 border-dashed rounded-lg flex items-center justify-center hover:border-primary/50 transition-colors cursor-pointer">
                          <Input
                            type="file"
                            accept="video/*"
                            multiple
                            onChange={handleVideoInputChange}
                            disabled={videoUploading || isSynthesizing}
                            className="hidden"
                            id={`video-upload-add`}
                          />
                          <label htmlFor={`video-upload-add`} className="cursor-pointer">
                            <div className="flex flex-col items-center gap-2">
                              <UploadIcon className="h-6 w-6 text-muted-foreground" />
                              <span className="text-xs text-muted-foreground">+</span>
                            </div>
                          </label>
                        </div>
                        <p className="text-xs text-center mt-2">Add clip</p>
                      </div>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {videoFiles.length}/10 clips uploaded
                  </p>
                </div>
              ) : (
                <div 
                  className={`border-2 rounded-lg p-8 transition-colors ${
                    videoDragOver ? 'border-primary bg-primary/5' : 'border-dashed hover:border-primary/50'
                  }`}
                  onDragOver={handleVideoDragOver}
                  onDragLeave={handleVideoDragLeave}
                  onDrop={handleVideoDrop}
                >
                  <div className="text-center">
                    <Input
                      type="file"
                      accept="video/*"
                      multiple
                      onChange={handleVideoInputChange}
                      disabled={videoUploading || isSynthesizing}
                      className="hidden"
                      id="video-upload"
                    />
                    <label
                      htmlFor="video-upload"
                      className="cursor-pointer inline-flex flex-col items-center gap-3"
                    >
                      <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center">
                        <UploadIcon className="h-8 w-8 text-primary" />
                      </div>
                      <div>
                        <p className="text-sm font-medium">
                          {videoUploading ? "Uploading..." : "Click to upload or drag and drop"}
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">
                          MP4, MOV, WebM (up to 100MB each, max 10 clips)
                        </p>
                      </div>
                    </label>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Step 3: AI Configuration */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">STEP 3: Configure Your AI Prompt</CardTitle>
              <CardDescription>
                Customize how AI processes your video
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Toggle Switches */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="beat-detection" className="text-sm font-medium">
                      Enable Beat Detection Sync
                    </Label>
                    <p className="text-xs text-muted-foreground mt-1">
                      Sync video cuts to music beats automatically
                    </p>
                  </div>
                  <Switch
                    id="beat-detection"
                    checked={beatDetectionSync}
                    onCheckedChange={setBeatDetectionSync}
                    disabled={isSynthesizing}
                  />
                </div>
                
                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="ai-transitions" className="text-sm font-medium">
                      Use AI Suggested Transitions
                    </Label>
                    <p className="text-xs text-muted-foreground mt-1">
                      Let AI choose optimal transition effects
                    </p>
                  </div>
                  <Switch
                    id="ai-transitions"
                    checked={aiSuggestedTransitions}
                    onCheckedChange={setAiSuggestedTransitions}
                    disabled={isSynthesizing}
                  />
                </div>
              </div>

              {/* AI Prompt Text Area */}
              <div className="space-y-2">
                <Label htmlFor="ai-prompt" className="text-sm font-medium">
                  AI Instructions (Optional)
                </Label>
                <textarea
                  id="ai-prompt"
                  value={aiPrompt}
                  onChange={(e) => setAiPrompt(e.target.value)}
                  disabled={isSynthesizing}
                  placeholder="e.g., Edit these clips to the main beat of the song. Use slow-motion on the sunset clip during the crescendo. Add dynamic light leaks and whip-pan transitions..."
                  className="flex min-h-[120px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 resize-none"
                />
              </div>
            </CardContent>
          </Card>

          {/* Bottom Status Bar */}
          <Card className="sticky bottom-6">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-6">
                  <div className="flex items-center gap-2 text-sm">
                    {processingStatus.audioAnalyzed ? (
                      <CheckCircle className="h-5 w-5 text-green-500" />
                    ) : (
                      <Clock className="h-5 w-5 text-muted-foreground" />
                    )}
                    <span className={processingStatus.audioAnalyzed ? "text-green-600" : "text-muted-foreground"}>
                      Audio Analyzed
                    </span>
                  </div>
                  
                  <div className="flex items-center gap-2 text-sm">
                    {processingStatus.videoProcessed ? (
                      <CheckCircle className="h-5 w-5 text-green-500" />
                    ) : (
                      <Clock className="h-5 w-5 text-muted-foreground" />
                    )}
                    <span className={processingStatus.videoProcessed ? "text-green-600" : "text-muted-foreground"}>
                      Video Clips Processed
                    </span>
                  </div>
                  
                  <div className="flex items-center gap-2 text-sm">
                    {processingStatus.aiSynthesis === 'completed' ? (
                      <CheckCircle className="h-5 w-5 text-green-500" />
                    ) : processingStatus.aiSynthesis === 'in-progress' ? (
                      <Clock className="h-5 w-5 text-blue-500 animate-spin" />
                    ) : (
                      <Clock className="h-5 w-5 text-muted-foreground" />
                    )}
                    <span className={
                      processingStatus.aiSynthesis === 'completed' ? "text-green-600" :
                      processingStatus.aiSynthesis === 'in-progress' ? "text-blue-600" :
                      "text-muted-foreground"
                    }>
                      {processingStatus.aiSynthesis === 'completed' ? 'AI Synthesis Complete' :
                       processingStatus.aiSynthesis === 'in-progress' ? 'AI Synthesis in Progress' :
                       'AI Synthesis Pending'}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  {isSynthesizing ? (
                    <>
                      <Button disabled>
                        Synthesizing...
                      </Button>
                      <Button
                        variant="outline"
                        onClick={cancelSynthesis}
                      >
                        Cancel
                      </Button>
                    </>
                  ) : (
                    <Button
                      onClick={startSynthesis}
                      disabled={!audioFile || videoFiles.length === 0 || isSynthesizing || !projectName.trim()}
                    >
                      Start Synthesis
                    </Button>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column - Preview & Delivery Sidebar (35%) */}
        <div className="w-[35%] space-y-4">
          <div className="sticky top-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Preview & Options</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Video Player */}
                <div className="aspect-[9/16] bg-muted rounded-lg flex flex-col items-center justify-center border-2 border-dashed overflow-hidden">
                  {processingStatus.aiSynthesis === 'completed' && reelUrl ? (
                    <video 
                      className="w-full h-full object-contain"
                      controls
                      src={reelUrl}
                    >
                      Your browser does not support the video tag.
                    </video>
                  ) : processingStatus.aiSynthesis === 'completed' ? (
                    <div className="text-center">
                      <Video className="h-12 w-12 text-green-500 mx-auto mb-2" />
                      <p className="text-sm font-medium text-green-600">Reel Ready!</p>
                    </div>
                  ) : (
                    <div className="text-center">
                      <Clock className="h-12 w-12 text-muted-foreground mx-auto mb-2" />
                      <p className="text-sm text-muted-foreground">
                        Synthesizing Reel Preview
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        (Visible after Generation)
                      </p>
                    </div>
                  )}
                </div>

                {/* Download Button */}
                <Button
                  className="w-full"
                  disabled={processingStatus.aiSynthesis !== 'completed' || !reelUrl}
                  size="lg"
                  onClick={handleDownload}
                >
                  <Download className="mr-2 h-4 w-4" />
                  Download Reel (MP4)
                </Button>

                {/* Social Share Section */}
                <div className="pt-4 border-t">
                  <p className="text-sm font-medium mb-3">Publish to Socials</p>
                  <div className="flex items-center gap-3">
                    <Button
                      variant="outline"
                      size="icon"
                      disabled={processingStatus.aiSynthesis !== 'completed' || !reelUrl}
                      className="flex-1"
                      title="TikTok"
                      onClick={() => handleSocialShare('tiktok')}
                    >
                      <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z"/>
                      </svg>
                    </Button>
                    <Button
                      variant="outline"
                      size="icon"
                      disabled={processingStatus.aiSynthesis !== 'completed' || !reelUrl}
                      className="flex-1"
                      title="Instagram Reels"
                      onClick={() => handleSocialShare('instagram')}
                    >
                      <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M7.75 2h8.5A5.75 5.75 0 0 1 22 7.75v8.5A5.75 5.75 0 0 1 16.25 22H7.75A5.75 5.75 0 0 1 2 16.25V7.75A5.75 5.75 0 0 1 7.75 2zm0 1.5A4.25 4.25 0 0 0 3.5 7.75v8.5A4.25 4.25 0 0 0 7.75 20.5h8.5A4.25 4.25 0 0 0 20.5 16.25V7.75A4.25 4.25 0 0 0 16.25 3.5H7.75zM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10zm0 1.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7zm5.25-3.5a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5z"/>
                      </svg>
                    </Button>
                    <Button
                      variant="outline"
                      size="icon"
                      disabled={processingStatus.aiSynthesis !== 'completed' || !reelUrl}
                      className="flex-1"
                      title="YouTube Shorts"
                      onClick={() => handleSocialShare('youtube')}
                    >
                      <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M10 15l5.19-3L10 9v6m11.56-7.83c.13.47.22 1.1.28 1.9.07.8.1 1.49.1 2.09L22 12c0 2.19-.16 3.8-.44 4.83-.25.9-.83 1.48-1.73 1.73-.47.13-1.33.22-2.65.28-1.3.07-2.49.1-3.59.1L12 19c-4.19 0-6.8-.16-7.83-.44-.9-.25-1.48-.83-1.73-1.73-.13-.47-.22-1.1-.28-1.9-.07-.8-.1-1.49-.1-2.09L2 12c0-2.19.16-3.8.44-4.83.25-.9.83-1.48 1.73-1.73.47-.13 1.33-.22 2.65-.28 1.3-.07 2.49-.1 3.59-.1L12 5c4.19 0 6.8.16 7.83.44.9.25 1.48.83 1.73 1.73z"/>
                      </svg>
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
