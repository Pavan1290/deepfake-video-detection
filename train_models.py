import torch
import torch.nn as nn
import torch.optim as optim
from torch.utils.data import DataLoader, Dataset
from torchvision import models, transforms
from PIL import Image
import os
import random
from torchvision.models import resnet18, ResNet18_Weights

# Define dataset class
class DeepfakeDataset(Dataset):
    def __init__(self, real_folder, fake_folder, transform=None):
        self.real_folder = real_folder
        self.fake_folder = fake_folder
        self.transform = transform
        self.data = []

        # Load real images
        for img in os.listdir(real_folder):
            if img.endswith(".jpg") or img.endswith(".png"):
                self.data.append((os.path.join(real_folder, img), 0))  # 0 for real

        # Load fake images
        for img in os.listdir(fake_folder):
            if img.endswith(".jpg") or img.endswith(".png"):
                self.data.append((os.path.join(fake_folder, img), 1))  # 1 for fake

        random.shuffle(self.data)  # Shuffle data for randomness

    def __len__(self):
        return len(self.data)

    def __getitem__(self, idx):
        img_path, label = self.data[idx]
        image = Image.open(img_path).convert("RGB")
        if self.transform:
            image = self.transform(image)
        return image, torch.tensor(label, dtype=torch.long)

# Define Deepfake CNN Model
class DeepfakeCNN(nn.Module):
    def __init__(self):
        super(DeepfakeCNN, self).__init__()
        self.model = resnet18(weights=ResNet18_Weights.IMAGENET1K_V1)
        self.model.fc = nn.Linear(self.model.fc.in_features, 2)  # 2 classes: real & fake

    def forward(self, x):
        return self.model(x)

# Training function
def train_model(real_folder, fake_folder, model_path, epochs=10, batch_size=32, learning_rate=0.001):
    # Data transformations
    transform = transforms.Compose([
        transforms.Resize((224, 224)),
        transforms.ToTensor(),
        transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225]),
    ])

    # Load dataset
    dataset = DeepfakeDataset(real_folder, fake_folder, transform=transform)
    train_loader = DataLoader(dataset, batch_size=batch_size, shuffle=True)

    # Initialize model, loss function, and optimizer
    model = DeepfakeCNN()
    criterion = nn.CrossEntropyLoss()
    optimizer = optim.Adam(model.parameters(), lr=learning_rate)

    # Use GPU if available
    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    model.to(device)

    # Training loop
    for epoch in range(epochs):
        model.train()
        running_loss = 0.0

        for images, labels in train_loader:
            images, labels = images.to(device), labels.to(device)

            optimizer.zero_grad()
            outputs = model(images)
            loss = criterion(outputs, labels)
            loss.backward()
            optimizer.step()

            running_loss += loss.item()

        print(f"Epoch {epoch+1}/{epochs}, Loss: {running_loss/len(train_loader):.4f}")

    # Save model
    torch.save(model.state_dict(), model_path)
    print(f"Model saved to {model_path}")

if __name__ == "__main__":
    real_faces_folder = "faces/real"
    fake_faces_folder = "faces/fake"
    model_save_path = "deepfake_model.pth"

    train_model(real_faces_folder, fake_faces_folder, model_save_path, epochs=10, batch_size=32, learning_rate=0.001)
