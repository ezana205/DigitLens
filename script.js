
// ==========================================
// 1. GET HTML ELEMENTS
// ==========================================

const canvas = document.getElementById("drawingCanvas");
const ctx = canvas.getContext("2d");

const clearButton = document.getElementById("clearButton");
const predictButton = document.getElementById("predictButton");

let isDrawing = false;
let hasDrawing = false;


// ==========================================
// 2. CANVAS APPEARANCE
// ==========================================

ctx.fillStyle = "#000000";
ctx.fillRect(0, 0, canvas.width, canvas.height);

ctx.strokeStyle = "#ffffff";
ctx.lineWidth = 18;
ctx.lineCap = "round";
ctx.lineJoin = "round";


// ==========================================
// 3. DRAWING FUNCTIONS
// ==========================================

// Get the correct position on the canvas
function getPosition(event) {
  const rect = canvas.getBoundingClientRect();

  return {
    x: (event.clientX - rect.left) * (canvas.width / rect.width),
    y: (event.clientY - rect.top) * (canvas.height / rect.height)
  };
}

// Start drawing
function startDrawing(event) {
  event.preventDefault();

  isDrawing = true;
  hasDrawing = true;

  const position = getPosition(event);

  ctx.beginPath();
  ctx.moveTo(position.x, position.y);
}

// Draw while moving
function draw(event) {
  if (!isDrawing) return;

  event.preventDefault();

  const position = getPosition(event);

  ctx.lineTo(position.x, position.y);
  ctx.stroke();

  predictButton.disabled = false;
}

// Stop drawing
function stopDrawing() {
  isDrawing = false;
  ctx.beginPath();
}


// ==========================================
// 4. MOUSE AND TOUCH EVENTS
// ==========================================

canvas.addEventListener("pointerdown", startDrawing);
canvas.addEventListener("pointermove", draw);
canvas.addEventListener("pointerup", stopDrawing);
canvas.addEventListener("pointerleave", stopDrawing);
canvas.addEventListener("pointercancel", stopDrawing);


// ==========================================
// 5. CLEAR CANVAS
// ==========================================

clearButton.addEventListener("click", () => {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = "#000000";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  hasDrawing = false;
  predictButton.disabled = true;

  document.getElementById("predictedDigit").textContent = "?";

  document.getElementById("predictionText").textContent =
    "Draw a digit to get started";

  document.getElementById("confidenceText").textContent =
    "Waiting for input";
});


// ==========================================
// 6. NEURAL NETWORK MODEL
// ==========================================

let digitModel = null;
// ==========================================
// 8. PREPARE DRAWING FOR PREDICTION
// ==========================================

function prepareDrawing() {
  const smallCanvas = document.createElement("canvas");
  smallCanvas.width = 28;
  smallCanvas.height = 28;

  const smallCtx = smallCanvas.getContext("2d");

  const imageData = ctx.getImageData(
    0, 0, canvas.width, canvas.height
  );

  // Find the digit's boundaries
  let minX = canvas.width;
  let minY = canvas.height;
  let maxX = -1;
  let maxY = -1;

  for (let y = 0; y < canvas.height; y++) {
    for (let x = 0; x < canvas.width; x++) {
      const index = (y * canvas.width + x) * 4;

      if (imageData.data[index] > 20) {
        minX = Math.min(minX, x);
        minY = Math.min(minY, y);
        maxX = Math.max(maxX, x);
        maxY = Math.max(maxY, y);
      }
    }
  }

  if (maxX < minX || maxY < minY) {
    throw new Error("No digit detected.");
  }

  const width = maxX - minX + 1;
  const height = maxY - minY + 1;

  // Resize while preserving proportions
  const scale = 20 / Math.max(width, height);

  const newWidth = width * scale;
  const newHeight = height * scale;

  const offsetX = (28 - newWidth) / 2;
  const offsetY = (28 - newHeight) / 2;

  smallCtx.fillStyle = "#000000";
  smallCtx.fillRect(0, 0, 28, 28);

  smallCtx.imageSmoothingEnabled = true;
  smallCtx.imageSmoothingQuality = "high";

  smallCtx.drawImage(
    canvas,
    minX, minY, width, height,
    offsetX, offsetY, newWidth, newHeight
  );

  // Calculate the center of mass
  const resizedData = smallCtx.getImageData(0, 0, 28, 28);

  let totalMass = 0;
  let weightedX = 0;
  let weightedY = 0;

  for (let y = 0; y < 28; y++) {
    for (let x = 0; x < 28; x++) {
      const index = (y * 28 + x) * 4;
      const brightness = resizedData.data[index];

      totalMass += brightness;
      weightedX += x * brightness;
      weightedY += y * brightness;
    }
  }

  if (totalMass === 0) {
    throw new Error("Empty digit detected.");
  }

  const centerX = weightedX / totalMass;
  const centerY = weightedY / totalMass;

  // Shift the center of mass toward the image center
  const shiftX = 13.5 - centerX;
  const shiftY = 13.5 - centerY;

  const finalCanvas = document.createElement("canvas");
  finalCanvas.width = 28;
  finalCanvas.height = 28;

  const finalCtx = finalCanvas.getContext("2d");

  finalCtx.fillStyle = "#000000";
  finalCtx.fillRect(0, 0, 28, 28);

  finalCtx.drawImage(
    smallCanvas,
    shiftX,
    shiftY
  );

  // Convert into normalized pixel values
  const finalData = finalCtx.getImageData(0, 0, 28, 28);
  const pixels = [];

  for (let i = 0; i < finalData.data.length; i += 4) {
    pixels.push(finalData.data[i] / 255);
  }

  // Display the final image for debugging
  finalCanvas.id = "debugPreview";
  finalCanvas.style.width = "140px";
  finalCanvas.style.height = "140px";
  finalCanvas.style.imageRendering = "pixelated";
  finalCanvas.style.border = "2px solid cyan";
  finalCanvas.style.margin = "10px";

  const oldPreview = document.getElementById("debugPreview");

  if (oldPreview) {
    oldPreview.remove();
  }

  document.body.appendChild(finalCanvas);

  return tf.tensor4d(pixels, [1, 28, 28, 1]);
}

// ==========================================
// 9. PREDICT THE DRAWN DIGIT
// ==========================================

async function predictDigit() {
 if (digitModel === null) {
  document.getElementById("predictionText").textContent =
    "The model is still loading. Please wait.";
  return;
}

  if (!hasDrawing) return;

  predictButton.disabled = true;

  const predictionText =
    document.getElementById("predictionText");

  const predictedDigit =
    document.getElementById("predictedDigit");

  const confidenceText =
    document.getElementById("confidenceText");

  try {
    predictionText.textContent = "Analyzing your drawing...";

    // Prepare the drawing
    const input = prepareDrawing();

    // Get predictions from the neural network
    const probabilities = tf.tidy(() => {
      const output = digitModel.predict(input);
      return output.dataSync().slice();
    });

    input.dispose();

    // Find the most likely digit
    let bestDigit = 0;

    for (let i = 1; i < probabilities.length; i++) {
      if (probabilities[i] > probabilities[bestDigit]) {
        bestDigit = i;
      }
    }

    const confidence = probabilities[bestDigit] * 100;

    // Display the result
    predictedDigit.textContent = bestDigit;

    predictionText.textContent =
      `The model thinks your digit is ${bestDigit}.`;

    confidenceText.textContent =
      `Confidence: ${confidence.toFixed(2)}%`;

    // Display all ten probabilities
    const probabilityBars =
      document.getElementById("probabilityBars");

    probabilityBars.innerHTML = "";

    for (let i = 0; i < 10; i++) {
      const percentage = probabilities[i] * 100;

      const bar = document.createElement("div");
      bar.className = "probability-row";

      bar.innerHTML = `
        <span>${i}</span>
        <div class="probability-track">
          <div class="probability-fill"
               style="width: ${percentage}%"></div>
        </div>
        <span>${percentage.toFixed(1)}%</span>
      `;

      probabilityBars.appendChild(bar);
    }

  } catch (error) {
    console.error("Prediction failed:", error);
    predictionText.textContent = "Prediction failed. Check console.";

  } finally {
    predictButton.disabled = false;
  }
}


// ==========================================
// 10. PREDICTION BUTTON
// ==========================================

predictButton.addEventListener("click", predictDigit);

function createDigitModel() {
  const model = tf.sequential();

  // First convolutional layer
  model.add(tf.layers.conv2d({
    inputShape: [28, 28, 1],
    filters: 32,
    kernelSize: 3,
    activation: "relu",
    padding: "same"
  }));

  // Reduce image dimensions
  model.add(tf.layers.maxPooling2d({
    poolSize: 2,
    strides: 2
  }));

  // Second convolutional layer
  model.add(tf.layers.conv2d({
    filters: 64,
    kernelSize: 3,
    activation: "relu",
    padding: "same"
  }));

  model.add(tf.layers.maxPooling2d({
    poolSize: 2,
    strides: 2
  }));

  // Convert feature maps into a vector
  model.add(tf.layers.flatten());

  // Learn combinations of visual features
  model.add(tf.layers.dense({
    units: 128,
    activation: "relu"
  }));

  model.add(tf.layers.dropout({
    rate: 0.3
  }));

  // Final digit classification
  model.add(tf.layers.dense({
    units: 10,
    activation: "softmax"
  }));

  model.compile({
    optimizer: tf.train.adam(0.001),
    loss: "categoricalCrossentropy",
    metrics: ["accuracy"]
  });

  return model;
}


async function loadSavedModel() {
  const status = document.getElementById("modelStatus");

  status.textContent = "Downloading trained model...";
  predictButton.disabled = true;

  try {
    // 1. Download the model architecture
    const modelUrl = new URL(
      "./model/digitlens-cnn.json",
      window.location.href
    );

    const modelResponse = await fetch(modelUrl);

    if (!modelResponse.ok) {
      throw new Error("Could not download model JSON: " + modelResponse.status);
    }

    const modelJSON = await modelResponse.json();

    // 2. Download the model weights
    const weightPath = modelJSON.weightsManifest[0].paths[0];
    const weightsUrl = new URL(weightPath, modelUrl);

    status.textContent = "Downloading neural network weights...";
console.log("WEIGHTS URL:", weightsUrl.href);
status.textContent = "Requesting weights from: " + weightsUrl.href;
    const weightsResponse = await fetch(weightsUrl);
    status.textContent = "Weights response received. Reading file...";

    if (!weightsResponse.ok) {
      throw new Error("Could not download weights: " + weightsResponse.status);
    }

    const reader = weightsResponse.body.getReader();
    status.textContent = "STREAMING READER STARTED";
const chunks = [];
let received = 0;

while (true) {
    const { done, value } = await reader.read();

    if (done) break;

    chunks.push(value);
    received += value.length;

    status.textContent =
        `Downloading weights... ${(received / 1024 / 1024).toFixed(2)} MB`;
}

const weightData = new Uint8Array(received);

let offset = 0;

for (const chunk of chunks) {
    weightData.set(chunk, offset);
    offset += chunk.length;
}

status.textContent =
    `Weights downloaded: ${(received / 1024 / 1024).toFixed(2)} MB. Initializing model...`;
    console.log("WEIGHTS SIZE:", weightData.byteLength);
status.textContent =
  `Weights downloaded: ${(weightData.byteLength / 1024 / 1024).toFixed(2)} MB. Initializing model...`;
    status.textContent =
  `Weights downloaded: ${(weightData.byteLength / 1024 / 1024).toFixed(2)} MB. Initializing model...`;
    // 3. Prepare the model for TensorFlow.js
    const modelArtifacts = {
      modelTopology: modelJSON.modelTopology,
      format: modelJSON.format,
      generatedBy: modelJSON.generatedBy,
      convertedBy: modelJSON.convertedBy,
      weightSpecs: modelJSON.weightsManifest[0].weights,
      weightData: weightData
    };

    // 4. Load the CNN from downloaded data
    digitModel = await tf.loadLayersModel(
      tf.io.fromMemory(modelArtifacts)
    );

    console.log("Saved CNN loaded successfully!");

    status.textContent = "Model ready.";
    predictButton.disabled = false;

  } catch (error) {
    console.error("Model loading failed:", error);

    status.textContent = "Model failed to load.";
  }
}




loadSavedModel();
