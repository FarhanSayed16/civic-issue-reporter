from PIL import Image

def process_logo(input_path, output_path):
    img = Image.open(input_path).convert("RGBA")
    data = img.getdata()

    new_data = []
    for item in data:
        r, g, b, a = item
        # Make white background transparent
        if r > 240 and g > 240 and b > 240:
            new_data.append((255, 255, 255, 0))
        # Make dark navy blue pixels white so they show up on the dark background
        elif r < 60 and g < 60 and b < 100 and a > 0:
            # We preserve the alpha (a) for anti-aliasing if it's a blended edge
            new_data.append((255, 255, 255, a))
        else:
            new_data.append(item)

    img.putdata(new_data)
    
    # Crop the image to remove the text at the bottom.
    width, height = img.size
    img_cropped = img.crop((0, 0, width, int(height * 0.75)))
    
    img_cropped.save(output_path, "PNG")

process_logo("d:\\civic-issue-reporter\\swatchcitylogo.png", "d:\\civic-issue-reporter\\logo_transparent_white.png")
