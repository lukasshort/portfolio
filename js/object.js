import { cube , icosahedron } from "./shapes.js";

const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

canvas.width = canvas.clientWidth;
canvas.height = canvas.clientHeight;

let mouseX = 0;
let mouseY = 0;

let lastMouseX = 0;
let lastMouseY = 0;
let mousedown = false;

canvas.addEventListener("pointerdown", function(e) {
    mousedown = true;

    lastMouseX = e.clientX;
    lastMouseY = e.clientY;

    canvas.setPointerCapture(e.pointerId);
});

canvas.addEventListener("pointermove", function(e) {
    mouseX = e.clientX;
    mouseY = e.clientY;
});

canvas.addEventListener("pointerup", function() {
    mousedown = false;

    let length = Math.sqrt(velX*velX + velY*velY);

    if(length > 0) {
        baseVelX = velX / length * 0.005;
        baseVelY = velY / length * 0.005;
    }
});

canvas.addEventListener("pointercancel", function() {
    mousedown = false;
});

const objects = [cube, icosahedron];
let objectIndex = 0;

let mainObj = objects[objectIndex];
let sizeUpScale = mainObj.scale*2;

let rotation = {
    w: 1,
    x: Math.random(),
    y: Math.random(),
    z: Math.random()
};

let velX = 0;
let velY = 0;

let baseVelX = 0.002;
let baseVelY = 0.003;

let targetVelX = 0;
let targetVelY = 0;

let friction = 0.96;
let acceleration = 0.1;

function update() {
    let dx = mouseX - lastMouseX;
    let dy = mouseY - lastMouseY;

    if(mousedown) {
        targetVelX = dy * 0.01;
        targetVelY = -dx * 0.01;
    } else {
        targetVelX = baseVelX;
        targetVelY = baseVelY;
    }

    velX += (targetVelX - velX) * (mousedown ? acceleration : 0.01);
    velY += (targetVelY - velY) * (mousedown ? acceleration : 0.01);

    let changeX = createRotation(1, 0, 0, velX);
    let changeY = createRotation(0, 1, 0, velY);

    rotation = multiply(changeY, multiply(changeX, rotation));
    rotation = normalize(rotation);

    lastMouseX = mouseX;
    lastMouseY = mouseY;
}

function render(viewmode) {

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    let points = [];

    for(let i = 0; i < mainObj.verts.length; i++) {
        // move the cube's center to (0, 0, 0)
        let x1 = mainObj.verts[i][0]*sizeUpScale;
        let y1 = mainObj.verts[i][1]*sizeUpScale;
        let z1 = mainObj.verts[i][2]*sizeUpScale;

        let rotated = rotatePoint([x1, y1, z1], rotation);

        let x4 = rotated[0];
        let y4 = rotated[1];
        let z3 = rotated[2];

        // scale up and move to the middle of the canvas
        let scale = 500 / (z3 + 100);
        points.push([x4 * scale + canvas.width / 2, y4 * scale + canvas.height / 2]);
    }

    switch(viewmode) {
        case "light":
            ctx.strokeStyle = "black";
            break;
        case "dark":
            ctx.strokeStyle = "white";
            break;
    }
    // draw the 12 edges
    ctx.beginPath();
    ctx.lineWidth = 1;
    for(let i = 0; i < mainObj.faces.length; i++) {
        const face = mainObj.faces[i];
        ctx.moveTo(points[face[0]][0], points[face[0]][1])
        for(let e = 1; e < face.length; e ++) {
            //ctx.lineTo(points[face[e]][0], points[face[e]][1]);
            ctx.lineTo(points[face[e]][0], points[face[e]][1]);
            //ctx.fillText(face[e], points[face[e]][0], points[face[e]][1])
        }
        ctx.closePath();
    }
    ctx.stroke();
}

function drawCube(viewmode) {
    update();
    render(viewmode);
}

function line(a, b) {
    ctx.moveTo(a[0], a[1]);
    ctx.lineTo(b[0], b[1]);
}

function createRotation(axisX, axisY, axisZ, angle) {
    let half = angle / 2;

    return {
        w: Math.cos(half),
        x: axisX * Math.sin(half),
        y: axisY * Math.sin(half),
        z: axisZ * Math.sin(half)
    };
}

function multiply(a, b) {
    return {
        w: a.w * b.w - a.x * b.x - a.y * b.y - a.z * b.z,

        x: a.w * b.x + a.x * b.w + a.y * b.z - a.z * b.y,

        y: a.w * b.y - a.x * b.z + a.y * b.w + a.z * b.x,

        z: a.w * b.z + a.x * b.y - a.y * b.x + a.z * b.w
    };
}

function inverse(q) {
    return {
        w: q.w,
        x: -q.x,
        y: -q.y,
        z: -q.z
    };
}

function rotatePoint(point, q) {
    let p = {
        w: 0,
        x: point[0],
        y: point[1],
        z: point[2]
    };

    let qInv = inverse(q);

    let result = multiply(multiply(q, p), qInv);

    return [
        result.x,
        result.y,
        result.z
    ];
}

function normalize(q) {
    let length = Math.sqrt(
        q.w*q.w +
        q.x*q.x +
        q.y*q.y +
        q.z*q.z
    );

    return {
        w: q.w / length,
        x: q.x / length,
        y: q.y / length,
        z: q.z / length
    };
}

function updateObjectIndex() {
    objectIndex ++;
    if(objectIndex >= objects.length) {objectIndex = 0}
    mainObj = objects[objectIndex];
    sizeUpScale = mainObj.scale*2;

    return objectIndex;
}

export { drawCube , updateObjectIndex };