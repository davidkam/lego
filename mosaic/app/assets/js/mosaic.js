class LegoMosaic {
  #imageWidth = 0;
  #imageHeight = 0;
  #imageResolution = 0;
  #imageRatio = 0;
  #mosaicWidth = 0;
  #mosaicHeight = 0;
  #mosaicResolution = 0;
  #mosaicRatio = 0;
  #mosaicCost = 0;
  #imageData = null;
  #mosaicData = null;

  constructor() {
  }

  set imageWidth(width) {
    document.getElementById("imageWidth").innerHTML = width;
    this.#imageWidth = width;
  }

  set imageHeight(height) {
    document.getElementById("imageHeight").innerHTML = height;
    this.#imageHeight = height;
  }

  set imageMetadata(junk) {
    this.#imageResolution = this.#imageWidth * this.#imageHeight;
    this.#imageRatio = this.#imageWidth / this.#imageHeight;

    let factor = gcd(this.#imageWidth, this.#imageHeight);
    document.getElementById("imageResolution").innerHTML = this.#imageResolution
    document.getElementById("imageRatio").innerHTML = this.#imageRatio + " (" + (this.#imageWidth / factor) + ":" + (this.#imageHeight / factor) + ")";
  }

  set mosaicMetaData(junk) {
    this.#mosaicWidth = parseFloat(mosaicWidth.value);
    this.#mosaicHeight = parseFloat(mosaicHeight.value);
    this.#mosaicResolution = parseFloat(mosaicResolution.value);

    let factor = gcd(this.#mosaicWidth, this.#mosaicHeight);
    document.getElementById("mosaicWidth").innerHTML = this.#mosaicWidth;
    document.getElementById("mosaicHeight").innerHTML = this.#mosaicHeight;
    document.getElementById("mosaicResolution").innerHTML = this.#mosaicWidth * this.#mosaicHeight;
    mosaicRatio.value = (this.#mosaicWidth / factor) + ":" + (this.#mosaicHeight / factor);
  }

  get imageWidth() {
    return this.#imageWidth;
  }

  get imageHeight() {
    return this.#imageHeight;
  }

  get mosaicWidth() {
    return this.#mosaicWidth;
  }

  get mosaicHeight() {
    return this.#mosaicHeight;
  }

  get mosaicResolution() {
    return this.#mosaicResolution;
  }
}

let lm;
let cropper;
let imageImg;
let uploadImage;
let mosaicRatio;
let mosaicWidth;
let mosaicHeight;

function loadImage(e) {
  let img = new Image();
  let f = uploadImage.files[0];
  let url = window.URL || window.webkitURL;
  let src = url.createObjectURL(f);

  img.src = src;
  img.onload = function () {
    imageImg.width = document.getElementById("imageSelect").clientWidth;
    imageImg.src = src;
    url.revokeObjectURL(src);
    lm.imageWidth = img.width;
    lm.imageHeight = img.height;
    lm.imageMetadata = null;
    let imageWidth = Math.floor(img.width / 16) * 16;
    let imageHeight = Math.floor(img.height / 16) * 16;
    mosaicWidth.min = 16;
    mosaicWidth.max = imageWidth;
    mosaicWidth.value = imageWidth;
    mosaicWidth.step = 16;
    mosaicHeight.min = 16;
    mosaicHeight.max = imageHeight;
    mosaicHeight.value = imageHeight;
    mosaicHeight.step = 16;
    mosaicRatio.disabled = false;
    drawCropper();

    // show cropper+resolution options
    accordions = document.getElementById("selectOptions").getElementsByClassName("accordion-button");
    accordions[0].classList.remove("collapsed");
    document.getElementById("selectOptionsOne").classList.add("show");
  }
}

function loadMosaicImage(e) {
  let img = new Image();
  let f = uploadImage.files[0];
  let url = window.URL || window.webkitURL;
  let src = url.createObjectURL(f);

  img.src = src;
  img.onload = function () {
    imageImg.width = document.getElementById("imageSelect").clientWidth;
    imageImg.src = src;
    url.revokeObjectURL(src);
    lm.imageWidth = img.width;
    lm.imageHeight = img.height;
    lm.imageMetadata = null;
    let imageWidth = Math.floor(img.width / 16) * 16;
    let imageHeight = Math.floor(img.height / 16) * 16;
    mosaicWidth.min = 16;
    mosaicWidth.max = imageWidth;
    mosaicWidth.value = imageWidth;
    mosaicWidth.step = 16;
    mosaicHeight.min = 16;
    mosaicHeight.max = imageHeight;
    mosaicHeight.value = imageHeight;
    mosaicHeight.step = 16;
    mosaicRatio.disabled = false;
    drawCropper();

    // show cropper+resolution options
    accordions = document.getElementById("selectOptions").getElementsByClassName("accordion-button");
    accordions[0].classList.remove("collapsed");
    document.getElementById("selectOptionsOne").classList.add("show");
  }
}

function getCropperBlob() {
  console.log(cropper.getCroppedCanvas().getContext("2d").getImageData(0,0,lm.mosaicWidth,lm.mosaicHeight));
  cropper.getCroppedCanvas({
    fillColor: '#fff',
    imageSmoothingEnabled: false,
    imageSmoothingQuality: 'high',
  }).toBlob((blob) => {
    console.log(blob);
  });
}

function drawCropper() {
  lm.mosaicMetaData = null;

  imageImg.addEventListener('ready', resizeCropBox);

  if (cropper) {
    cropper.destroy();
  }

  cropper = new Cropper(imageImg, {
    aspectRatio: lm.mosaicWidth / lm.mosaicHeight,
    cropBoxResizable: false,
    zoomOnWheel: false,
    zoomOnTouch: false,
    autoCropArea: 0,
  });
  imageImg.addEventListener('cropend', getCropperBlob);
}

function resizeCropBox() {
  if (cropper.ready === true) {
    let contData = cropper.getContainerData();
    cropper.setCropBoxData({ width: lm.mosaicWidth / lm.imageWidth * contData.width, height: lm.mosaicHeight / lm.imageHeight * contData.height });
    getCropperBlob();
  } else {
    return
  }
}

function updateRatio() {
  let regex =  /^(\d+):(\d+)$/
  let m = mosaicRatio.value.match(regex);
  // make sure entered in value is in the format <number>:<number>
  if(m === null) {
    lm.mosaicMetaData = null;
    return;
  }
  let newWidth = parseInt(m[1]);
  let newHeight = parseInt(m[2]);
  // make sure both are non-zero
  if (!newWidth || ! newHeight) {
    lm.mosaicMetaData = null;
    return;
  }
  let factor = Math.min(Math.floor(lm.imageWidth / 16 / newWidth), (lm.imageHeight / 16 / newHeight));
  mosaicWidth.value = factor * 16 * newWidth;
  mosaicHeight.value = factor * 16 * newHeight;
  drawCropper();
}

function gcd(a,b) {
  if (!b) {
    return a;
  }
  return gcd(b, a % b);
}

async function generateColorSelect() {
  const response = await fetch('assets/data/lego.json');
  const colors = await response.json();
  const paletteSelect = document.getElementById('paletteSelect');
  paletteSelect.replaceChildren();
  let x = 0;
  for (const color of colors){
    x++;

    let checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.classList.add('btn-check');
    checkbox.autocomplete = 'off';
    checkbox.value = color['hex'];
    checkbox.id = 'btn-check' + x;

    let label = document.createElement('label')
    label.htmlFor = 'btn-check' + x;
    label.classList.add('btn');
    label.classList.add('btn-primary');
    label.classList.add('color-select');
    label.style.cssText = 'background-color: #' + color['hex'];
    label.appendChild(document.createTextNode(' '));

    paletteSelect.appendChild(checkbox);
    paletteSelect.appendChild(label);
  } 


/*
                        <input type="checkbox" class="btn-check" id="btn-check2" autocomplete="off">
                        <label class="btn btn-primary color-select" for="btn-check2"> </label>
*/

}

async function init() {
  imageImg = document.getElementById("image");
  uploadImage = document.getElementById("uploadImage")
  mosaicRatio = document.getElementById("mosaicRatio");
  mosaicWidth = document.getElementById("mosaicWidthRange");
  mosaicHeight = document.getElementById("mosaicHeightRange");
  mosaicScale = document.getElementById("mosaicScaleRange");

  uploadImage.value = '';
  mosaicRatio.value = '';
  mosaicRatio.disabled = true;

  uploadImage.addEventListener("change", loadImage, false);
  mosaicWidth.addEventListener("change", drawCropper);
  mosaicHeight.addEventListener("change", drawCropper);
  mosaicRatio.addEventListener("blur", updateRatio);

  lm = new LegoMosaic()

  // dem popovers for help!
  var popoverTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="popover"]'))
  var popoverList = popoverTriggerList.map(function (popoverTriggerEl) {
    return new bootstrap.Popover(popoverTriggerEl)
  })

  await generateColorSelect();
}

window.onload = init;
