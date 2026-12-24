import { createRoot } from "react-dom/client";
import { useRef, useState } from "react";
import type Konva from "konva";
import { PaintSurface, BG_LAYER_ID, DRAW_LAYER_ID } from "../frontend/libs/components/pagedraw/src/lib/PaintSurface";
import { useSceneStore } from "../frontend/libs/components/pagedraw/src/lib/stores/SceneState";

const state = useSceneStore.getState();
state.setBaseImageInfo({
  isBlankCanvas: true, blankCanvasWidth: 960, blankCanvasHeight: 640,
  url: "", mediaToken: "local", thumbnailUrlTemplate: "",
});
state.setActiveTool("draw");

function openImage(file?: File) {
  if (!file || !["image/png", "image/jpeg", "image/webp"].includes(file.type)) return;
  const reader = new FileReader();
  reader.onload = () => {
    const url = String(reader.result);
    const image = new Image();
    image.onload = () => {
      if (image.width * image.height > 16777216) {
        alert("Choose an image under 16 megapixels.");
        return;
      }
      if (confirm("Replace the current canvas? Save any changes first.")) {
        useSceneStore.getState().setBaseImageInfo({ url, mediaToken: "local", thumbnailUrlTemplate: "" });
      }
    };
    image.src = url;
  };
  reader.readAsDataURL(file);
}

function Canvas() {
  const scene = useSceneStore();
  const [message, setMessage] = useState("");
  const stageRef = useRef<Konva.Stage>(null);
  const transformers = useRef<Record<string, Konva.Transformer>>({});
  const base = useRef<Konva.Image>(null);

  async function save() {
    const stage = stageRef.current;
    if (!stage) return;
    const canvas = document.createElement("canvas");
    const { width, height } = scene.getAspectRatioDimensions();
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d")!;
    // Export just the document layers at native resolution, independent of zoom and pan.
    for (const id of [BG_LAYER_ID, DRAW_LAYER_ID]) {
      const layer = stage.findOne("#" + id)!;
      ctx.drawImage(layer.toCanvas({
        x: stage.x(), y: stage.y(), width: width * stage.scaleX(),
        height: height * stage.scaleY(), pixelRatio: 1 / stage.scaleX(),
      }), 0, 0);
    }
    const native = (window as Window & {
      __TAURI_INTERNALS__?: { invoke: (cmd: string, args: { encoded: string }) => Promise<string> };
    }).__TAURI_INTERNALS__;
    if (native) {
      try {
        const encoded = canvas.toDataURL("image/png").split(",")[1];
        const path = await native.invoke("save_png", { encoded });
        setMessage("Saved to " + path);
      } catch (error) {
        setMessage("Save failed — " + String(error));
      }
      return;
    }
    canvas.toBlob(blob => {
      if (!blob) return;
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "artcraft.png";
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 30000);
    });
  }

  return <>
    <header>
      <strong>ArtCraft · Offline</strong>
      <label>Open image<input type="file" hidden accept="image/png,image/jpeg,image/webp"
        onChange={e => { openImage(e.target.files?.[0]); e.target.value = ""; }} /></label>
      {(["select", "draw", "eraser", "shape"] as const).map(tool =>
        <button key={tool} aria-pressed={tool === scene.activeTool}
          onClick={() => scene.setActiveTool(tool)}>{tool}</button>)}
      <input aria-label="Brush color" type="color" value={scene.brushColor}
        onChange={e => scene.setBrushColor(e.target.value)} />
      <input aria-label="Brush width" type="range" min="1" max="80" value={scene.brushSize}
        onChange={e => scene.setBrushSize(Number(e.target.value))} />
      <button onClick={() => scene.undo()}>Undo</button>
      <button onClick={() => scene.redo()}>Redo</button>
      <button onClick={() => scene.deleteSelectedItems()}>Delete</button>
      <button onClick={save}>Save PNG</button>
    </header>
    {message && <output role="status" style={{ padding: "8px 16px", overflowWrap: "anywhere" }}>{message}</output>}
    <main><PaintSurface drawNodes={scene.drawNodes} inpaintLineNodes={[]}
      selectedNodeIds={scene.selectedNodeIds} activeTool={scene.activeTool}
      brushColor={scene.brushColor} brushSize={scene.brushSize} eraserSize={scene.brushSize}
      stageRef={stageRef} transformerRefs={transformers} baseImageRef={base}
      showMaskLayer={false} fillParentHeight /></main>
  </>;
}

createRoot(document.getElementById("root")!).render(<Canvas />);
