import * as THREE from 'three';

// ==========================================
// 1. Setup de la Escena de Fondo (Portafolio)
// ==========================================
const bgCanvas = document.getElementById('bg-canvas');
const bgScene = new THREE.Scene();
bgScene.fog = new THREE.FogExp2(0x050505, 0.02);

const bgCamera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
bgCamera.position.z = 25;

const bgRenderer = new THREE.WebGLRenderer({ canvas: bgCanvas, antialias: true, alpha: true });
bgRenderer.setSize(window.innerWidth, window.innerHeight);
bgRenderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

const ambientLight = new THREE.AmbientLight(0xffffff, 0.2);
bgScene.add(ambientLight);
const pointLight1 = new THREE.PointLight(0x00f0ff, 150, 100);
pointLight1.position.set(10, 10, 10);
bgScene.add(pointLight1);
const pointLight2 = new THREE.PointLight(0xff003c, 150, 100);
pointLight2.position.set(-10, -10, 10);
bgScene.add(pointLight2);

const objects = [];
const geometry = new THREE.IcosahedronGeometry(1.5, 0);
const material = new THREE.MeshPhysicalMaterial({
    color: 0x111111, metalness: 0.8, roughness: 0.2, clearcoat: 1.0, clearcoatRoughness: 0.1,
});
const wireframeMaterial = new THREE.MeshBasicMaterial({ color: 0x00f0ff, wireframe: true, transparent: true, opacity: 0.1 });

for (let i = 0; i < 40; i++) {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set((Math.random() - 0.5) * 60, (Math.random() - 0.5) * 60, (Math.random() - 0.5) * 40 - 10);
    mesh.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, 0);
    const scale = Math.random() * 0.8 + 0.2;
    mesh.scale.set(scale, scale, scale);

    const wireframe = new THREE.Mesh(geometry, wireframeMaterial);
    wireframe.scale.set(scale * 1.05, scale * 1.05, scale * 1.05);
    wireframe.position.copy(mesh.position);
    wireframe.rotation.copy(mesh.rotation);
    
    bgScene.add(mesh);
    bgScene.add(wireframe);
    objects.push({ solid: mesh, wire: wireframe, ry: Math.random() * 0.01 + 0.005, rx: Math.random() * 0.01 });
}

// ==========================================
// 2. Setup de la Escena Hero (Engranes y Foco)
// ==========================================
const heroContainer = document.querySelector('.hero-visual');
const heroCanvas = document.getElementById('hero-canvas');

const heroScene = new THREE.Scene();

// Cámara
const heroCamera = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
heroCamera.position.set(0, 0, 12);

const heroRenderer = new THREE.WebGLRenderer({ canvas: heroCanvas, antialias: true, alpha: true });
heroRenderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

// Luces del Hero
heroScene.add(new THREE.AmbientLight(0xffffff, 0.5));
const bulbLightContext = new THREE.PointLight(0xffd27f, 0, 50); // Apagada por defecto
bulbLightContext.position.set(4, 2, 0);
heroScene.add(bulbLightContext);

// Materiales mecánicos
const gearMat = new THREE.MeshStandardMaterial({ color: 0x555555, metalness: 0.9, roughness: 0.4 });
const bulbMat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, transmission: 0.9, opacity: 1, transparent: true, roughness: 0.1 });
const bulbGlowMat = new THREE.MeshBasicMaterial({ color: 0xffd27f });

// Crear Engrane 1 (Grande)
const gearGeo1 = new THREE.CylinderGeometry(2.5, 2.5, 0.5, 12, 1);
const gear1 = new THREE.Mesh(gearGeo1, gearMat);
gear1.rotation.x = Math.PI / 2;
gear1.position.set(-2, -1, 0);
heroScene.add(gear1);

// Crear Engrane 2 (Pequeño)
const gearGeo2 = new THREE.CylinderGeometry(1.5, 1.5, 0.5, 8, 1);
const gear2 = new THREE.Mesh(gearGeo2, gearMat);
gear2.rotation.x = Math.PI / 2;
gear2.position.set(0.8, 1.5, 0);
// Ajuste para que los dientes encajen visualmente
gear2.rotation.y = 0.2; 
heroScene.add(gear2);

// Crear Palanca (Interactiva) interactuando con Gear 1
const leverGroup = new THREE.Group();
leverGroup.position.set(-2, -1, 0.3);
const leverStick = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 3), gearMat);
leverStick.position.y = 1.5;
const leverHandle = new THREE.Mesh(new THREE.SphereGeometry(0.4), new THREE.MeshStandardMaterial({ color: 0xff003c }));
leverHandle.position.y = 3;
leverGroup.add(leverStick);
leverGroup.add(leverHandle);
leverGroup.userData.isLever = true; // Para interactuar
heroScene.add(leverGroup);

// Crear Foco
const bulbGroup = new THREE.Group();
bulbGroup.position.set(4, 2, 0);
const bulbGlass = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 32), bulbMat);
const bulbFilament = new THREE.Mesh(new THREE.SphereGeometry(0.3), new THREE.MeshStandardMaterial({ color: 0x222222 }));
const bulbBase = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.4, 0.8), gearMat);
bulbBase.position.y = -1;
bulbGroup.add(bulbGlass);
bulbGroup.add(bulbFilament);
bulbGroup.add(bulbBase);
heroScene.add(bulbGroup);

// Raycaster Hero
const heroRaycaster = new THREE.Raycaster();
const heroMouse = new THREE.Vector2();
let targetBulbIntensity = 0;

heroCanvas.addEventListener('mousemove', (event) => {
    const rect = heroCanvas.getBoundingClientRect();
    heroMouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    heroMouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    
    heroRaycaster.setFromCamera(heroMouse, heroCamera);
    const intersects = heroRaycaster.intersectObject(leverGroup, true);
    
    if (intersects.length > 0) {
        // Enciende el foco y jala la palanca
        targetBulbIntensity = 100;
        leverGroup.position.z = 0.8;
        bulbFilament.material = bulbGlowMat;
    } else {
        // Apaga el foco gradualmente
        targetBulbIntensity = 0;
        leverGroup.position.z = 0.3;
        bulbFilament.material = new THREE.MeshStandardMaterial({ color: 0x222222 });
    }
});


// ==========================================
// 3. Setup de la Escena del Minijuego (Aislada)
// ==========================================
const gameContainer = document.getElementById('game-container');
const gameCanvas = document.getElementById('game-canvas');
const gameScene = new THREE.Scene();
gameScene.background = new THREE.Color(0x0a1015); // Fondo azul verdoso oscuro

const gameCamera = new THREE.PerspectiveCamera(75, 1, 0.1, 1000);
gameCamera.position.z = 25; // Más lejos para dar espacio

const gameRenderer = new THREE.WebGLRenderer({ canvas: gameCanvas, antialias: true });
gameRenderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

const gameLight1 = new THREE.PointLight(0x00ffcc, 300, 100);
gameLight1.position.set(10, 10, 10);
gameScene.add(gameLight1);

const gameLight2 = new THREE.PointLight(0xcc00ff, 200, 100);
gameLight2.position.set(-10, -10, 10);
gameScene.add(gameLight2);

gameScene.add(new THREE.AmbientLight(0xffffff, 0.3));

// Lógica de las Hydras
const activeHydras = [];
let gameActive = false;
let score = 0;
const scoreElement = document.getElementById('score');
const gameIntroUi = document.getElementById('game-intro');
const gameActiveUi = document.getElementById('game-active-ui');

// Modificamos el material para algo alienígena o viscoso
const hydraMaterial = new THREE.MeshStandardMaterial({
    color: 0x00ffaa,
    emissive: 0x004422,
    emissiveIntensity: 0.5,
    roughness: 0.2,
    metalness: 0.6
});

// Función creadora de un modelo Hydra
function createHydraMesh(scale) {
    const group = new THREE.Group();
    const bodyGeo = new THREE.IcosahedronGeometry(scale, 1);
    const body = new THREE.Mesh(bodyGeo, hydraMaterial);
    group.add(body);
    
    // Crear "cabezas/tentáculos"
    for(let i = 0; i < 3; i++) {
        const headGeo = new THREE.SphereGeometry(scale * 0.4);
        const head = new THREE.Mesh(headGeo, hydraMaterial);
        head.position.set(
            (Math.random() - 0.5) * scale * 2.5,
            (Math.random() - 0.5) * scale * 2.5,
            (Math.random() - 0.5) * scale * 2.5
        );
        group.add(head);
    }
    return group;
}

function spawnHydra(x, y, z, scale, speed) {
    const mesh = createHydraMesh(scale);
    mesh.position.set(x, y, z);
    
    // Asignamos datos locales a los hijos para que el Raycaster los identifique a todos
    mesh.children.forEach(child => {
        child.userData = { isHydra: true, parentRef: mesh };
    });
    
    gameScene.add(mesh);
    
    activeHydras.push({
        mesh: mesh,
        scale: scale,
        speed: speed,
        vx: (Math.random() - 0.5) * speed,
        vy: (Math.random() - 0.5) * speed,
        vz: (Math.random() - 0.5) * speed * 0.5, // Menos profundidad para mantener la vista frontal
        spinX: Math.random() * 0.05,
        spinY: Math.random() * 0.05
    });
}

function startGame() {
    gameIntroUi.style.display = 'none';
    gameActiveUi.style.display = 'block';
    
    const width = gameContainer.clientWidth;
    const height = gameContainer.clientHeight;
    gameRenderer.setSize(width, height);
    gameCamera.aspect = width / height;
    gameCamera.updateProjectionMatrix();

    // Reset
    activeHydras.forEach(h => gameScene.remove(h.mesh));
    activeHydras.length = 0;
    score = 0;
    scoreElement.innerText = score;

    // Invocamos a las madres (grandes y poco rápidas)
    spawnHydra(-5, 0, 0, 3, 0.05);
    spawnHydra(5, 0, 0, 3, 0.05);

    gameActive = true;
}

function exitGame() {
    gameActive = false;
    gameActiveUi.style.display = 'none';
    gameIntroUi.style.display = 'block';
}

document.getElementById('startGameBtn').addEventListener('click', startGame);
document.getElementById('restartGameBtn').addEventListener('click', startGame);
document.getElementById('exitGameBtn').addEventListener('click', exitGame);

// Interacción de Minijuego (Dividir Hydras)
const gameRaycaster = new THREE.Raycaster();
const gameMouse = new THREE.Vector2();
let cursorWorldPos = new THREE.Vector3();

gameCanvas.addEventListener('mousemove', (event) => {
    if (!gameActive) return;
    const rect = gameCanvas.getBoundingClientRect();
    gameMouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    gameMouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    
    // Proyectar coordenadas para la evasión (Z=0 es un aproximado)
    cursorWorldPos.set(gameMouse.x, gameMouse.y, 0.5);
    cursorWorldPos.unproject(gameCamera);
    cursorWorldPos.sub(gameCamera.position).normalize();
    const distance = -gameCamera.position.z / cursorWorldPos.z;
    cursorWorldPos.copy(gameCamera.position).add(cursorWorldPos.multiplyScalar(distance));
});

gameCanvas.addEventListener('mousedown', (event) => {
    if (!gameActive) return;

    gameRaycaster.setFromCamera(gameMouse, gameCamera);
    
    // Obtenemos todos los meshes hijos de las Hydras actuales
    const allMeshes = [];
    activeHydras.forEach(h => allMeshes.push(...h.mesh.children));
    
    const intersects = gameRaycaster.intersectObjects(allMeshes);

    if (intersects.length > 0) {
        const hitParent = intersects[0].object.userData.parentRef;
        
        // Efecto Destello y Puntos
        score += 10;
        scoreElement.innerText = score;
        gameLight1.intensity = 800;
        setTimeout(() => { gameLight1.intensity = 300; }, 50);

        // Encontrar índice y remover
        const index = activeHydras.findIndex(h => h.mesh === hitParent);
        if (index > -1) {
            const deceasedData = activeHydras[index];
            gameScene.remove(hitParent);
            activeHydras.splice(index, 1);
            
            // Comprobar condición de victoria
            if (score >= 350) {
                activeHydras.forEach(h => gameScene.remove(h.mesh));
                activeHydras.length = 0;
                scoreElement.innerText = score + " - ¡GANASTE! Sobreviviste a la Hydra.";
                return; // Cortar aquí y no spawnear más
            }

            // Si aún no ganamos, DIVIDIR en 2 si no son demasiado minúsculas!
            // Para asegurar la dificultad, el tamaño de las hijas es * 0.7, y velocidad * 1.3
            const nextScale = deceasedData.scale * 0.7;
            const nextSpeed = deceasedData.speed * 1.3;
            
            // Creamos las dos hijas apartadas en una explosión horizontal
            if (nextScale > 0.3) {
                spawnHydra(deceasedData.mesh.position.x - 2, deceasedData.mesh.position.y + 1, deceasedData.mesh.position.z, nextScale, nextSpeed);
                spawnHydra(deceasedData.mesh.position.x + 2, deceasedData.mesh.position.y - 1, deceasedData.mesh.position.z, nextScale, nextSpeed);
            } else {
                // Son polvo. Si nos quedamos sin Hydras porque eran muy peques, spawneamos otra aleatoria base para continuar
                if(activeHydras.length === 0) spawnHydra(0, 0, 0, 3, 0.05);
            }
        }
    }
});


// ==========================================
// 4. Bucle Principal de Animación Múltiple
// ==========================================
let mouseX = 0, mouseY = 0, targetX = 0, targetY = 0;
document.addEventListener('mousemove', (event) => {
    mouseX = (event.clientX - window.innerWidth / 2);
    mouseY = (event.clientY - window.innerHeight / 2);
});

const clock = new THREE.Clock();
const boundaries = { x: 18, y: 12, z: 8 };

function animate() {
    requestAnimationFrame(animate);
    const time = clock.getElapsedTime();

    // --- ANIMAR BG ---
    targetX = mouseX * 0.001;
    targetY = mouseY * 0.001;
    bgScene.rotation.y += 0.05 * (targetX - bgScene.rotation.y);
    bgScene.rotation.x += 0.05 * (targetY - bgScene.rotation.x);
    objects.forEach(obj => {
        obj.solid.rotation.y += obj.ry;
        obj.solid.rotation.x += obj.rx;
        obj.solid.position.y += Math.sin(time + obj.solid.position.x) * 0.02;
        obj.wire.rotation.copy(obj.solid.rotation);
        obj.wire.position.copy(obj.solid.position);
    });
    bgRenderer.render(bgScene, bgCamera);

    // --- ANIMAR HERO ENGRANES ---
    if (heroContainer.clientWidth > 0) {
        // Rotación constante
        gear1.rotation.y += 0.01;
        gear2.rotation.y -= 0.016; // Relación de giro ajustada a ojo cóncavo

        // Transición de intensidad del foco
        bulbLightContext.intensity += (targetBulbIntensity - bulbLightContext.intensity) * 0.1;
        
        // Ajuste de rescalado de heroCanvas si fue necesario
        if (heroCanvas.width !== heroContainer.clientWidth || heroCanvas.height !== heroContainer.clientHeight) {
            heroRenderer.setSize(heroContainer.clientWidth, heroContainer.clientHeight);
            heroCamera.aspect = heroContainer.clientWidth / heroContainer.clientHeight;
            heroCamera.updateProjectionMatrix();
        }
        heroRenderer.render(heroScene, heroCamera);
    }

    // --- ANIMAR JUEGO (Hydras) ---
    if (gameActive) {
        activeHydras.forEach(h => {
             // 1. Movimiento Constante
             h.mesh.position.x += h.vx;
             h.mesh.position.y += h.vy;
             h.mesh.position.z += h.vz;

             // 2. Rotación Independiente (Cabezas Locas)
             h.mesh.rotation.y += h.spinX;
             h.mesh.rotation.x += h.spinY;

             // 3. Evasión Cursoria
             const distToMouse = h.mesh.position.distanceTo(cursorWorldPos);
             if (distToMouse < 8) { // Si el ratón está cerca
                 const evasiveDir = new THREE.Vector3().subVectors(h.mesh.position, cursorWorldPos).normalize();
                 h.vx += evasiveDir.x * 0.01;
                 h.vy += evasiveDir.y * 0.01;
                 
                 // Límite de velocidad
                 h.vx = Math.min(Math.max(h.vx, -h.speed * 2), h.speed * 2);
                 h.vy = Math.min(Math.max(h.vy, -h.speed * 2), h.speed * 2);
             }

             // 4. Rebote Invisible en Bordes (Bounding)
             if (h.mesh.position.x > boundaries.x) { h.mesh.position.x = boundaries.x; h.vx *= -1; }
             if (h.mesh.position.x < -boundaries.x) { h.mesh.position.x = -boundaries.x; h.vx *= -1; }
             if (h.mesh.position.y > boundaries.y) { h.mesh.position.y = boundaries.y; h.vy *= -1; }
             if (h.mesh.position.y < -boundaries.y) { h.mesh.position.y = -boundaries.y; h.vy *= -1; }
             if (h.mesh.position.z > boundaries.z) { h.mesh.position.z = boundaries.z; h.vz *= -1; }
             if (h.mesh.position.z < -boundaries.z) { h.mesh.position.z = -boundaries.z; h.vz *= -1; }
        });

        if (gameCanvas.width !== gameContainer.clientWidth || gameCanvas.height !== gameContainer.clientHeight) {
            const width = gameContainer.clientWidth;
            const height = gameContainer.clientHeight;
            if(width > 0 && height > 0) {
                gameRenderer.setSize(width, height);
                gameCamera.aspect = width / height;
                gameCamera.updateProjectionMatrix();
            }
        }

        gameRenderer.render(gameScene, gameCamera);
    }
}

window.addEventListener('resize', () => {
    bgCamera.aspect = window.innerWidth / window.innerHeight;
    bgCamera.updateProjectionMatrix();
    bgRenderer.setSize(window.innerWidth, window.innerHeight);

    if (heroContainer.clientWidth > 0) {
        heroCamera.aspect = heroContainer.clientWidth / heroContainer.clientHeight;
        heroCamera.updateProjectionMatrix();
        heroRenderer.setSize(heroContainer.clientWidth, heroContainer.clientHeight);
    }

    if (gameActive && gameContainer.clientWidth > 0) {
        gameCamera.aspect = gameContainer.clientWidth / gameContainer.clientHeight;
        gameCamera.updateProjectionMatrix();
        gameRenderer.setSize(gameContainer.clientWidth, gameContainer.clientHeight);
    }
});

animate();
