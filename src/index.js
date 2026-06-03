import domready from "domready"
import "./style.css"
import Prando from "prando"
import { createNoise2D } from "simplex-noise"
import { randomPaletteWithBlack } from "./randomPalette"
import Color from "./Color"


const PHI = (1 + Math.sqrt(5)) / 2;
const TAU = Math.PI * 2;
const DEG2RAD_FACTOR = TAU / 360;

const config = {
    width: 0,
    height: 0
};

const connectionLimit = 0.05
const speed = 0.1
const ns = 0.001
/**
 * @type CanvasRenderingContext2D
 */
let ctx;
let canvas;

let noise
let palette
let rnd

const tileSize = 300;
const tileNoiseScale = 2;

function getDirection(x, y, scale = 1)
{
    const e = 0.1

    const ns2 = 0.0001

    const h = 0.15 + noise(y * ns2, x * ns2) * 0.25

    const ns = 0.03 * h

    const v0 = noise(x * ns, y * ns)
    const v1 = noise((x + e)* ns, y * ns)
    const v2 = noise(x * ns, (y + e) * ns)

    let dx = v1 - v0
    let dy = v2 - v0

    const dist = Math.sqrt(dx * dx + dy * dy)
    const f = dist === 0 ? 0 : scale / dist

    return [
        dx * f,
        dy * f
    ]
}


domready(
    () => {

        canvas = document.getElementById("screen");
        ctx = canvas.getContext("2d");

        const width = (window.innerWidth) | 0;
        const height = (window.innerHeight) | 0;

        config.width = width;
        config.height = height;

        canvas.width = width;
        canvas.height = height;


        const paint = () => {

            rnd = new Prando(0)

            palette = randomPaletteWithBlack(rnd.next())
            noise = createNoise2D( () => rnd.next() )


            const colors = palette.map(hex => Color.from(hex))
            const numColors = colors.length

            ctx.fillStyle = "#000";
            ctx.fillRect(0, 0, width, height);

            const imageData = ctx.getImageData(0, 0, width, height)

            const { data } = imageData

            let off = 0
            for (let y = 0; y < height; y++)
            {
                for (let x = 0; x < width; x++)
                {
                    const v = getDirection(x, y, tileSize >> 1);

                    const tx = Math.floor((x + v[0]) / tileSize)
                    const ty = Math.floor((y  + v[1]) / tileSize)

                    const idx =  ((1 + noise(tx * tileNoiseScale, ty * tileNoiseScale)) * numColors) >> 1
                    const col = colors[idx];

                    data[off ] = col.r
                    data[off + 1 ] = col.g
                    data[off + 2 ] = col.b

                    off += 4
                }
            }

            ctx.putImageData(imageData, 0, 0);

        }

        paint()

        canvas.addEventListener("click", paint, true)
    }
);
