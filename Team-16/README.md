# MonoSnap Image Converter

MonoSnap is a simple mobile-friendly web app that converts a coloured image to a black-and-white version directly in the browser.

## Features

- upload an image from your device
- preview the **original** and **black-and-white** images on the same screen
- convert the image locally in the browser using canvas processing
- download the converted result as a PNG file
- reset the screen and try another image

## How it works

1. Choose an image file.
2. The original image appears in the **Before** panel.
3. Click **Convert to black and white**.
4. The processed image appears in the **After** panel.
5. Click **Download result** to save the converted image.

## Run locally

No build step is required.

### Option 1: open directly

Open `index.html` in your browser.

### Option 2: run a local server with Python

```bash
cd Team-16
python -m http.server 8000
```

Then open `http://localhost:8000` in your browser.

## Notes

- image conversion happens entirely on your device in the browser
- the layout is designed to work well on phones and desktop screens
- both before and after images remain visible on the same screen for comparison