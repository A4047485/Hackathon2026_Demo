import gradio as gr
from PIL import Image


def convert_to_black_and_white(image: Image.Image | None) -> Image.Image | None:
    """Convert an uploaded image to grayscale."""
    if image is None:
        return None

    return image.convert("L")


def build_app() -> gr.Interface:
    return gr.Interface(
        fn=convert_to_black_and_white,
        inputs=gr.Image(type="pil", label="Upload a color image"),
        outputs=gr.Image(type="pil", label="Black and white image"),
        title="Image Converter",
        description="Upload a colored image to convert it into a black and white image.",
    )


def main() -> None:
    app = build_app()
    app.launch()


if __name__ == "__main__":
    main()
