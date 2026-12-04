// Renderiza o modelo GLB de Natal dentro do canvas 2D já usado pelo jogo.
let status = "loading";
let THREE = null;
let renderer = null;
let scene = null;
let camera = null;
let modelRoot = null;
let mixer = null;
let clips = [];
const modelCanvas = document.createElement("canvas");
modelCanvas.width = 320;
modelCanvas.height = 320;

async function loadSnowman() {
  try {
    const [threeModule, loaderModule] = await Promise.all([
      import("https://esm.sh/three@0.170.0"),
      import("https://esm.sh/three@0.170.0/examples/jsm/loaders/GLTFLoader.js")
    ]);
    THREE = threeModule;
    const { GLTFLoader } = loaderModule;

    renderer = new THREE.WebGLRenderer({
      canvas: modelCanvas,
      alpha: true,
      antialias: true,
      preserveDrawingBuffer: true
    });
    renderer.setPixelRatio(1);
    renderer.setSize(320, 320, false);
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;

    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(32, 1, 0.01, 1000);
    scene.add(new THREE.HemisphereLight(0xdff4ff, 0x526078, 2.0));
    const key = new THREE.DirectionalLight(0xffffff, 2.8);
    key.position.set(4, 7, 6);
    scene.add(key);
    const fill = new THREE.DirectionalLight(0x9bdcff, 1.1);
    fill.position.set(-5, 3, -4);
    scene.add(fill);

    const loader = new GLTFLoader();
    const gltf = await loader.loadAsync(new URL("../../models/snowman.glb", import.meta.url).href);
    modelRoot = gltf.scene;
    scene.add(modelRoot);

    modelRoot.updateMatrixWorld(true);
    let bounds = new THREE.Box3().setFromObject(modelRoot);
    const center = bounds.getCenter(new THREE.Vector3());
    modelRoot.position.x -= center.x;
    modelRoot.position.z -= center.z;
    modelRoot.position.y -= bounds.min.y;
    modelRoot.updateMatrixWorld(true);

    bounds = new THREE.Box3().setFromObject(modelRoot);
    const size = bounds.getSize(new THREE.Vector3());
    const height = Math.max(size.y, 0.01);
    const targetHeight = 2.0;
    modelRoot.scale.setScalar(targetHeight / height);
    modelRoot.updateMatrixWorld(true);

    bounds = new THREE.Box3().setFromObject(modelRoot);
    const sphere = bounds.getBoundingSphere(new THREE.Sphere());
    const radius = Math.max(sphere.radius, 0.1);
    const target = new THREE.Vector3(0, sphere.center.y, 0);
    camera.position.set(0, target.y + radius * 0.12, radius / Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5)) * 1.28);
    camera.near = Math.max(0.01, radius / 100);
    camera.far = radius * 30;
    camera.lookAt(target);
    camera.updateProjectionMatrix();

    clips = gltf.animations || [];
    if (clips.length) {
      mixer = new THREE.AnimationMixer(modelRoot);
      mixer.clipAction(clips[0]).play();
    }
    status = "ready";
  } catch (error) {
    console.warn("Neon Runner: não foi possível carregar snowman.glb; usando o visual reserva.", error);
    status = "failed";
  }
}

loadSnowman();

export function drawSnowmanModel(ctx, x, y, scale, time, player = {}, mode = "run") {
  if (status !== "ready" || !renderer || !scene || !camera || !modelRoot) return false;

  const jumping = Math.max(0, Number(player?.jump) || 0);
  const sliding = Math.max(0, Number(player?.slide) || 0);
  const bob = mode === "lobby" ? Math.sin(time * 0.002) * 0.035 : Math.abs(Math.sin(time * 0.012)) * 0.045;
  modelRoot.position.y = bob + (jumping > 0 ? 0.08 : 0);
  modelRoot.rotation.y = Math.sin(time * 0.0007) * 0.12;
  if (mixer) mixer.setTime((time % 100000) / 1000);
  renderer.render(scene, camera);

  const width = (sliding > 0 ? 100 : 116) * scale;
  const height = (sliding > 0 ? 100 : 146) * scale;
  ctx.save();
  ctx.drawImage(modelCanvas, x - width * 0.5, y - height, width, height);
  ctx.restore();
  return true;
}
