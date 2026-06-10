const state = {
  originalImageUrl: "",
  convertedImageUrl: "",
  fileName: "",
};

const els = {
  imageInput: document.getElementById("imageInput"),
  convertButton: document.getElementById("convertButton"),
  resetButton: document.getElementById("resetButton"),
  downloadButton: document.getElementById("downloadButton"),
  fileStatus: document.getElementById("fileStatus"),
  originalPreview: document.getElementById("originalPreview"),
  convertedPreview: document.getElementById("convertedPreview"),
  processingCanvas: document.getElementById("processingCanvas"),
};

els.imageInput.addEventListener("change", handleImageSelection);
els.convertButton.addEventListener("click", convertImageToBlackAndWhite);
els.resetButton.addEventListener("click", resetApp);
els.downloadButton.addEventListener("click", downloadConvertedImage);

renderInitialState();

function handleImageSelection(event) {
  const [file] = event.target.files || [];

  clearObjectUrls();
  state.convertedImageUrl = "";

  if (!file) {
    state.originalImageUrl = "";
    state.fileName = "";
    renderInitialState();
    return;
  }

  if (!file.type.startsWith("image/")) {
    state.originalImageUrl = "";
    state.fileName = "";
    els.fileStatus.textContent = "Please choose a valid image file.";
    els.convertButton.disabled = true;
    els.downloadButton.disabled = true;
    renderEmptyPreview(els.originalPreview, "Your uploaded image will appear here.");
    renderEmptyPreview(els.convertedPreview, "The converted result will appear here after processing.");
    return;
  }

  state.originalImageUrl = URL.createObjectURL(file);
  state.fileName = file.name;

  els.fileStatus.textContent = `${file.name} selected. Ready to convert.`;
  els.convertButton.disabled = false;
  els.downloadButton.disabled = true;

  renderImagePreview(els.originalPreview, state.originalImageUrl, "Original upload preview");
  renderEmptyPreview(els.convertedPreview, "Tap convert to generate the black-and-white version.");
}

function convertImageToBlackAndWhite() {
  if (!state.originalImageUrl) {
    return;
  }

  const image = new Image();

  image.onload = () => {
    const canvas = els.processingCanvas;
    const context = canvas.getContext("2d", { willReadFrequently: true });

    canvas.width = image.naturalWidth;
    canvas.height = image.naturalHeight;

    context.drawImage(image, 0, 0);

    const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
    const { data } = imageData;

    for (let index = 0; index < data.length; index += 4) {
      const red = data[index];
      const green = data[index + 1];
      const blue = data[index + 2];
      const grayscale = Math.round(red * 0.299 + green * 0.587 + blue * 0.114);

      data[index] = grayscale;
      data[index + 1] = grayscale;
      data[index + 2] = grayscale;
    }

    context.putImageData(imageData, 0, 0);

    if (state.convertedImageUrl) {
      URL.revokeObjectURL(state.convertedImageUrl);
    }

    canvas.toBlob(
      (blob) => {
        if (!blob) {
          els.fileStatus.textContent = "Conversion failed. Please try another image.";
          return;
        }

        state.convertedImageUrl = URL.createObjectURL(blob);
        renderImagePreview(els.convertedPreview, state.convertedImageUrl, "Black and white conversion preview");
        els.fileStatus.textContent = "Conversion complete. You can compare both images and download the result.";
        els.downloadButton.disabled = false;
      },
      "image/png"
    );
  };

  image.onerror = () => {
    els.fileStatus.textContent = "Unable to read that image. Please try another file.";
  };

  image.src = state.originalImageUrl;
}

function downloadConvertedImage() {
  if (!state.convertedImageUrl) {
    return;
  }

  const link = document.createElement("a");
  link.href = state.convertedImageUrl;
  link.download = buildDownloadName(state.fileName);
  link.click();
}

function resetApp() {
  clearObjectUrls();
  state.originalImageUrl = "";
  state.convertedImageUrl = "";
  state.fileName = "";
  els.imageInput.value = "";
  renderInitialState();
}

function renderInitialState() {
  els.fileStatus.textContent = "No image selected yet. Choose a file to begin.";
  els.convertButton.disabled = true;
  els.downloadButton.disabled = true;

  renderEmptyPreview(els.originalPreview, "Your uploaded image will appear here.");
  renderEmptyPreview(els.convertedPreview, "The converted result will appear here after processing.");
}

function renderImagePreview(container, imageUrl, altText) {
  container.classList.remove("empty-state");
  container.innerHTML = `<img src="${imageUrl}" alt="${escapeHtml(altText)}" />`;
}

function renderEmptyPreview(container, message) {
  container.classList.add("empty-state");
  container.innerHTML = `<p>${escapeHtml(message)}</p>`;
}

function buildDownloadName(fileName) {
  const baseName = fileName.replace(/\.[^.]+$/, "") || "image";
  return `${baseName}-black-and-white.png`;
}

function clearObjectUrls() {
  if (state.originalImageUrl) {
    URL.revokeObjectURL(state.originalImageUrl);
  }

  if (state.convertedImageUrl) {
    URL.revokeObjectURL(state.convertedImageUrl);
  }
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}