import torch
from torchvision import transforms, models
from PIL import Image
import os
import torch.nn as nn
from concurrent.futures import ThreadPoolExecutor  # Import ThreadPoolExecutor

# Define ensemble model
class EnsembleModel(nn.Module):
    def __init__(self):
        super(EnsembleModel, self).__init__()

        # Load models
        self.resnet = models.resnet18()
        self.efficientnet = models.efficientnet_b0()
        self.mobilenet = models.mobilenet_v2()

        # Modify last layer for binary classification
        self.resnet.fc = nn.Linear(self.resnet.fc.in_features, 2)
        self.efficientnet.classifier[1] = nn.Linear(self.efficientnet.classifier[1].in_features, 2)
        self.mobilenet.classifier[1] = nn.Linear(self.mobilenet.classifier[1].in_features, 2)

    def forward(self, x):
        resnet_out = self.resnet(x)
        efficientnet_out = self.efficientnet(x)
        mobilenet_out = self.mobilenet(x)
        final_output = (resnet_out + efficientnet_out + mobilenet_out) / 3
        return final_output

def load_model(model_paths, device):
    model = EnsembleModel().to(device)
    try:
        model.resnet.load_state_dict(torch.load(model_paths["resnet"], map_location=device, weights_only=True))
        model.efficientnet.load_state_dict(torch.load(model_paths["efficientnet"], map_location=device, weights_only=True))
        model.mobilenet.load_state_dict(torch.load(model_paths["mobilenet"], map_location=device, weights_only=True))
    except FileNotFoundError as e:
        raise FileNotFoundError(f"Error loading model weights: {e}")
    model.eval()
    return model

def process_image(image_path, transform, device):
    try:
        image = Image.open(image_path).convert("RGB")
        image = transform(image).unsqueeze(0).to(device)
        return image
    except Exception as e:
        print(f"Error processing {image_path}: {e}")
        return None

def generate_reasoning(total_frames, fake_count, real_count):
    reasoning = (
        f"Analysis details: Out of {total_frames} frames, there were {fake_count} frames identified as fake "
        f"and {real_count} as real. "
    )
    if fake_count > real_count:
        reasoning += (
            "The majority of frames show characteristics of manipulated content typically seen in deepfake videos. "
            "This is why the video is classified as a deepfake."
        )
    else:
        reasoning += (
            "Despite some flagged inconsistencies, overall frame authenticity is dominant. "
            "Minor variations may stem from compression or artifacts."
        )
    return reasoning

def predict_faces(face_folder, model_paths):
    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    try:
        model = load_model(model_paths, device)
    except FileNotFoundError as e:
        print(f"Error: {e}")
        return "❌ Error loading model weights. Please check logs."

    transform = transforms.Compose([
        transforms.Resize((224, 224)),
        transforms.ToTensor(),
        transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225]),
    ])

    image_paths = [os.path.join(face_folder, img) for img in os.listdir(face_folder) if img.lower().endswith((".jpg", ".jpeg", ".png"))]
    
    batch_size = 32
    predictions = []

    with ThreadPoolExecutor(max_workers=4) as executor:  # Adjust max_workers as needed
        for i in range(0, len(image_paths), batch_size):
            batch_paths = image_paths[i:i + batch_size]
            
            # Process images in parallel
            batch_images = list(executor.map(lambda x: process_image(x, transform, device), batch_paths))
            batch_images = [img for img in batch_images if img is not None]  # Filter out None values

            if batch_images:
                batch_images = torch.cat(batch_images, dim=0)
                try:
                    with torch.no_grad():
                        output = model(batch_images)
                        batch_predictions = torch.argmax(output, dim=1).cpu().numpy()
                        predictions.extend(batch_predictions)
                except Exception as e:
                    print(f"Error during prediction: {e}")
                    continue  # Skip to the next batch in case of error

    fake_count = predictions.count(1)
    real_count = predictions.count(0)

    print(f"Total frames analyzed: {len(predictions)}")
    print(f"Fake frames: {fake_count}, Real frames: {real_count}")
    
    reasoning = generate_reasoning(len(predictions), fake_count, real_count)
    
    if fake_count > real_count:
        result = "🚨 The video is a DEEPFAKE!"
    else:
        result = "✅ The video is REAL."
    
    # Return a detailed dictionary for frontend use
    return {
        "prediction": result,
        "total_frames": len(predictions),
        "fake_frames": fake_count,
        "reasoning": reasoning
    }

if __name__ == "__main__":
    face_folder = "faces/test_video"
    model_paths = {
        "resnet": "resnet_model_95.09.pth",
        "efficientnet": "efficientnet_model_94.55.pth",
        "mobilenet": "mobilenet_model_93.28.pth"
    }
    result = predict_faces(face_folder, model_paths)
    print(result)
