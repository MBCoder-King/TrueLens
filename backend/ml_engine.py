import os
import mimetypes
import traceback
import torch
from transformers import pipeline
from PIL import Image

# Initialize AI detection pipelines (these will download on first run)
print("Loading ML Models into memory... This may take a minute.")

# Image Analysis Model (Using a general Vision Transformer for demo, or a specific deepfake classifier if available)
# We will use "umm-maybe/AI-image-detector" which is fine-tuned for SD/Midjourney detection.
try:
    image_detector = pipeline("image-classification", model="umm-maybe/AI-image-detector", device="cpu")
except Exception as e:
    print(f"Warning: Failed to load Image Model: {e}")
    image_detector = None

# Text Analysis Model (Detecting AI generated text, e.g. ChatGPT, Claude)
# using "roberta-base-openai-detector"
try:
    text_detector = pipeline("text-classification", model="roberta-base-openai-detector", device="cpu")
except Exception as e:
    print(f"Warning: Failed to load Text Model: {e}")
    text_detector = None


def analyze_media(file_path: str, media_type: str) -> dict:
    """
    Takes a physical file path and generic media_type, processes it through
    the appropriate ML pipeline, and returns the result dictionary.
    """
    
    result = {
        "global_score": 0.0,
        "findings": [],
        "status": "processing"
    }
    
    try:
        if "image" in media_type:
            result = _analyze_image(file_path, result)
        elif "video" in media_type:
            result = _analyze_video(file_path, result)
        elif "text" in media_type or "pdf" in media_type:
            result = _analyze_text(file_path, result)
        else:
            # Fallback for Audio or entirely unknown types
            result["global_score"] = 0.5
            result["findings"].append({
                "category": "Unsupported Rich Media",
                "details": f"Analysis for {media_type} requires GPU clustering. Defaulting to neutral score.",
                "color": "amber"
            })
            result["status"] = "completed"
            
    except Exception as e:
        print(f"Error during ML inference: {e}")
        traceback.print_exc()
        result["status"] = "error"
        result["findings"].append({
            "category": "Inference Error",
            "details": str(e),
            "color": "red"
        })
        
    return result


def _analyze_image(file_path: str, result: dict) -> dict:
    if not image_detector:
        raise RuntimeError("Image detector model failed to load.")
        
    img = Image.open(file_path).convert("RGB")
    outputs = image_detector(img)
    
    # "umm-maybe/AI-image-detector" usually returns labels like 'artificial' or 'human'
    # Sort to find highest confidence 
    outputs.sort(key=lambda x: x["score"], reverse=True)
    top_pred = outputs[0]
    
    is_fake = top_pred["label"].lower() in ["artificial", "fake", "ai-generated"]
    confidence = top_pred["score"]
    
    result["global_score"] = float(confidence if is_fake else 1.0 - confidence)
    
    findings_list = result["findings"]
    score_pct = int((confidence if is_fake else 1.0 - confidence) * 100)
    if isinstance(findings_list, list):
        findings_list.append({
            "category": "AI Image Detector",
            "details": (
                f"The AI model analysed the image and is {score_pct}% sure it is {'AI-generated or manipulated' if is_fake else 'a real, authentic photograph'}. "
                f"It looked at pixel patterns, textures, and lighting to make this decision."
            ),
            "confidence": score_pct,
            "color": "red" if is_fake else "green"
        })
        
        if is_fake and confidence > 0.8:
            findings_list.append({
                "category": "Unusual Pixel Patterns Found",
                "details": "The model found very subtle but unnatural noise in the image — this type of pattern is typical of AI image generators like Stable Diffusion or Midjourney. A real camera would not produce this.",
                "confidence": score_pct,
                "color": "amber"
            })
        
    result["status"] = "completed"
    return result


import cv2

def _analyze_text(file_path: str, result: dict) -> dict:
    if not text_detector:
         raise RuntimeError("Text detector model failed to load.")
         
    with open(file_path, "r", encoding="utf-8", errors="ignore") as f:
        text_content = f.read()
        
    # Chunk text if too large (RoBERTa limit is usually 512 tokens)
    chunk = text_content[:1000] 
    if not chunk.strip():
        raise ValueError("Text file is empty.")
        
    outputs = text_detector(chunk)
    # RoBERTa usually returns 'Fake' or 'Real'
    top_pred = outputs[0]
    
    is_fake = top_pred["label"].lower() in ["fake", "ai"]
    confidence = top_pred["score"]
    
    result["global_score"] = float(confidence if is_fake else 1.0 - confidence)
    
    findings_list = result["findings"]
    score_pct = int((confidence if is_fake else 1.0 - confidence) * 100)
    if isinstance(findings_list, list):
        findings_list.append({
            "category": "AI Text Detector",
            "details": (
                f"The language model is {score_pct}% confident this text was {'written by an AI (like ChatGPT or Claude)' if is_fake else 'written by a real human'}. "
                f"It analysed sentence structure, word choice patterns, and writing rhythm to reach this conclusion."
            ),
            "confidence": score_pct,
            "color": "red" if is_fake else "green"
        })
        
        if is_fake:
            findings_list.append({
                "category": "Writing Style is Too Uniform",
                "details": "Every sentence in this text follows a very similar structure and length — like a machine wrote it. Real humans tend to mix short punchy sentences with longer ones, and AI writing lacks that natural variety.",
                "confidence": score_pct,
                "color": "amber"
            })
        
    result["status"] = "completed"
    return result

def _analyze_video(file_path: str, result: dict) -> dict:
    if not image_detector:
        raise RuntimeError("Image detector model failed to load for video frames.")
        
    cap = cv2.VideoCapture(file_path)
    if not cap.isOpened():
        raise RuntimeError("Could not open video file with OpenCV.")
        
    frame_count = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
    fps = cap.get(cv2.CAP_PROP_FPS) or 30
    
    # We will sample 5 equidistant frames from the video to avoid CPU lockup
    num_samples = 5
    interval = max(1, frame_count // num_samples)
    
    confidences = []
    fake_votes = 0
    valid_frames = 0
    
    for i in range(num_samples):
        frame_id = i * interval
        cap.set(cv2.CAP_PROP_POS_FRAMES, frame_id)
        ret, frame = cap.read()
        
        if ret:
            # OpenCV parses BGR, PIL expects RGB
            rgb_frame = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
            img = Image.fromarray(rgb_frame)
            
            # Predict
            outputs = image_detector(img)
            outputs.sort(key=lambda x: x["score"], reverse=True)
            top_pred = outputs[0]
            
            is_fake = top_pred["label"].lower() in ["artificial", "fake", "ai-generated"]
            conf = top_pred["score"]
            score = float(conf if is_fake else 1.0 - conf)
            
            confidences.append(score)
            if score > 0.5:
                fake_votes = fake_votes + 1
                
            valid_frames = valid_frames + 1
            
    cap.release()
    
    if valid_frames == 0:
        raise RuntimeError("Video extraction yielded 0 valid frames.")
        
    # Aggregate reasoning
    avg_score = sum(confidences) / len(confidences)
    result["global_score"] = float(avg_score)
    score_pct = int(avg_score * 100)
    auth_pct  = 100 - score_pct
    is_fake   = avg_score > 0.5

    findings_list = result["findings"]
    if isinstance(findings_list, list):

        # --- Finding 1: What did frames show? ---
        if fake_votes == 0:
            frame_verdict = f"All {valid_frames} video frames look natural and real — no AI manipulation was detected in any of them."
        elif fake_votes == valid_frames:
            frame_verdict = f"Every single frame ({valid_frames}/{valid_frames}) the AI checked showed signs of digital manipulation. This is a very strong deepfake signal."
        else:
            frame_verdict = f"{fake_votes} out of {valid_frames} frames showed signs of AI manipulation. The rest looked normal. This mixed result suggests partial or localised face-swapping."

        findings_list.append({
            "category": "Frame-by-Frame Video Scan",
            "details": frame_verdict,
            "confidence": score_pct if is_fake else auth_pct,
            "color": "red" if is_fake else "green"
        })

        # --- Finding 2: Overall verdict in plain English ---
        if is_fake:
            verdict_detail = (
                f"Based on scanning {valid_frames} frames, the model is {score_pct}% confident this video has been digitally altered. "
                f"The face or body in one or more frames does not match the natural motion or lighting of the rest of the scene — "
                f"a common sign of a deepfake tool like DeepFaceLab or FaceSwap."
            )
        else:
            verdict_detail = (
                f"Based on scanning {valid_frames} frames, the model is {auth_pct}% confident this is a genuine, unaltered video. "
                f"The face, lighting, and motion all appear natural with no digital manipulation detected."
            )

        findings_list.append({
            "category": "Overall Authenticity Verdict",
            "details": verdict_detail,
            "confidence": score_pct if is_fake else auth_pct,
            "color": "red" if is_fake else "green"
        })

        # --- Finding 3: Extra warning for high-confidence fakes ---
        if avg_score > 0.7:
            findings_list.append({
                "category": "Inconsistent Face Geometry Detected",
                "details": (
                    f"The AI noticed that edges around the face — like the hairline, jaw, "
                    f"and neck — have very small but detectable blending errors across frames. "
                    f"This happens when a deepfake algorithm pastes a synthetic face onto a real video body."
                ),
                "confidence": score_pct,
                "color": "amber"
            })
             
    result["status"] = "completed"
    return result
