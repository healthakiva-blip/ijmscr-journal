import { useEffect, useRef, useState } from "react";
import { Loader2, Play, RotateCcw } from "lucide-react";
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
  { id: 4, label: "3D", title: "3D render" },
  { id: 3, label: "Planes", title: "Three planes" },
  { id: 0, label: "Axial", title: "Axial" },
  { id: 2, label: "Sagittal", title: "Sagittal" },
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
        backColor: [0.07, 0.067, 0.06, 1],
        show3Dcrosshair: false,
        crosshairColor: [0.91, 0.44, 0.37, 0.9],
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

  const ready = state === "ready";
  return (
    <div className="pm-instrument rounded-2xl overflow-hidden dark:ring-1 dark:ring-white/15">
      <div className="relative h-[260px] sm:h-[340px] lg:h-[420px]">
        <canvas
          ref={canvasRef}
          className={`absolute inset-0 h-full w-full transition-opacity duration-slow ${ready ? "opacity-100" : "opacity-0"}`}
          aria-label="Interactive MRI viewer. Drag to rotate the 3D view or move the crosshair in the slice views."
          onPointerDown={() => setSpin(false)}
        />
        {!ready && (
          <div className="absolute inset-0 grid grid-cols-3 gap-px bg-[#efe9de]/10">
            {POSTERS.map((p) => (
              <figure key={p.label} className="relative m-0 bg-black overflow-hidden">
                {/* Black cell matches the scan's own background; the top strip keeps the label off the anatomy */}
                <img src={p.src} alt={`${p.label} MRI slice of the MNI152 average brain`} className="absolute inset-0 h-full w-full object-contain object-center px-2 pb-2 pt-9 sm:px-4 sm:pb-4 sm:pt-10 brightness-90" loading="lazy" decoding="async" width={512} height={428} />
                <figcaption className="absolute left-3 top-3 pm-mono text-xs text-[#efe9de]/75">{p.label}</figcaption>
              </figure>
            ))}
          </div>
        )}
      </div>

      {/* Under the panels, so nothing covers the anatomy */}
      <div className="border-t border-[#efe9de]/10 px-4 py-3 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 text-[#efe9de] min-h-[3.5rem]">
        {ready ? (
          <p className="text-meta text-[#efe9de]/75">Drag to rotate the 3D view, or move the crosshair in the slice views.</p>
        ) : (
          <Button size="sm" onClick={open} disabled={state === "loading"} className="gap-2 bg-[#efe9de] text-[#1f1b16] hover:bg-white border-transparent focus-visible:ring-[#efe9de] focus-visible:ring-offset-[#12110f]">
            {state === "loading" ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Play className="h-4 w-4" aria-hidden="true" />}
            {state === "loading" ? "Loading the scan…" : state === "error" ? "Try again" : "Open the 3D scan"}
          </Button>
        )}
        <span role="status" aria-live="polite" className="sr-only">
          {state === "loading" ? "Loading the 3D scan" : state === "error" ? "The 3D scan could not be loaded" : ready ? "3D scan ready" : ""}
        </span>
        <span className="pm-mono text-xs text-[#efe9de]/70">
          <span className="hidden sm:inline">MNI ICBM152 · T1-weighted · </span>population average, not patient data
        </span>
      </div>

      <div className="border-t border-[#efe9de]/10 px-4 py-3 flex flex-wrap items-center gap-x-6 gap-y-3 lg:flex-nowrap text-[#efe9de]">
        <div role="group" aria-label="View" className="inline-flex rounded-md border border-[#efe9de]/15 overflow-hidden shrink-0">
          {VIEWS.map((v, i) => (
            <button key={v.id} type="button" title={v.title} aria-label={v.title} disabled={!ready} aria-pressed={view === v.id} onClick={() => pickView(v.id)}
              className={`pm-chip min-h-9 px-3 text-xs disabled:opacity-40 aria-pressed:bg-[#efe9de] aria-pressed:text-[#1f1b16] ${i > 0 ? "border-l border-[#efe9de]/15" : ""}`}>
              {v.label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <label htmlFor="mri-cmap" className="text-xs text-[#efe9de]/75 whitespace-nowrap">Colour map</label>
          <select id="mri-cmap" value={cmap} disabled={!ready} onChange={(e) => pickMap(e.target.value)}
            className="pm-chip min-h-9 rounded-md border border-[#efe9de]/15 bg-[#12110f] text-[#efe9de] px-2 text-xs disabled:opacity-40">
            {MAPS.map((m) => <option key={m.id} value={m.id}>{m.label}</option>)}
          </select>
        </div>
        <div className="flex items-center gap-3 flex-1 min-w-[14rem] w-full lg:w-auto">
          <label htmlFor="mri-cut" className="text-xs text-[#efe9de]/75 whitespace-nowrap">Cut away</label>
          <input id="mri-cut" type="range" min={0} max={100} value={cut} disabled={!ready || view !== 4}
            onChange={(e) => setDepth(Number(e.target.value))} className="pm-range flex-1 min-w-0 disabled:opacity-40" />
          <button type="button" disabled={!ready} onClick={() => { setDepth(0); pickView(4); nvRef.current?.setRenderAzimuthElevation(120, 12); setSpin(true); }}
            className="pm-chip inline-flex items-center gap-1 rounded-md border border-[#efe9de]/15 min-h-9 px-3 text-xs disabled:opacity-40" aria-label="Reset the view">
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" /> Reset
          </button>
        </div>
      </div>
    </div>
  );
}
