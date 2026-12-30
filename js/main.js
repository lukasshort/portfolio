import { drawCube , updateObjectIndex } from "./object.js";

const $ = (selector) => document.querySelector(selector);

const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

const titleCols = ["var(--text1)", "blue"];

let viewmode = "light";

$("#viewmode-btn").addEventListener("click", function() {
    document.documentElement.classList.toggle("darkmode");
    const img = $("#viewmode-img");
    switch(viewmode) {
        case "light":
            viewmode = "dark";
            img.src = "../images/darkmode.png";
            break;
        case "dark":
            viewmode = "light";
            img.src = "../images/lightmode.png";
            break;
    }
});

$("#title-btn").addEventListener("click", function() {
    $("#title").style.color = titleCols[updateObjectIndex()];
})

function step() {
    drawCube(viewmode);
    window.requestAnimationFrame(step);
}

window.requestAnimationFrame(step);