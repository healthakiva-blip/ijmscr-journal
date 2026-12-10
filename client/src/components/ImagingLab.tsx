import { useEffect, useRef, useState } from "react";
import { Box, Layers, ScanLine, Brain, Loader2, Play, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";

/*
 * A real MRI volume in the browser, drawn with NiiVue (BSD-2-Clause, github.com/niivue/niivue),
 * the WebGL2 viewer used by FSL and FreeSurfer tools.
 * The data is the MNI ICBM152 2009 template: an average of 152 healthy adult brains, not a patient.
 * Nothing heavy loads until the reader presses "Open the scan": the viewer code and the volume
 * (about 0.6 MB) are fetched on demand, so the page itself stays fast.
 */

const base = import.meta.env.VITE_PREVIEW === "1" ? "" : "/";
const VOLUME = `${base}imaging/mni152-2mm.nii.gz`;
const POSTERS = [
  { src: `${base}imaging/sagittal.webp`, label: "Sagittal" },
  { src: `${base}imaging/coronal.webp`, label: "Coronal" },
  { src: `${base}imaging/axial.webp`, label: "Axial" },
];

// NiiVue's SLICE_TYPE values
const VIEWS = [
  { id: 4, label: "3D render", icon: Box },
  { id: 3, label: "Three planes", icon: Layers },
  { id: 0, label: "Axial", icon: ScanLine },
  { id: 2, label: "Sagittal", icon: Brain },
] as const;

const MAPS = [
  { id: "gray", label: "Grey" },
  { id: "bone", label: "Bone" },
  { id: "copper", label: "Copper" },
  { id: "viridis", label: "Viridis" },
] as const;

type Viewer = {
  setSliceType: (t: number) => unknown;
  setColormap: (id: string, cmap: string) => void;
  setClipPlane: (dae: number[]) => void;
  setRenderAzimuthElevation: (a: number, e: number) => void;
  volumes: Array<{ id: string }>;
  scene: { renderAzimuth: number; renderElevation: number };
  cleanup?: () => void;
};

export default function ImagingLab() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const nvRef = useRef<Viewer | null>(null);
  const [state, setState] = useState<"idle" | "loading" | "ready" | "error">("idle");
  const [view, setView] = useState<number>(4);
  const [cmap, setCmap] = useState<string>("gray");
  const [cut, setCut] = useState(0);
  const [spin, setSpin] = useState(true);

  async function open() {
    if (state !== "idle" && state !== "error") return;
    setState("loading");
    try {
      const { Niivue } = await import("@niivue/niivue");
      const canvas = canvasRef.current;
      if (!canvas) return;
      const nv = new Niivue({
        backColor: [0.03, 0.05, 0.09, 1],
        show3Dcrosshair: false,
        crosshairColor: [0.35, 0.85, 1, 0.9],
        clipPlaneColor: [0, 0, 0, 0],
        isOrientCube: false,
        dragAndDropEnabled: false,
        logLevel: "silent",
        loadingText: "",
        sliceType: 4,
        multiplanarShowRender: 1,
        isColorbar: false,
        isRadiologicalConvention: false,
        fontColor: [0.75, 0.85, 1, 1],
      } as never);
      await nv.attachToCanvas(canvas);
      if (import.meta.env.VITE_PREVIEW === "1") {
        // The hosted preview cannot serve .gz files, so it carries the same bytes as base64 JSON
        const { b64 } = await (await fetch("imaging/mni152-2mm.json")).json();
        const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
        await nv.loadFromArrayBuffer(bytes.buffer, "mni152-2mm.nii.gz");
        nv.setColormap(nv.volumes[0].id, "gray");
      } else {
        await nv.loadVolumes([{ url: VOLUME, colormap: "gray", opacity: 1 }]);
      }
      nv.setRenderAzimuthElevation(120, 12);
      await nv.setVolumeRenderIllumination(0.6).catch(() => undefined);
      nvRef.current = nv as unknown as Viewer;
      setState("ready");
    } catch {
      setState("error");
    }
  }

  // Gentle auto-rotation of the 3D view while it is on screen and the reader has not taken over
  useEffect(() => {
    if (state !== "ready" || view !== 4 || !spin) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0, visible = true;
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    if (canvasRef.current) io.observe(canvasRef.current);
    const tick = () => {
      const nv = nvRef.current;
      if (nv && visible && !document.hidden) nv.setRenderAzimuthElevation(nv.scene.renderAzimuth + 0.25, nv.scene.renderElevation);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); io.disconnect(); };
  }, [state, view, spin]);

  useEffect(() => () => { nvRef.current?.cleanup?.(); }, []);

  const pickView = (id: number) => {
    setView(id);
    nvRef.current?.setSliceType(id);
  };
  const pickMap = (id: string) => {
    setCmap(id);
    const nv = nvRef.current;
    if (nv?.volumes[0]) nv.setColormap(nv.volumes[0].id, id);
  };
  const setDepth = (v: number) => {
    setCut(v);
    // depth runs from 2 (no cut) down towards 0 (halfway); azimuth 270 cuts from the left side
    nvRef.current?.setClipPlane(v === 0 ? [2, 0, 0] : [0.5 - v / 200, 270, 0]);
  };

  return (
    <div className="rounded-2xl border border-white/10 bg-[hsl(222_45%_7%)] overflow-hidden shadow-[0_40px_80px_-40px_rgb(0_0_0/.8)]">
      <div className="relative aspect-[4/3] sm:aspect-[16/10]">
        <canvas
          ref={canvasRef}
          className={`absolute inset-0 h-full w-full transition-opacity duration-700 ${state === "ready" ? "opacity-100" : "opacity-0"}`}
          aria-label="Interactive MRI viewer. Drag to rotate the 3D view or move the crosshair in the slice views."
          onPointerDown={() => setSpin(false)}
        />
        {state !== "ready" && (
          <div className="absolute inset-0 grid grid-cols-3 gap-px bg-white/5">
            {POSTERS.map((p) => (
              <figure key={p.label} className="relative bg-[hsl(222_45%_6%)] flex items-center justify-center overflow-hidden">
                <img src={p.src} alt={`${p.label} MRI slice of the MNI152 average brain`} className="max-h-full max-w-full object-contain opacity-80" loading="lazy" decoding="async" width={512} height={428} />
                <figcaption className="absolute left-3 top-3 pm-mono text-[10px] tracking-widest text-sky-200/80 uppercase">{p.label}</figcaption>
              </figure>
            ))}
            <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-t from-black/70 via-black/20 to-transparent">
              <Button size="lg" onClick={open} disabled={state === "loading"} className="gap-2 bg-white text-[hsl(222_42%_12%)] hover:bg-white/90 pm-shine" data-magnetic>
                {state === "loading" ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Play className="h-4 w-4" aria-hidden="true" />}
                {state === "loading" ? "Loading the scan…" : state === "error" ? "Try again" : "Open the 3D scan"}
              </Button>
            </div>
          </div>
        )}
        <span className="absolute right-3 bottom-3 pm-mono text-[10px] text-white/60 pointer-events-none">
          <span className="hidden sm:inline">MNI ICBM152 · T1-weighted · </span>population average, not patient data
        </span>
      </div>

      <div className="border-t border-white/10 p-4 grid gap-4 lg:grid-cols-[auto_auto_1fr] lg:items-center text-white">
        <div role="group" aria-label="View" className="flex flex-wrap gap-1.5">
          {VIEWS.map((v) => (
            <button key={v.id} type="button" disabled={state !== "ready"} aria-pressed={view === v.id} onClick={() => pickView(v.id)}
              className="pm-chip inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3 py-1.5 text-xs disabled:opacity-40 aria-pressed:bg-white aria-pressed:text-[hsl(222_42%_12%)]">
              <v.icon className="h-3.5 w-3.5" aria-hidden="true" /> {v.label}
            </button>
          ))}
        </div>
        <div role="group" aria-label="Colour map" className="flex flex-wrap gap-1.5">
          {MAPS.map((m) => (
            <button key={m.id} type="button" disabled={state !== "ready"} aria-pressed={cmap === m.id} onClick={() => pickMap(m.id)}
              className="pm-chip rounded-full border border-white/15 px-3 py-1.5 text-xs disabled:opacity-40 aria-pressed:bg-sky-300 aria-pressed:text-[hsl(222_42%_12%)]">
              {m.label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-3">
          <label htmlFor="mri-cut" className="text-xs text-white/70 whitespace-nowrap">Cut away</label>
          <input id="mri-cut" type="range" min={0} max={100} value={cut} disabled={state !== "ready" || view !== 4}
            onChange={(e) => setDepth(Number(e.target.value))} className="pm-range flex-1 disabled:opacity-40" />
          <button type="button" disabled={state !== "ready"} onClick={() => { setDepth(0); pickView(4); nvRef.current?.setRenderAzimuthElevation(120, 12); setSpin(true); }}
            className="pm-chip inline-flex items-center gap-1 rounded-full border border-white/15 px-3 py-1.5 text-xs disabled:opacity-40" aria-label="Reset the view">
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" /> Reset
          </button>
        </div>
      </div>
    </div>
  );
}
