# Deepfake Video Detection

A machine learning-based system for detecting deepfake videos using ensemble models and face detection techniques.

## 🎯 Overview

This project implements a comprehensive deepfake detection system that:
- Extracts frames from uploaded videos
- Detects faces in the frames
- Uses ensemble learning with ResNet18, EfficientNet, and MobileNet models
- Provides real-time predictions with detailed reasoning

## 🏗️ Architecture

- **Backend**: Flask API for video processing and ML inference
- **Frontend**: React-based web interface for video uploads
- **Models**: Ensemble of CNN models (ResNet18, EfficientNet, MobileNet)
- **Processing Pipeline**: Frame extraction → Face detection → Model prediction

## 📋 Features

- Video upload and processing
- Frame extraction at specified intervals
- Face detection using OpenCV Haar cascades
- Ensemble model prediction for improved accuracy
- Detailed analysis with frame-by-frame breakdown
- Real-time results with confidence scores

## 🛠️ Technology Stack

- **Machine Learning**: PyTorch, torchvision, OpenCV
- **Backend**: Flask, Python
- **Frontend**: React, JavaScript
- **Video Processing**: FFmpeg
- **Face Detection**: OpenCV Haar cascades

## 📁 Project Structure

```
deepfake-video-detection/
├── backend/
│   ├── app.py                    # Flask API server
│   ├── train_ensemble_models.py  # Model training script
│   ├── predict_video.py          # Ensemble prediction logic
│   ├── extract_frames.py         # Video frame extraction
│   ├── face_detection.py         # Face detection utilities
│   ├── requirements.txt          # Python dependencies
│   └── model files (.pth)        # Trained model weights
├── deepfake-detection-frontend/  # React frontend
├── extracted_frames/             # Temporary frame storage
├── faces/                        # Detected faces storage
└── uploads/                      # Video upload directory
```

## 🚀 Installation

### Prerequisites

- Python 3.8+
- Node.js 14+
- FFmpeg installed and added to PATH
- CUDA (optional, for GPU acceleration)

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install Python dependencies:
```bash
pip install -r requirements.txt
```

3. Install additional PyTorch dependencies:
```bash
pip install torch torchvision torchaudio
```

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd deepfake-detection-frontend
```

2. Install Node.js dependencies:
```bash
npm install
```

## 💻 Usage

### Complete Project Setup & Running Guide

#### Step 1: Clone the Repository
```bash
git clone https://github.com/Pavan1290/deepfake-video-detection.git
cd deepfake-video-detection
```

#### Step 2: Setup Required Directories
Create the necessary directories for the application:
```bash
mkdir uploads extracted_frames faces
mkdir faces/train faces/val
mkdir faces/train/real faces/train/fake
mkdir faces/val/real faces/val/fake
```

#### Step 3: Install FFmpeg
Download and install FFmpeg from [https://ffmpeg.org/download.html](https://ffmpeg.org/download.html)

For Windows:
- Download FFmpeg and extract to `C:\ffmpeg\`
- Add `C:\ffmpeg\bin` to your system PATH
- Verify installation: `ffmpeg -version`

#### Step 4: Backend Setup
```bash
# Navigate to backend directory
cd backend

# Install Python dependencies
pip install -r requirements.txt

# Install PyTorch (choose based on your system)
# For CPU only:
pip install torch torchvision torchaudio

# For GPU (CUDA 11.8):
pip install torch torchvision torchaudio --index-url https://download.pytorch.org/whl/cu118
```

#### Step 5: Prepare Training Data (Optional)
If you want to train your own models:

1. **Organize your dataset** in the following structure:
```
faces/
├── train/
│   ├── real/        # Real face images
│   └── fake/        # Deepfake face images
└── val/
    ├── real/        # Validation real faces
    └── fake/        # Validation fake faces
```

2. **Train the models**:
```bash
cd backend
python train_ensemble_models.py
```

**Note**: Pre-trained model weights are excluded from the repository due to size. You'll need to train your own models or download pre-trained weights.

#### Step 6: Frontend Setup
```bash
# Navigate to frontend directory
cd deepfake-detection-frontend

# Install Node.js dependencies
npm install

# Build the React app
npm run build
```

#### Step 7: Running the Complete Application

**Option A: Development Mode**
1. **Start the Backend Server**:
```bash
cd backend
python app.py
```
Backend will run on: `http://localhost:5000`

2. **Start the Frontend** (in a new terminal):
```bash
cd deepfake-detection-frontend
npm start
```
Frontend will run on: `http://localhost:3000`

**Option B: Production Mode**
```bash
# Start only the backend (serves both API and static files)
cd backend
python app.py
```

#### Step 8: Using the Application

1. **Open your browser** and navigate to `http://localhost:3000`
2. **Upload a video** using the web interface
3. **Wait for processing** - the system will:
   - Extract frames from your video
   - Detect faces in the frames
   - Run ensemble model prediction
   - Display results with confidence scores

### Video Processing Pipeline

```
Video Upload → Frame Extraction → Face Detection → Model Prediction → Results
     ↓              ↓                    ↓              ↓             ↓
  uploads/    extracted_frames/        faces/      ensemble models    JSON response
```

### Testing the API Directly

You can also test the backend API directly using curl:

```bash
curl -X POST -F "file=@path/to/your/video.mp4" http://localhost:5000/upload
```

### Troubleshooting

- **FFmpeg not found**: Ensure FFmpeg is installed and added to PATH
- **Model files missing**: Train your own models using `train_ensemble_models.py`
- **CUDA errors**: Install CPU-only PyTorch if you don't have a GPU
- **Port conflicts**: Change ports in the configuration files if needed

## 🤖 Model Details

The system uses an ensemble of three pre-trained CNN models:

- **ResNet18**: Deep residual network for robust feature extraction
- **EfficientNet B0**: Efficient architecture with compound scaling
- **MobileNet V2**: Lightweight model for mobile deployment

Each model is fine-tuned on deepfake detection datasets and their predictions are averaged for the final result.

## 🔧 API Endpoints

### POST /upload
Uploads a video file and returns deepfake detection results.

**Request**: Multipart form data with video file
**Response**:
```json
{
  "message": "Frames and faces processed successfully!",
  "video": "video_filename.mp4",
  "prediction": {
    "prediction": "The video is REAL/DEEPFAKE",
    "total_frames": 100,
    "fake_frames": 25,
    "reasoning": "Detailed analysis explanation..."
  }
}
```

## 📊 Performance

- **ResNet18**: ~95% accuracy
- **EfficientNet**: ~94% accuracy  
- **MobileNet**: ~93% accuracy
- **Ensemble**: Improved robustness through model averaging

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/new-feature`)
3. Commit your changes (`git commit -am 'Add new feature'`)
4. Push to the branch (`git push origin feature/new-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- PyTorch team for the excellent deep learning framework
- OpenCV community for computer vision tools
- Pre-trained model weights from torchvision
- FFmpeg for video processing capabilities

## 📞 Contact

For questions or support, please open an issue on GitHub.
