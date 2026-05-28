from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from typing import List, Dict, Any
from loguru import logger
import asyncio
import httpx

from .config import settings

app = FastAPI(title="ReelForge AI Worker API", version="1.0.0")


class SynthesisRequest(BaseModel):
    project_id: str
    render_job_id: str
    audio_url: str
    video_urls: List[str]
    ai_config: Dict[str, Any]


class SynthesisResponse(BaseModel):
    message: str
    project_id: str
    status: str


@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {
        "status": "healthy",
        "service": "ai-worker",
        "version": "1.0.0"
    }


@app.post("/api/orchestrate", response_model=SynthesisResponse)
async def orchestrate_synthesis(request: SynthesisRequest):
    """
    Orchestrate the AI synthesis pipeline for a project
    
    This endpoint triggers the complete AI pipeline (simulated for now):
    1. Audio analysis (beat detection)
    2. Video analysis
    3. Shot selection
    4. Transition synchronization
    5. Render triggering
    """
    logger.info(f"Received synthesis request for project {request.project_id}")
    
    try:
        # Run synthesis in background to avoid blocking the API response
        asyncio.create_task(
            run_synthesis_background(
                request.project_id,
                request.render_job_id,
                request.audio_url,
                request.video_urls,
                request.ai_config
            )
        )
        
        return SynthesisResponse(
            message="Synthesis started successfully",
            project_id=request.project_id,
            status="processing"
        )
    except Exception as e:
        logger.error(f"Failed to start synthesis for project {request.project_id}: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


async def run_synthesis_background(
    project_id: str,
    render_job_id: str,
    audio_url: str,
    video_urls: List[str],
    ai_config: Dict[str, Any]
):
    """
    Run synthesis in background and update status via API calls
    """
    try:
        logger.info(f"Starting background synthesis for project {project_id}")
        
        # Simulate AI processing steps
        logger.info("Step 1/5: Audio Analysis (beat detection)")
        await asyncio.sleep(2)
        
        logger.info("Step 2/5: Video Analysis")
        await asyncio.sleep(2)
        
        logger.info("Step 3/5: Shot Selection")
        await asyncio.sleep(2)
        
        logger.info("Step 4/5: Transition Synchronization")
        await asyncio.sleep(2)
        
        logger.info("Step 5/5: Rendering")
        await asyncio.sleep(3)
        
        # Simulated result
        result = {
            "status": "completed",
            "reelUrl": f"/exports/{project_id}.mp4",
            "audio_analysis": {"beats": []},
            "video_analyses": [],
            "shot_sequence": [],
            "transition_timeline": {}
        }
        
        logger.info(f"Synthesis completed for project {project_id}")
        
        # Update status via API call to Next.js
        await update_project_status(project_id, render_job_id, "completed", result)
        
    except Exception as e:
        logger.error(f"Synthesis failed for project {project_id}: {str(e)}")
        await update_project_status(project_id, render_job_id, "failed", {"error": str(e)})


async def update_project_status(project_id: str, render_job_id: str, status: str, result: Dict[str, Any]):
    """
    Update project and render job status via API call to Next.js
    """
    import httpx
    
    try:
        api_url = settings.nextauth_url or "http://localhost:3000"
        
        async with httpx.AsyncClient(timeout=30.0) as client:
            # Update render job
            try:
                await client.patch(
                    f"{api_url}/api/render-jobs/{render_job_id}",
                    json={
                        "status": status,
                        "result": result
                    }
                )
                logger.info(f"Updated render job {render_job_id} to {status}")
            except Exception as e:
                logger.warning(f"Failed to update render job: {e}")
            
            # Update project
            try:
                await client.patch(
                    f"{api_url}/api/projects/{project_id}",
                    json={
                        "status": status
                    }
                )
                logger.info(f"Updated project {project_id} to {status}")
            except Exception as e:
                logger.warning(f"Failed to update project: {e}")
            
    except Exception as e:
        logger.error(f"Failed to update status for project {project_id}: {str(e)}")


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
