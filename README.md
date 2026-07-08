# File Metadata Inspector

A vanilla web application built for COSC-HackWeek2026 that extracts and displays hidden metadata from uploaded files right in the browser. 

## Features
- **General File Info:** Extracts MIME type, file size, and creation/modification date using the native Browser File API.
- **Image Dimensions:** Calculates exact pixel width, height, and megapixel count for uploaded images.
- **EXIF Data Extraction:** Utilizes `EXIF.js` to extract hidden camera metadata from JPEG and TIFF images, including:
  - Camera Make and Model
  - Original Date/Time taken
  - GPS Coordinates (parsed and converted to decimal format)

## Setup Instructions

This is a pure front-end application with no build steps or backend required.

1. Clone the repository.
2. Open `index.html` directly in your favorite modern web browser.
3. Drag and drop a file (try a photo taken from a smartphone) into the upload zone to view its metadata.

*Note: All processing happens locally in the browser. Files are never uploaded to any server, ensuring complete privacy.*

## Demo Screenshots

Here is an example of the kind of images you can inspect using the File Metadata Inspector:

![Black Hole Demo](demo-image.jpg)

Here is a screenshot showing the metadata output:

![Output Screenshot](demo-output.png)