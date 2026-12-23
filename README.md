# DigitLens 🔢
### Handwritten Digit Recognition Using Convolutional Neural Networks

**DigitLens** is an interactive machine-learning application that recognizes handwritten digits (0–9) using a Convolutional Neural Network (CNN) built with TensorFlow.js.

Users can draw a digit on a canvas and receive a prediction, confidence score, and probability distribution. The trained model runs directly in the browser without requiring a backend server.

**[Try DigitLens Live](https://ezana205.github.io/DigitLens/)**

---

## Features

- Interactive drawing canvas
- Handwritten digit classification (0–9)
- Prediction confidence and probability distribution
- Pretrained CNN loaded directly in the browser
- Image preprocessing and normalization
- Model evaluation and confusion matrix
- Comparison between Dense and CNN architectures

## How It Works

DigitLens follows a machine-learning pipeline:

1. **Input:** The user draws a digit on the canvas.
2. **Preprocessing:** The drawing is converted into a grayscale image, resized to fit a 28 × 28 input, centered, and normalized.
3. **Inference:** The CNN processes the image and calculates probabilities for all ten digit classes.
4. **Prediction:** The application displays the most probable digit and its confidence.

## Model Architecture

The final model uses a Convolutional Neural Network designed to extract visual patterns from handwritten digits.

| Layer | Configuration |
|---|---|
| Input | 28 × 28 grayscale |
| Conv2D | 32 filters, 3 × 3, ReLU |
| MaxPooling2D | 2 × 2 |
| Conv2D | 64 filters, 3 × 3, ReLU |
| MaxPooling2D | 2 × 2 |
| Flatten | Feature vector |
| Dense | 128 neurons, ReLU |
| Dropout | 0.3 |
| Output | 10 neurons, Softmax |

### Training Configuration

- Dataset: MNIST
- Optimizer: Adam
- Learning rate: 0.001
- Batch size: 128
- Epochs: 5
- Training images configured: 20,000

## Model Performance

The CNN was evaluated using the MNIST test dataset.

| Metric | CNN |
|---|---:|
| Test Accuracy | **98.28%** |
| Precision | 98.30% |
| Recall | 98.27% |

### Architecture Comparison

Two neural network architectures were evaluated:

| Model | Test Accuracy |
|---|---:|
| Dense Neural Network | 92.14% |
| Convolutional Neural Network | **98.28%** |

The CNN achieved a **6.14 percentage-point improvement** over the Dense Neural Network.

This demonstrates the advantage of convolutional layers for extracting spatial features from image data.

## Technologies Used

- HTML5
- CSS3
- JavaScript
- TensorFlow.js
- Canvas API
- MNIST dataset

## Running Locally

1. Clone or download this repository.
2. Open the project in Visual Studio Code.
3. Install the Live Server extension.
4. Right-click `index.html`.
5. Select **Open with Live Server**.

A local web server is required to load the pretrained model files correctly.

## Limitations

DigitLens was trained and evaluated on MNIST, a dataset of handwritten digits. Its performance on real-world handwriting may differ.

Predictions can be affected by:
- Unusual handwriting styles
- Stroke thickness
- Digit positioning
- Image preprocessing differences

The reported test accuracy measures performance on MNIST test data, not every possible handwritten input.

## What This Project Explores

DigitLens explores:

- How neural networks learn visual patterns.
- Why CNNs are effective for image classification.
- How preprocessing affects model predictions.
- How different architectures influence classification performance.
- How trained machine-learning models can be deployed directly in a web browser.

---

**Built as an independent machine-learning portfolio project.**
