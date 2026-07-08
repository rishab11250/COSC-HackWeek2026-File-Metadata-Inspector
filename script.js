// DOM Elements
const dropZone = document.getElementById('dropZone');
const fileInput = document.getElementById('fileInput');
const resultsArea = document.getElementById('resultsArea');
const fileNameDisplay = document.getElementById('fileName');
const resetBtn = document.getElementById('resetBtn');

const generalMetaList = document.getElementById('generalMeta');
const imageCard = document.getElementById('imageCard');
const imageMetaList = document.getElementById('imageMeta');
const exifCard = document.getElementById('exifCard');
const exifMetaList = document.getElementById('exifMeta');

// Drag & Drop Events
dropZone.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropZone.classList.add('dragover');
});

dropZone.addEventListener('dragleave', () => {
    dropZone.classList.remove('dragover');
});

dropZone.addEventListener('drop', (e) => {
    e.preventDefault();
    dropZone.classList.remove('dragover');
    if (e.dataTransfer.files.length > 0) {
        processFile(e.dataTransfer.files[0]);
    }
});

fileInput.addEventListener('change', (e) => {
    if (e.target.files.length > 0) {
        processFile(e.target.files[0]);
    }
});

resetBtn.addEventListener('click', () => {
    resultsArea.classList.add('hidden');
    dropZone.classList.remove('hidden');
    fileInput.value = ''; // Reset input
});

// Main processing function
function processFile(file) {
    // UI Swap
    dropZone.classList.add('hidden');
    resultsArea.classList.remove('hidden');
    
    // Reset previous lists
    generalMetaList.innerHTML = '';
    imageMetaList.innerHTML = '';
    exifMetaList.innerHTML = '';
    imageCard.classList.add('hidden');
    exifCard.classList.add('hidden');

    fileNameDisplay.textContent = file.name;

    // 1. General File API Metadata
    addListItem(generalMetaList, 'MIME Type', file.type || 'Unknown');
    addListItem(generalMetaList, 'Size', formatBytes(file.size));
    
    const lastMod = file.lastModified ? new Date(file.lastModified).toLocaleString() : 'N/A';
    addListItem(generalMetaList, 'Last Modified', lastMod);

    // 2. Image Specifics (Dimensions & EXIF)
    if (file.type.startsWith('image/')) {
        imageCard.classList.remove('hidden');
        extractImageDimensions(file);
        
        if (file.type === 'image/jpeg' || file.type === 'image/tiff') {
            exifCard.classList.remove('hidden');
            extractExifData(file);
        } else {
            exifCard.classList.remove('hidden');
            addListItem(exifMetaList, 'EXIF Support', 'EXIF data generally only available for JPEG/TIFF.');
        }
    }
}

// Extract Dimensions using an Image object
function extractImageDimensions(file) {
    const url = URL.createObjectURL(file);
    const img = new Image();
    
    img.onload = () => {
        addListItem(imageMetaList, 'Width', img.naturalWidth + ' px');
        addListItem(imageMetaList, 'Height', img.naturalHeight + ' px');
        
        // Calculate Megapixels
        const mp = ((img.naturalWidth * img.naturalHeight) / 1000000).toFixed(1);
        addListItem(imageMetaList, 'Megapixels', mp + ' MP');
        
        URL.revokeObjectURL(url);
    };
    
    img.src = url;
}

// Extract EXIF using EXIF.js
function extractExifData(file) {
    EXIF.getData(file, function() {
        const make = EXIF.getTag(this, "Make") || "N/A";
        const model = EXIF.getTag(this, "Model") || "N/A";
        const dateTime = EXIF.getTag(this, "DateTimeOriginal") || EXIF.getTag(this, "DateTime") || "N/A";
        const software = EXIF.getTag(this, "Software") || "N/A";

        let gps = "N/A";
        const lat = EXIF.getTag(this, "GPSLatitude");
        const lon = EXIF.getTag(this, "GPSLongitude");
        const latRef = EXIF.getTag(this, "GPSLatitudeRef") || "";
        const lonRef = EXIF.getTag(this, "GPSLongitudeRef") || "";

        if (lat && lon) {
            // Convert EXIF array to decimal format for simplicity
            try {
                const decLat = convertDMSToDD(lat[0], lat[1], lat[2], latRef);
                const decLon = convertDMSToDD(lon[0], lon[1], lon[2], lonRef);
                gps = `${decLat.toFixed(5)}, ${decLon.toFixed(5)}`;
            } catch(e) {
                gps = "Data exists but parsing failed";
            }
        }

        let hasData = false;
        
        if (make !== "N/A") { addListItem(exifMetaList, 'Camera Make', make); hasData = true; }
        if (model !== "N/A") { addListItem(exifMetaList, 'Camera Model', model); hasData = true; }
        if (dateTime !== "N/A") { addListItem(exifMetaList, 'Date Taken', dateTime); hasData = true; }
        if (gps !== "N/A") { addListItem(exifMetaList, 'GPS Coordinates', gps); hasData = true; }
        if (software !== "N/A") { addListItem(exifMetaList, 'Software', software); hasData = true; }

        if (!hasData) {
            addListItem(exifMetaList, 'Result', 'No EXIF data found in this image.');
        }
    });
}

// --- Utility Functions ---

function addListItem(listElement, key, value) {
    const li = document.createElement('li');
    li.innerHTML = `<span class="key">${key}</span> <span class="val">${value}</span>`;
    listElement.appendChild(li);
}

function formatBytes(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

function convertDMSToDD(degrees, minutes, seconds, direction) {
    let dd = degrees + (minutes / 60) + (seconds / 3600);
    if (direction == "S" || direction == "W") {
        dd = dd * -1;
    }
    return dd;
}