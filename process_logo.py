from PIL import Image

def process_logo(input_path, output_path):
    img = Image.open(input_path).convert("RGBA")
    data = img.getdata()

    new_data = []
    for item in data:
        # If pixel is near white (R,G,B > 240)
        if item[0] > 240 and item[1] > 240 and item[2] > 240:
            # Change to transparent
            new_data.append((255, 255, 255, 0))
        else:
            new_data.append(item)

    img.putdata(new_data)
    
    # We crop the image to try and remove the text at the bottom.
    width, height = img.size
    img_cropped = img.crop((0, 0, width, int(height * 0.75)))
    
    img_cropped.save(output_path, "PNG")

process_logo("d:\\civic-issue-reporter\\swatchcitylogo.png", "d:\\civic-issue-reporter\\logo_transparent.png")
