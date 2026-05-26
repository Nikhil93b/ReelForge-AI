import { auth } from "@reelforge/auth";
import { redirect } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@reelforge/ui";
import { UploadZone } from "@/components/dashboard/upload-zone";

export default async function UploadsPage() {
  const session = await auth();

  if (!session?.user) {
    redirect("/auth/signin");
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Upload Video</h1>
        <p className="text-muted-foreground">
          Upload a video to create a reel
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Upload File</CardTitle>
          <CardDescription>
            Drag and drop your video file here or click to browse
          </CardDescription>
        </CardHeader>
        <CardContent>
          <UploadZone />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Upload Guidelines</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li>• Supported formats: MP4, MOV, AVI, MKV</li>
            <li>• Maximum file size: 2GB</li>
            <li>• Recommended resolution: 1080p or higher</li>
            <li>• Video duration: 10 seconds to 2 hours</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
