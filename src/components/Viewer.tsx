import { forwardRef, useImperativeHandle, useRef, useState } from "react";
import { TransformComponent, TransformWrapper, type ReactZoomPanPinchRef } from "react-zoom-pan-pinch";

export type ViewerHandle = {
  fit: () => void;
  actualSize: () => void;
  reset: () => void;
  zoomIn: () => void;
  zoomOut: () => void;
};

type ViewerProps = { svg: string };

export const Viewer = forwardRef<ViewerHandle, ViewerProps>(function Viewer({ svg }, ref) {
  const controls = useRef<ReactZoomPanPinchRef | null>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const [spacePressed, setSpacePressed] = useState(false);

  const fit = () => {
    const canvas = viewport.current?.querySelector<HTMLElement>(".svg-canvas");
    if (!canvas || !viewport.current) return;
    const scale = Math.min(
      (viewport.current.clientWidth - 64) / canvas.offsetWidth,
      (viewport.current.clientHeight - 64) / canvas.offsetHeight,
      1,
    );
    controls.current?.centerView(Math.max(0.05, scale), 280, "easeOut");
  };

  useImperativeHandle(ref, () => ({
    fit,
    actualSize: () => controls.current?.centerView(1, 220, "easeOut"),
    reset: () => controls.current?.resetTransform(220, "easeOut"),
    zoomIn: () => controls.current?.zoomIn(0.15, 220, "easeOut"),
    zoomOut: () => controls.current?.zoomOut(0.15, 220, "easeOut"),
  }));

  return (
    <div
      ref={viewport}
      className={`viewer ${spacePressed ? "is-panning" : ""}`}
      tabIndex={0}
      onKeyDown={(event) => {
        if (event.code === "Space") {
          event.preventDefault();
          setSpacePressed(true);
        }
      }}
      onKeyUp={(event) => event.code === "Space" && setSpacePressed(false)}
      onBlur={() => setSpacePressed(false)}
    >
      <TransformWrapper
        ref={controls}
        initialScale={0.9}
        minScale={0.05}
        maxScale={12}
        centerOnInit
        smooth
        wheel={{ step: 0.012 }}
        doubleClick={{ disabled: true }}
        limitToBounds={false}
      >
        <TransformComponent wrapperClass="transform-wrapper" contentClass="transform-content">
          <div className="svg-canvas" dangerouslySetInnerHTML={{ __html: svg }} />
        </TransformComponent>
      </TransformWrapper>
    </div>
  );
});
