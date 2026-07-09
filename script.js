const MODEL_URL = "./model/";

let model;
let maxPredictions;

const imageUpload = document.getElementById("imageUpload");
const previewImage = document.getElementById("previewImage");
const predictBtn = document.getElementById("predictBtn");
const clearBtn = document.getElementById("clearBtn");
const labelContainer = document.getElementById("label-container");
const topResult = document.getElementById("top-result");
const statusText = document.getElementById("status");

async function loadModel() {
  try {
    statusText.textContent = "Loading model...";
    const modelURL = MODEL_URL + "model.json";
    const metadataURL = MODEL_URL + "metadata.json";

    model = await tmImage.load(modelURL, metadataURL);
    maxPredictions = model.getTotalClasses();

    statusText.textContent = "Model loaded successfully. Upload an image and click Predict.";
  } catch (error) {
    console.error("Error loading model:", error);
    statusText.textContent = "Failed to load model. Check that model files are inside the /model folder.";
  }
}

imageUpload.addEventListener("change", function (event) {
  const file = event.target.files[0];
  if (!file) return;

  const imageURL = URL.createObjectURL(file);
  previewImage.src = imageURL;
  previewImage.style.display = "block";

  labelContainer.innerHTML = "";
  topResult.innerHTML = "";
  statusText.textContent = "Image selected. Click Predict.";
});

predictBtn.addEventListener("click", async () => {
  if (!model) {
    statusText.textContent = "Model is still loading. Please wait.";
    return;
  }

  if (!previewImage.src || previewImage.style.display === "none") {
    statusText.textContent = "Please upload an image first.";
    return;
  }

  try {
    statusText.textContent = "Predicting...";
    const prediction = await model.predict(previewImage, false);

    prediction.sort((a, b) => b.probability - a.probability);

    displayResults(prediction);

    const best = prediction[0];
    topResult.innerHTML = `Top Prediction: <strong>${best.className}</strong> (${(best.probability * 100).toFixed(2)}%)`;
    statusText.textContent = "Prediction complete.";
  } catch (error) {
    console.error("Prediction error:", error);
    statusText.textContent = "Something went wrong during prediction.";
  }
});

clearBtn.addEventListener("click", () => {
  imageUpload.value = "";
  previewImage.src = "";
  previewImage.style.display = "none";
  labelContainer.innerHTML = "";
  topResult.innerHTML = "";
  statusText.textContent = "Upload an image to begin.";
});

function displayResults(predictions) {
  labelContainer.innerHTML = "";

  predictions.forEach((pred) => {
    const probability = (pred.probability * 100).toFixed(2);

    const resultItem = document.createElement("div");
    resultItem.className = "result-item";

    resultItem.innerHTML = `
      <div class="result-label">
        <span>${pred.className}</span>
        <span>${probability}%</span>
      </div>
      <div class="progress-bar">
        <div class="progress-fill" style="width:${probability}%"></div>
      </div>
    `;

    labelContainer.appendChild(resultItem);
  });
}

loadModel();