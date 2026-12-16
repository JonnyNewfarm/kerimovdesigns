import * as THREE from "three";
import type { ActivePlane, PlaneLayout } from "../infinite-projects/types";

const MASK_INSET = 1;

export function updateBackdropMask({
  selected,
  planes,
  meshes,
  imageHeight,
  camera,
  gl,
  size,
  backdrop,
  point,
}: {
  selected: ActivePlane;
  planes: PlaneLayout[];
  meshes: Array<THREE.Mesh | null>;
  imageHeight: number;
  camera: THREE.Camera;
  gl: THREE.WebGLRenderer;
  size: { width: number; height: number };
  backdrop: HTMLDivElement;
  point: THREE.Vector3;
}) {
  const activeIndex = planes.findIndex(
    (plane) =>
      plane.index === selected.index && plane.copy === selected.copy,
  );

  const activeMesh = meshes[activeIndex];
  const activePlane = planes[activeIndex];

  if (!activeMesh || !activePlane) return;

  activeMesh.updateWorldMatrix(true, false);

  const uniforms = (activeMesh.material as THREE.ShaderMaterial).uniforms;

  const uPointer = uniforms.uPointer.value as THREE.Vector2;
  const uMotion = uniforms.uMotion.value as THREE.Vector2;
  const worldScale = uniforms.uWorldScale.value as number;
  const edgeBend = uniforms.uEdgeBend.value as number;
  const transitionBend = uniforms.uTransitionBend.value as number;
  const bendDirection = uniforms.uBendDirection.value as number;
  const bendDepth = uniforms.uBendDepth.value as number;
  const morph = uniforms.uMorph.value as number;
  const coverReturn = uniforms.uCoverReturn.value as number;
  const edgeMorphStrength = uniforms.uEdgeMorphStrength.value as number;
  const hover = uniforms.uHover.value as number;
  const time = uniforms.uTime.value as number;

  const openingDepthStrength = 0.75;
  const closingDepthStrength = 0.525;

  const edgeDepthStrength =
    edgeBend < 0 ? closingDepthStrength : openingDepthStrength;

  const transitionDepthStrength =
    transitionBend < 0 ? closingDepthStrength : openingDepthStrength;

  const canvasRect = gl.domElement.getBoundingClientRect();

  const outlinePoints: number[] = [];
  const samples = 24;

  const referenceFlat = new THREE.Vector3();
  const referenceBent = new THREE.Vector3();

  const addEdgePoint = (u: number, v: number) => {
    const sx = Math.sin(u * Math.PI);
    const sy = Math.sin(v * Math.PI);
    const side = u * 2 - 1;
    const edge = Math.pow(Math.abs(side), 1.4);

    const verticalProfile =
      0.85 + 0.15 * Math.cos((v - 0.5) * Math.PI);

    const wave = Math.sin(u * 7 - time * 1.8);

    point.set(
      (u - 0.5) * activePlane.width,
      (v - 0.5) * imageHeight,
      0,
    );

    // HOVER / POINTER

    point.z += sx * sy * (
      uPointer.x * 0.32 +
      uPointer.y * 0.16 +
      wave * hover * 0.13 +
      uMotion.x * 0.29 +
      uMotion.y * 0.24
    ) * worldScale;

    point.x +=
      sy * (uPointer.x * 0.085 + uMotion.x * 0.085) * worldScale;

    point.y -=
      sx * (uPointer.y * 0.065 - uMotion.y * 0.075) * worldScale;

    let openingOffsetX = 0;
    let openingOffsetY = 0;

    if (bendDepth >= 0.99) {
      const trailingSide = -bendDirection;

      point.z += edgeBend *
        (edge * 0.56 + side * edge * 0.17 * trailingSide) *
        verticalProfile *
        edgeDepthStrength;

      point.x += edgeBend * side * edge * 0.0;

      point.y +=
        edgeBend * side * (v - 0.5) * 0.07 * trailingSide;

      point.x +=
        Math.abs(transitionBend) *
        bendDirection *
        sy *
        0.035 *
        activePlane.width;

      point.y +=
        transitionBend *
        sx *
        (v - 0.5) *
        0.035 *
        activePlane.width;

      point.z +=
        transitionBend *
        sx *
        sy *
        0.16 *
        worldScale *
        transitionDepthStrength *
        bendDepth;
    } else {
      referenceFlat.set(
        (0.5 - u) * activePlane.width,
        (0.5 - v) * imageHeight,
        0,
      );

      referenceBent.copy(referenceFlat);

      const refSide = -side;
      const refV = 1 - v;
      const closeDirection = -bendDirection;
      const closeTrailingSide = -closeDirection;

      referenceBent.z += edgeBend *
        (
          edge * 0.56 +
          refSide * edge * 0.17 * closeTrailingSide
        ) *
        verticalProfile *
        edgeDepthStrength;

      referenceBent.x += edgeBend * refSide * edge * 0.0;

      referenceBent.y +=
        edgeBend * refSide * (refV - 0.5) * 0.07 *
        closeTrailingSide;

      referenceBent.x +=
        Math.abs(transitionBend) *
        closeDirection *
        sy *
        0.035 *
        activePlane.width;

      referenceBent.y +=
        transitionBend *
        sx *
        (refV - 0.5) *
        0.035 *
        activePlane.width;

      referenceBent.z +=
        transitionBend *
        sx *
        sy *
        0.16 *
        worldScale *
        transitionDepthStrength;

      activeMesh.localToWorld(referenceFlat);
      referenceFlat.project(camera);

      activeMesh.localToWorld(referenceBent);
      referenceBent.project(camera);

      openingOffsetX = referenceFlat.x - referenceBent.x;
      openingOffsetY = referenceFlat.y - referenceBent.y;
    }

    // IMAGE MORPH

    const morphPulse = Math.max(
      Math.sin(Math.PI * morph) * (1 - coverReturn),
      Math.sin(Math.PI * coverReturn),
    );

    point.z += sx * sy * morphPulse * worldScale *
      (0.38 + 0.22 * Math.sin(u * 7 + v * 3 + time * 0.4));

    point.x +=
      sx * sy * morphPulse * worldScale * 0.075 * Math.sin(v * 8);

    const verticalSide = v * 2 - 1;

    const sideMask = Math.pow(Math.abs(side), 2.6);
    const topBottomMask = Math.pow(Math.abs(verticalSide), 2.6);

    const sideFlow = (
      Math.sin(v * 6.2831853 + time * 0.5 + 0.6) +
      0.3 * Math.sin(v * 12.5663706 - time * 0.32)
    ) * sy;

    const topBottomFlow = (
      Math.sin(u * 6.2831853 - time * 0.4 + 1.2) +
      0.3 * Math.sin(u * 12.5663706 + time * 0.3)
    ) * sx;

    const edgeAmount = morphPulse * worldScale * edgeMorphStrength;

    point.x += side * sideMask * sideFlow * edgeAmount;

    point.y +=
      verticalSide * topBottomMask *
      topBottomFlow * edgeAmount * 0.68;

    point.z +=
      (sideMask * sy + topBottomMask * sx) * edgeAmount * 0.65;

    // PROJECT TO SCREEN SPACE

    activeMesh.localToWorld(point);
    point.project(camera);

    point.x += openingOffsetX;
    point.y += openingOffsetY;

    const pixelX =
      canvasRect.left + (point.x + 1) * size.width * 0.5;

    const pixelY =
      canvasRect.top + (1 - point.y) * size.height * 0.5;

    outlinePoints.push(pixelX, pixelY);
  };

  for (let i = 0; i <= samples; i++) {
    addEdgePoint(i / samples, 0);
  }

  for (let i = 1; i <= samples; i++) {
    addEdgePoint(1, i / samples);
  }

  for (let i = 1; i <= samples; i++) {
    addEdgePoint(1 - i / samples, 1);
  }

  for (let i = 1; i <= samples; i++) {
    addEdgePoint(0, 1 - i / samples);
  }

  // INSET BACKDROP MASK BY 1 PIXEL
  // Keep the original outline for hit testing.

  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;

  for (let i = 0; i < outlinePoints.length; i += 2) {
    minX = Math.min(minX, outlinePoints[i]);
    maxX = Math.max(maxX, outlinePoints[i]);

    minY = Math.min(minY, outlinePoints[i + 1]);
    maxY = Math.max(maxY, outlinePoints[i + 1]);
  }

  const centerX = (minX + maxX) * 0.5;
  const centerY = (minY + maxY) * 0.5;

  const width = Math.max(1, maxX - minX);
  const height = Math.max(1, maxY - minY);

  const scaleX = Math.max(0, 1 - (MASK_INSET * 2) / width);
  const scaleY = Math.max(0, 1 - (MASK_INSET * 2) / height);

  const outline: string[] = [];

  for (let i = 0; i < outlinePoints.length; i += 2) {
    const x =
      centerX + (outlinePoints[i] - centerX) * scaleX;

    const y =
      centerY + (outlinePoints[i + 1] - centerY) * scaleY;

    outline.push(`${x.toFixed(2)}px ${y.toFixed(2)}px`);
  }

  const screenWidth = window.innerWidth;
  const screenHeight = window.innerHeight;

  backdrop.style.clipPath = `polygon(
    evenodd,
    0px 0px,
    ${screenWidth}px 0px,
    ${screenWidth}px ${screenHeight}px,
    0px ${screenHeight}px,
    0px 0px,
    ${outline.join(", ")}
  )`;

  return outlinePoints;
}