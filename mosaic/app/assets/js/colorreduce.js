const palette = [
    [0, 0, 0],       // Black
    [255, 255, 255], // White
    [255, 0, 0]      // Red
];

function getClosestColor(r, g, b, palette) {
    let closestColor = null;
    let minDistance = Infinity;

    for (let color of palette) {
        // Euclidean distance formula
        let distance = Math.sqrt(
            Math.pow(r - color[0], 2) +
            Math.pow(g - color[1], 2) +
            Math.pow(b - color[2], 2)
        );

        if (distance < minDistance) {
            minDistance = distance;
            closestColor = color;
        }
    }
    return closestColor;
}

function reducePalette(canvas, ctx, targetPalette) {
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = imageData.data;

    for (let i = 0; i < data.length; i += 4) {
        let r = data[i];
        let g = data[i + 1];
        let b = data[i + 2];

        let [nr, ng, nb] = getClosestColor(r, g, b, targetPalette);

        data[i] = nr;
        data[i + 1] = ng;
        data[i + 2] = nb;
        // data[i+3] is alpha, keeping it unchanged
    }
    ctx.putImageData(imageData, 0, 0);
}

// Usage
const canvas = document.getElementById('myCanvas');
const ctx = canvas.getContext('2d');
// Assuming image is loaded
reducePalette(canvas, ctx, palette);
