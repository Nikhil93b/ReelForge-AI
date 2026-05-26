"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/ui/components/card";
import { Button } from "@/ui/components/button";
import { Input } from "@/ui/components/input";
import { Label } from "@/ui/components/label";
import { ArrowLeft, Save, Upload as UploadIcon, X, Music, Video } from "lucide-react";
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
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [audioUploading, setAudioUploading] = useState(false);
  const [audioUrl, setAudioUrl] = useState("");
  const [videoFiles, setVideoFiles] = useState<File[]>([]);
  const [videoUploading, setVideoUploading] = useState(false);
  const [videoUrls, setVideoUrls] = useState<string[]>([]);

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
  }, [router]);

  async function handleAudioUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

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
      setError("An error occurred while uploading audio");
    } finally {
      setAudioUploading(false);
    }
  }

  async function handleVideoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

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
        return data.url;
      });

      const urls = await Promise.all(uploadPromises);
      setVideoUrls((prev) => [...prev, ...urls]);
      setVideoFiles((prev) => [...prev, ...files]);
    } catch (err) {
      setError("An error occurred while uploading videos");
    } finally {
      setVideoUploading(false);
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

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setIsSubmitting(true);
    setError("");

    const formData = new FormData(e.currentTarget);
    const name = formData.get("name") as string;

    try {
      const token = localStorage.getItem("token");
      const response = await fetch("/api/projects", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ name, audioUrl, videoUrls }),
      });

      if (!response.ok) {
        const data = await response.json();
        setError(data.error || "Failed to create project");
        return;
      }

      router.push("/dashboard/projects");
    } catch (err) {
      setError("An error occurred. Please try again.");
    } finally {
      setIsSubmitting(false);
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
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/dashboard/projects">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">New Project</h1>
          <p className="text-muted-foreground">
            Create a new video project
          </p>
        </div>
      </div>

      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle>Project Details</CardTitle>
          <CardDescription>
            Enter the details for your new project
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="bg-destructive/10 text-destructive p-3 rounded-md text-sm">
                {error}
              </div>
            )}
            
            <div className="space-y-2">
              <Label htmlFor="name">Project Name</Label>
              <Input
                id="name"
                name="name"
                placeholder="Enter project name"
                required
                disabled={isSubmitting}
              />
            </div>

            <div className="space-y-4">
              <Label className="flex items-center gap-2">
                <Music className="h-4 w-4" />
                Song / Audio (Optional)
              </Label>
              <div className="border-2 border-dashed rounded-lg p-6">
                {audioFile ? (
                  <div className="flex items-center justify-between bg-muted p-3 rounded-md">
                    <div className="flex items-center gap-2">
                      <Music className="h-4 w-4" />
                      <span className="text-sm">{audioFile.name}</span>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={removeAudio}
                      disabled={isSubmitting}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ) : (
                  <div className="text-center">
                    <Input
                      type="file"
                      accept="audio/*"
                      onChange={handleAudioUpload}
                      disabled={audioUploading || isSubmitting}
                      className="hidden"
                      id="audio-upload"
                    />
                    <label
                      htmlFor="audio-upload"
                      className="cursor-pointer inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
                    >
                      <UploadIcon className="h-4 w-4" />
                      {audioUploading ? "Uploading..." : "Upload song (MP3, WAV, M4A - max 50MB)"}
                    </label>
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-4">
              <Label className="flex items-center gap-2">
                <Video className="h-4 w-4" />
                Video Clips (Optional)
              </Label>
              <div className="border-2 border-dashed rounded-lg p-6">
                <div className="text-center mb-4">
                  <Input
                    type="file"
                    accept="video/*"
                    multiple
                    onChange={handleVideoUpload}
                    disabled={videoUploading || isSubmitting}
                    className="hidden"
                    id="video-upload"
                  />
                  <label
                    htmlFor="video-upload"
                    className="cursor-pointer inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
                  >
                    <UploadIcon className="h-4 w-4" />
                    {videoUploading ? "Uploading..." : "Upload video clips (MP4, MOV, WebM - max 100MB each)"}
                  </label>
                </div>
                
                {videoFiles.length > 0 && (
                  <div className="space-y-2">
                    {videoFiles.map((file, index) => (
                      <div key={index} className="flex items-center justify-between bg-muted p-3 rounded-md">
                        <div className="flex items-center gap-2">
                          <Video className="h-4 w-4" />
                          <span className="text-sm">{file.name}</span>
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => removeVideo(index)}
                          disabled={isSubmitting}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="flex gap-4 pt-4">
              <Button type="submit" disabled={isSubmitting || audioUploading || videoUploading}>
                <Save className="mr-2 h-4 w-4" />
                {isSubmitting ? "Creating..." : "Create Project"}
              </Button>
              <Button variant="outline" type="button" asChild>
                <Link href="/dashboard/projects">Cancel</Link>
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
