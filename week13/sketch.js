/* ========================================
   WEEK 13: WINDOWS, THE IDEALIZED SELF
   Web version of my TouchDesigner piece "Flocking_windows".

   Cursors flock together (separation, alignment, cohesion).
   When a visitor is on camera they are drawn toward the person,
   then scatter when they get too close, and regroup once the
   person leaves: approach → scatter → regroup.

   The webcam is read with MediaPipe's selfie segmentation,
   which runs entirely in the browser. Nothing is uploaded.
   Without a camera, the mouse plays the visitor.
======================================== */

const NUM_CURSORS = 220;

// presence grid: a low-resolution map of where the person is
const GW = 64;
const GH = 36;
let presence = new Float32Array(GW * GH);

// how strongly the cursors react (same ideas as visitor_settings in TouchDesigner)
const SCATTER_RADIUS = 120;   // pixels: how close is "too close"
const SCATTER_FORCE = 0.9;
const APPROACH_FORCE = 0.035;
const TRAIL_FADE = 0.93;      // how long a person leaves a trace

let cursors = [];
let holder, button;

// camera + MediaPipe
let video = null;
let segmenter = null;
let cameraOn = false;
let lastVideoTime = -1;
let frameCounter = 0;

const MP_VERSION = '0.10.14';
const MP_URL = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@' + MP_VERSION;
const MODEL_URL = 'https://storage.googleapis.com/mediapipe-models/image_segmenter/selfie_segmenter/float16/latest/selfie_segmenter.tflite';


function setup() {
  holder = document.getElementById('flock-holder');
  let w = holder.clientWidth;
  let c = createCanvas(w, w * 9 / 16);
  c.parent(holder);

  for (let i = 0; i < NUM_CURSORS; i++) {
    cursors.push(new Cursor(random(width), random(height)));
  }

  button = document.getElementById('cam-button');
  button.addEventListener('click', startCamera);
}


function windowResized() {
  let w = holder.clientWidth;
  resizeCanvas(w, w * 9 / 16);
}


/* ----------------------------------------
   CAMERA
---------------------------------------- */

async function startCamera() {
  if (cameraOn) return;
  button.textContent = '[ LOADING... ]';

  try {
    // MediaPipe is loaded only when the visitor asks for the camera
    const vision = await import(MP_URL + '/vision_bundle.mjs');
    const files = await vision.FilesetResolver.forVisionTasks(MP_URL + '/wasm');

    segmenter = await vision.ImageSegmenter.createFromOptions(files, {
      baseOptions: { modelAssetPath: MODEL_URL, delegate: 'GPU' },
      runningMode: 'VIDEO',
      outputCategoryMask: false,
      outputConfidenceMasks: true
    });

    video = document.createElement('video');
    video.playsInline = true;
    video.muted = true;
    video.srcObject = await navigator.mediaDevices.getUserMedia({
      video: { width: 640, height: 360 }
    });
    await video.play();

    cameraOn = true;
    button.textContent = '[ CAMERA ON ]';
  } catch (err) {
    console.error(err);
    button.textContent = '[ NO CAMERA: USING YOUR MOUSE ]';
  }
}


/* ----------------------------------------
   PRESENCE MAP
---------------------------------------- */

function updatePresence() {
  // let the old trace fade so the flock can slowly regroup
  for (let i = 0; i < presence.length; i++) presence[i] *= TRAIL_FADE;

  if (cameraOn) {
    frameCounter++;
    // segment every other frame, and only when the camera has a new frame
    if (frameCounter % 2 === 0 && video.currentTime !== lastVideoTime) {
      lastVideoTime = video.currentTime;
      segmenter.segmentForVideo(video, performance.now(), readMask);
    }
  } else if (mouseInside()) {
    // no camera: the mouse is a small "person"
    let gx = mouseX / width * GW;
    let gy = mouseY / height * GH;
    for (let y = 0; y < GH; y++) {
      for (let x = 0; x < GW; x++) {
        let d = dist(x, y, gx, gy);
        if (d < 4) {
          let i = y * GW + x;
          presence[i] = max(presence[i], 1 - d / 4);
        }
      }
    }
  }
}

function readMask(result) {
  const mask = result.confidenceMasks[0];
  const mw = mask.width;
  const mh = mask.height;
  const data = mask.getAsFloat32Array();

  for (let y = 0; y < GH; y++) {
    for (let x = 0; x < GW; x++) {
      // mirror horizontally so moving left moves left on screen
      let mx = floor((1 - (x + 0.5) / GW) * mw);
      let my = floor((y + 0.5) / GH * mh);
      let v = data[my * mw + mx];
      let i = y * GW + x;
      if (v > presence[i]) presence[i] = v;
    }
  }
}

function mouseInside() {
  return mouseX > 0 && mouseX < width && mouseY > 0 && mouseY < height;
}


/* ----------------------------------------
   DRAW LOOP
---------------------------------------- */

function draw() {
  // translucent black leaves soft motion trails
  background(0, 70);

  updatePresence();
  drawSilhouette();

  // where is the person overall? (used for the approach pull)
  let total = 0, cx = 0, cy = 0;
  let cellW = width / GW, cellH = height / GH;
  for (let y = 0; y < GH; y++) {
    for (let x = 0; x < GW; x++) {
      let p = presence[y * GW + x];
      if (p > 0.3) {
        total += p;
        cx += (x + 0.5) * cellW * p;
        cy += (y + 0.5) * cellH * p;
      }
    }
  }
  let person = total > 3 ? createVector(cx / total, cy / total) : null;

  for (let c of cursors) {
    c.flock(cursors);
    c.react(person);
    c.update();
    c.edges();
    c.show();
  }
}

// a very faint trace of the visitor, so they can see themselves
function drawSilhouette() {
  noStroke();
  let cellW = width / GW, cellH = height / GH;
  for (let y = 0; y < GH; y++) {
    for (let x = 0; x < GW; x++) {
      let p = presence[y * GW + x];
      if (p > 0.05) {
        fill(255, 0, 140, p * 18);
        rect(x * cellW, y * cellH, cellW, cellH);
      }
    }
  }
}


/* ----------------------------------------
   CURSOR (one flocking agent)
---------------------------------------- */

class Cursor {
  constructor(x, y) {
    this.pos = createVector(x, y);
    this.vel = p5.Vector.random2D().mult(random(1, 2));
    this.acc = createVector();
    this.maxSpeed = 2.6;
    this.maxForce = 0.05;
    this.size = random(0.7, 1.1);
  }

  flock(all) {
    let sep = createVector(), ali = createVector(), coh = createVector();
    let nSep = 0, nNear = 0;

    for (let o of all) {
      if (o === this) continue;
      let d = p5.Vector.dist(this.pos, o.pos);
      if (d < 22) {
        sep.add(p5.Vector.sub(this.pos, o.pos).div(d + 0.001));
        nSep++;
      }
      if (d < 55) {
        ali.add(o.vel);
        coh.add(o.pos);
        nNear++;
      }
    }

    if (nSep > 0) this.acc.add(this.steer(sep).mult(1.5));
    if (nNear > 0) {
      this.acc.add(this.steer(ali.div(nNear)));
      coh.div(nNear).sub(this.pos);
      this.acc.add(this.steer(coh));
    }
  }

  // approach → scatter
  react(person) {
    let cellW = width / GW, cellH = height / GH;
    let gx = floor(this.pos.x / cellW), gy = floor(this.pos.y / cellH);
    let r = ceil(SCATTER_RADIUS / cellW);
    let push = createVector();

    for (let y = max(0, gy - r); y <= min(GH - 1, gy + r); y++) {
      for (let x = max(0, gx - r); x <= min(GW - 1, gx + r); x++) {
        let p = presence[y * GW + x];
        if (p < 0.2) continue;
        let px = (x + 0.5) * cellW, py = (y + 0.5) * cellH;
        let d = dist(this.pos.x, this.pos.y, px, py);
        if (d < SCATTER_RADIUS && d > 0.01) {
          let away = createVector(this.pos.x - px, this.pos.y - py).div(d);
          push.add(away.mult(p * (1 - d / SCATTER_RADIUS)));
        }
      }
    }

    if (push.magSq() > 0) {
      // too close: burst away
      push.setMag(SCATTER_FORCE);
      this.acc.add(push);
    } else if (person) {
      // far away: drawn toward the visitor, the idealized self
      let toward = p5.Vector.sub(person, this.pos).setMag(APPROACH_FORCE);
      this.acc.add(toward);
    }
  }

  steer(desired) {
    desired.setMag(this.maxSpeed);
    let s = p5.Vector.sub(desired, this.vel);
    s.limit(this.maxForce);
    return s;
  }

  update() {
    this.vel.add(this.acc);
    // scattering cursors may briefly go faster
    this.vel.limit(this.maxSpeed * 2.2);
    if (this.vel.mag() > this.maxSpeed) this.vel.mult(0.97);
    this.pos.add(this.vel);
    this.acc.mult(0);
  }

  edges() {
    if (this.pos.x < -10) this.pos.x = width + 10;
    if (this.pos.x > width + 10) this.pos.x = -10;
    if (this.pos.y < -10) this.pos.y = height + 10;
    if (this.pos.y > height + 10) this.pos.y = -10;
  }

  // a classic arrow cursor pointing the way it flies
  show() {
    push();
    translate(this.pos.x, this.pos.y);
    rotate(this.vel.heading() + HALF_PI);
    scale(this.size);
    stroke(0);
    strokeWeight(1);
    fill(255);
    beginShape();
    vertex(0, -10);
    vertex(0, 7);
    vertex(4, 3);
    vertex(7, 10);
    vertex(9, 9);
    vertex(6, 2);
    vertex(11, 2);
    endShape(CLOSE);
    pop();
  }
}
