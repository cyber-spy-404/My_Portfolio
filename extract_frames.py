import os
import cv2
from PIL import Image

def extract_frames(video_path, output_dir, target_frame_count=240):
    if not os.path.exists(video_path):
        print(f"[-] Error: Could not find '{video_path}' in this folder.")
        print("[*] Please download your generated AI video, put it here, and rename it to 'video.mp4'.")
        return

    os.makedirs(output_dir, exist_ok=True)
    print(f"[*] Opening video file: {video_path}")
    
    cap = cv2.VideoCapture(video_path)
    total_frames = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
    
    if total_frames == 0:
        print("[-] Error: Video file is empty or corrupted.")
        return

    print(f"[*] Video contains {total_frames} total frames.")
    print(f"[*] Extracting and interpolating to exactly {target_frame_count} frames...")

    for i in range(target_frame_count):
        # Map the target frame index to the source frame index linearly
        source_frame_idx = int((i / (target_frame_count - 1)) * (total_frames - 1))
        
        cap.set(cv2.CAP_PROP_POS_FRAMES, source_frame_idx)
        ret, frame = cap.read()
        
        if not ret:
            print(f"[-] Warning: Failed to read frame at index {source_frame_idx}")
            continue
            
        # Convert OpenCV BGR image to RGB
        rgb_frame = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
        pil_img = Image.fromarray(rgb_frame)
        
        # Optimize dimensions for web (1280px width) while maintaining aspect ratio
        width, height = pil_img.size
        target_width = 1280
        target_height = int((target_width / width) * height)
        pil_img = pil_img.resize((target_width, target_height), Image.Resampling.LANCZOS)
        
        # Save as optimized JPEG
        frame_name = f"frame-{i+1:03d}.jpg"
        output_path = os.path.join(output_dir, frame_name)
        
        # Save with high compression quality (around 70%) to keep filesize small (~35KB)
        pil_img.save(output_path, "JPEG", quality=70)
        
        # Show progress
        if (i + 1) % 40 == 0 or i == target_frame_count - 1:
            print(f"[+] Saved {i + 1}/{target_frame_count} frames...")

    cap.release()
    print(f"\n[SUCCESS] Extracted 240 frames directly into the '{output_dir}/' directory!")
    print("[*] Refresh your web browser to test the cinematic scroll animation.")

if __name__ == "__main__":
    extract_frames("Glowing_3D_hologram_rotating_1080p_202607190211.mp4", "images")
