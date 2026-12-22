# DigitLens 🔢

### Handwritten Digit Recognition with Machine Learning

DigitLens is an interactive handwritten digit recognition system powered by a Convolutional Neural Network (CNN) built with TensorFlow.js.

Users can draw a digit from 0 to 9, and the model predicts the number while displaying its confidence and probability distribution.

## Features

- Interactive drawing canvas
- Real-time digit recognition
- Prediction confidence and probability distribution
- Pretrained CNN loaded directly in the browser
- Model performance evaluation
- Comparison between Dense and CNN architectures

## Model Architecture

The final model uses a Convolutional Neural Network:

1. Input: 28 × 28 grayscale image
2. Conv2D: 32 filters, 3 × 3
3. MaxPooling2D: 2 × 2
4. Conv2D: 64 filters, 3 × 3
5. MaxPooling2D: 2 × 2
6. Flatten
7. Dense: 128 neurons, ReLU
8. Dropout: 0.3
9. Output: 10 neurons, Softmax

**Training configuration:**
- Dataset: MNIST
- Optimizer: Adam
- Learning rate: 0.001
- Batch size: 128
- Epochs: 5

## Performance

The CNN was evaluated on the MNIST test dataset.

| Metric | CNN |
|---|---:|
| Test Accuracy | 98.28% |
| Precision | 98.30% |
| Recall | 98.27% |

### Architecture Comparison

| Model | Test Accuracy |
|---|---:|
| Dense Neural Network | 92.14% |
| Convolutional Neural Network | 98.28% |

The CNN improved accuracy by 6.14 percentage points.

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

A local web server is required because the browser must load the saved model files.

## Project Limitations

The model was trained and evaluated on MNIST, a dataset of handwritten digits. Its performance on real-world handwriting may differ.

Differences in writing style, stroke thickness, positioning, and image preprocessing can affect predictions.

## Project Goal

DigitLens explores how neural networks learn visual patterns, how different architectures affect classification performance, and how machine learning models can be deployed directly in a browser.

---

**Built as a machine learning portfolio project.**