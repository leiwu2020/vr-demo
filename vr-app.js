import * as THREE from 'three';
import { VRButton } from 'three/addons/webxr/VRButton.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

class VRExperiment {
    constructor() {
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.controls = null;
        this.animationId = null;
        this.objects = [];
        this.isVRMode = false;
        this.draggedObject = null;
        this.raycaster = new THREE.Raycaster();
        this.mouse = new THREE.Vector2();
        this.intersectionPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
        this.intersectionPoint = new THREE.Vector3();
        
        this.init();
    }
    
    init() {
        // Create scene
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x1a1a2e);
        this.scene.fog = new THREE.Fog(0x1a1a2e, 10, 50);
        
        // Create camera
        this.camera = new THREE.PerspectiveCamera(
            75,
            window.innerWidth / window.innerHeight,
            0.1,
            1000
        );
        this.camera.position.set(0, 1.6, 5);
        
        // Create renderer
        this.renderer = new THREE.WebGLRenderer({ antialias: true });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(window.devicePixelRatio);
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        this.renderer.xr.enabled = true;
        
        const container = document.getElementById('vr-container');
        container.appendChild(this.renderer.domElement);
        
        // Add VR button
        const vrButton = VRButton.createButton(this.renderer);
        vrButton.id = 'enterVR';
        vrButton.className = 'vr-button';
        vrButton.textContent = 'Enter VR';
        document.getElementById('container').appendChild(vrButton);
        
        // Handle VR session start/end
        this.renderer.xr.addEventListener('sessionstart', () => {
            this.isVRMode = true;
            document.body.classList.add('vr-active');
            this.onEnterVR();
        });
        
        this.renderer.xr.addEventListener('sessionend', () => {
            this.isVRMode = false;
            document.body.classList.remove('vr-active');
            this.onExitVR();
        });
        
        // Add orbit controls for desktop navigation
        this.controls = new OrbitControls(this.camera, this.renderer.domElement);
        this.controls.enableDamping = true;
        this.controls.dampingFactor = 0.05;
        this.controls.minDistance = 2;
        this.controls.maxDistance = 20;
        
        // Add lighting
        this.setupLighting();
        
        // Add scene elements
        this.createScene();
        
        // Handle window resize
        window.addEventListener('resize', () => this.onWindowResize());
        
        // Start animation loop
        this.animate();
    }
    
    setupLighting() {
        // Ambient light
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
        this.scene.add(ambientLight);
        
        // Directional light (sun)
        const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
        directionalLight.position.set(5, 10, 5);
        directionalLight.castShadow = true;
        directionalLight.shadow.mapSize.width = 2048;
        directionalLight.shadow.mapSize.height = 2048;
        directionalLight.shadow.camera.near = 0.5;
        directionalLight.shadow.camera.far = 50;
        directionalLight.shadow.camera.left = -10;
        directionalLight.shadow.camera.right = 10;
        directionalLight.shadow.camera.top = 10;
        directionalLight.shadow.camera.bottom = -10;
        this.scene.add(directionalLight);
        
        // Point lights for atmosphere
        const colors = [0xff6b6b, 0x4ecdc4, 0x45b7d1, 0xf9ca24];
        colors.forEach((color, index) => {
            const pointLight = new THREE.PointLight(color, 0.5, 20);
            const angle = (index / colors.length) * Math.PI * 2;
            pointLight.position.set(
                Math.cos(angle) * 5,
                3,
                Math.sin(angle) * 5
            );
            this.scene.add(pointLight);
        });
    }
    
    createCherry(size, color) {
        // Create cherry group
        const cherryGroup = new THREE.Group();
        
        // Cherry body (slightly flattened sphere)
        const bodyGeometry = new THREE.SphereGeometry(size, 32, 32);
        // Scale to make it slightly flattened
        bodyGeometry.scale(1, 0.9, 1);
        const bodyMaterial = new THREE.MeshStandardMaterial({
            color: color,
            roughness: 0.4,
            metalness: 0.1,
            emissive: color,
            emissiveIntensity: 0.1
        });
        const cherryBody = new THREE.Mesh(bodyGeometry, bodyMaterial);
        cherryBody.castShadow = true;
        cherryBody.receiveShadow = true;
        cherryGroup.add(cherryBody);
        
        // Cherry stem
        const stemGeometry = new THREE.CylinderGeometry(size * 0.08, size * 0.08, size * 0.6, 8);
        const stemMaterial = new THREE.MeshStandardMaterial({
            color: 0x2d5016,
            roughness: 0.8,
            metalness: 0.1
        });
        const stem = new THREE.Mesh(stemGeometry, stemMaterial);
        stem.position.y = size * 0.95;
        stem.castShadow = true;
        cherryGroup.add(stem);
        
        // Add a small leaf
        const leafGeometry = new THREE.SphereGeometry(size * 0.15, 8, 8);
        leafGeometry.scale(1.5, 0.3, 1);
        const leafMaterial = new THREE.MeshStandardMaterial({
            color: 0x4a7c3f,
            roughness: 0.6,
            metalness: 0.1
        });
        const leaf = new THREE.Mesh(leafGeometry, leafMaterial);
        leaf.position.set(size * 0.2, size * 1.15, 0);
        leaf.rotation.z = Math.PI / 6;
        cherryGroup.add(leaf);
        
        // Store physics properties
        cherryGroup.userData.velocity = new THREE.Vector3(0, 0, 0);
        cherryGroup.userData.isDragged = false;
        cherryGroup.userData.dragOffset = new THREE.Vector3();
        cherryGroup.userData.size = size;
        
        return cherryGroup;
    }
    
    createScene() {
        // Create ground plane
        const groundGeometry = new THREE.PlaneGeometry(50, 50);
        const groundMaterial = new THREE.MeshStandardMaterial({
            color: 0x2d5016,
            roughness: 0.9,
            metalness: 0.1
        });
        const ground = new THREE.Mesh(groundGeometry, groundMaterial);
        ground.rotation.x = -Math.PI / 2;
        ground.position.y = 0;
        ground.receiveShadow = true;
        this.scene.add(ground);
        
        // Cherry colors (various shades of red)
        const cherryColors = [
            0xff0000,  // Bright red
            0xdc143c,  // Crimson
            0xff1493,  // Deep pink
            0xff6347,  // Tomato
            0xff4500,  // Orange red
            0xcd5c5c,  // Indian red
            0xb22222,  // Fire brick
            0xff1744,  // Red accent
            0xe91e63,  // Pink
            0xc2185b   // Pink dark
        ];
        
        // Create cherries with different sizes and colors
        const cherryCount = 12;
        for (let i = 0; i < cherryCount; i++) {
            // Random size between 0.3 and 0.8
            const size = 0.3 + Math.random() * 0.5;
            // Random color from cherry colors
            const color = cherryColors[Math.floor(Math.random() * cherryColors.length)];
            
            const cherry = this.createCherry(size, color);
            
            // Position cherries in a scattered pattern
            const angle = (i / cherryCount) * Math.PI * 2;
            const radius = 3 + Math.random() * 3;
            cherry.position.set(
                Math.cos(angle) * radius + (Math.random() - 0.5) * 2,
                size + 0.5 + Math.random() * 1.5,
                Math.sin(angle) * radius + (Math.random() - 0.5) * 2
            );
            
            // Random rotation
            cherry.rotation.y = Math.random() * Math.PI * 2;
            
            // Store initial position for physics
            cherry.userData.initialY = cherry.position.y;
            cherry.userData.gravity = 0.01;
            cherry.userData.bounce = 0.6;
            cherry.userData.friction = 0.95;
            
            this.objects.push(cherry);
            this.scene.add(cherry);
        }
        
        // Add particle system (cherry blossom petals)
        this.createParticles();
        
        // Setup interaction handlers
        this.setupInteraction();
    }
    
    createParticles() {
        // Cherry blossom petals
        const particleCount = 500;
        const geometry = new THREE.BufferGeometry();
        const positions = new Float32Array(particleCount * 3);
        const colors = new Float32Array(particleCount * 3);
        
        const petalColors = [
            new THREE.Color(0xffb3d9), // Light pink
            new THREE.Color(0xffc0cb), // Pink
            new THREE.Color(0xffe4e1), // Misty rose
            new THREE.Color(0xffffff)  // White
        ];
        
        for (let i = 0; i < particleCount; i++) {
            positions[i * 3] = (Math.random() - 0.5) * 50;
            positions[i * 3 + 1] = Math.random() * 20;
            positions[i * 3 + 2] = (Math.random() - 0.5) * 50;
            
            const color = petalColors[Math.floor(Math.random() * petalColors.length)];
            colors[i * 3] = color.r;
            colors[i * 3 + 1] = color.g;
            colors[i * 3 + 2] = color.b;
        }
        
        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        
        const material = new THREE.PointsMaterial({
            size: 0.15,
            transparent: true,
            opacity: 0.7,
            vertexColors: true
        });
        
        const particles = new THREE.Points(geometry, material);
        this.scene.add(particles);
        this.particles = particles;
    }
    
    setupInteraction() {
        // Mouse/touch events for dragging
        this.renderer.domElement.addEventListener('mousedown', (event) => this.onPointerDown(event));
        this.renderer.domElement.addEventListener('mousemove', (event) => this.onPointerMove(event));
        this.renderer.domElement.addEventListener('mouseup', (event) => this.onPointerUp(event));
        this.renderer.domElement.addEventListener('touchstart', (event) => this.onPointerDown(event));
        this.renderer.domElement.addEventListener('touchmove', (event) => this.onPointerMove(event));
        this.renderer.domElement.addEventListener('touchend', (event) => this.onPointerUp(event));
        
        // Click for pushing
        this.renderer.domElement.addEventListener('click', (event) => {
            if (!this.draggedObject && !this.isVRMode) {
                this.onPointerClick(event);
            }
        });
    }
    
    onPointerDown(event) {
        if (this.isVRMode) return;
        
        event.preventDefault();
        const clientX = event.touches ? event.touches[0].clientX : event.clientX;
        const clientY = event.touches ? event.touches[0].clientY : event.clientY;
        
        this.mouse.x = (clientX / window.innerWidth) * 2 - 1;
        this.mouse.y = -(clientY / window.innerHeight) * 2 + 1;
        
        this.raycaster.setFromCamera(this.mouse, this.camera);
        const intersects = this.raycaster.intersectObjects(this.objects);
        
        if (intersects.length > 0) {
            this.draggedObject = intersects[0].object.parent; // Get the cherry group
            this.draggedObject.userData.isDragged = true;
            
            // Calculate drag offset
            const worldPosition = new THREE.Vector3();
            this.draggedObject.getWorldPosition(worldPosition);
            this.draggedObject.userData.dragOffset.copy(worldPosition).sub(intersects[0].point);
            
            // Change cursor
            this.renderer.domElement.style.cursor = 'grabbing';
        }
    }
    
    onPointerMove(event) {
        if (!this.draggedObject || this.isVRMode) return;
        
        event.preventDefault();
        const clientX = event.touches ? event.touches[0].clientX : event.clientX;
        const clientY = event.touches ? event.touches[0].clientY : event.clientY;
        
        this.mouse.x = (clientX / window.innerWidth) * 2 - 1;
        this.mouse.y = -(clientY / window.innerHeight) * 2 + 1;
        
        // Raycast to ground plane to get drag position
        this.raycaster.setFromCamera(this.mouse, this.camera);
        this.raycaster.ray.intersectPlane(this.intersectionPlane, this.intersectionPoint);
        
        if (this.intersectionPoint) {
            // Update cherry position
            this.draggedObject.position.x = this.intersectionPoint.x;
            this.draggedObject.position.z = this.intersectionPoint.z;
            // Keep cherry above ground
            this.draggedObject.position.y = Math.max(
                this.draggedObject.userData.size + 0.1,
                this.draggedObject.position.y
            );
        }
    }
    
    onPointerUp(event) {
        if (this.draggedObject) {
            this.draggedObject.userData.isDragged = false;
            this.draggedObject = null;
            this.renderer.domElement.style.cursor = 'default';
        }
    }
    
    onPointerClick(event) {
        if (this.draggedObject) return; // Don't push if we just dragged
        
        const clientX = event.touches ? event.touches[0].clientX : event.clientX;
        const clientY = event.touches ? event.touches[0].clientY : event.clientY;
        
        this.mouse.x = (clientX / window.innerWidth) * 2 - 1;
        this.mouse.y = -(clientY / window.innerHeight) * 2 + 1;
        
        this.raycaster.setFromCamera(this.mouse, this.camera);
        const intersects = this.raycaster.intersectObjects(this.objects);
        
        if (intersects.length > 0) {
            const cherry = intersects[0].object.parent; // Get the cherry group
            
            // Calculate push direction from camera to cherry
            const pushDirection = new THREE.Vector3();
            cherry.getWorldPosition(pushDirection);
            pushDirection.sub(this.camera.position).normalize();
            
            // Apply push force
            const pushStrength = 0.3;
            cherry.userData.velocity.add(
                pushDirection.multiplyScalar(pushStrength)
            );
            
            // Add slight upward force
            cherry.userData.velocity.y += 0.1;
        }
    }
    
    animate() {
        this.animationId = requestAnimationFrame(() => this.animate());
        
        // Update controls
        if (this.controls && !this.isVRMode) {
            this.controls.update();
        }
        
        // Update cherries physics
        this.objects.forEach(cherry => {
            if (!cherry.userData.isDragged) {
                // Apply gravity
                cherry.userData.velocity.y -= cherry.userData.gravity;
                
                // Apply friction
                cherry.userData.velocity.multiplyScalar(cherry.userData.friction);
                
                // Update position
                cherry.position.add(cherry.userData.velocity);
                
                // Ground collision
                const groundY = cherry.userData.size;
                if (cherry.position.y < groundY) {
                    cherry.position.y = groundY;
                    if (cherry.userData.velocity.y < 0) {
                        cherry.userData.velocity.y *= -cherry.userData.bounce;
                        // Reduce bounce on each collision
                        cherry.userData.velocity.multiplyScalar(0.8);
                    }
                }
                
                // Boundary constraints (keep cherries in bounds)
                const maxDistance = 15;
                const distance = Math.sqrt(
                    cherry.position.x * cherry.position.x + 
                    cherry.position.z * cherry.position.z
                );
                if (distance > maxDistance) {
                    const angle = Math.atan2(cherry.position.z, cherry.position.x);
                    cherry.position.x = Math.cos(angle) * maxDistance;
                    cherry.position.z = Math.sin(angle) * maxDistance;
                    // Reverse velocity
                    cherry.userData.velocity.x *= -0.5;
                    cherry.userData.velocity.z *= -0.5;
                }
                
                // Slow rotation when moving
                if (cherry.userData.velocity.length() > 0.01) {
                    cherry.rotation.x += cherry.userData.velocity.z * 0.1;
                    cherry.rotation.z += cherry.userData.velocity.x * 0.1;
                }
            }
        });
        
        // Rotate particles (cherry blossom petals)
        if (this.particles) {
            this.particles.rotation.y += 0.0005;
            // Make petals fall slowly
            const positions = this.particles.geometry.attributes.position.array;
            for (let i = 1; i < positions.length; i += 3) {
                positions[i] -= 0.01;
                if (positions[i] < -5) {
                    positions[i] = 20;
                }
            }
            this.particles.geometry.attributes.position.needsUpdate = true;
        }
        
        // Render scene
        this.renderer.render(this.scene, this.camera);
    }
    
    onEnterVR() {
        this.camera.position.set(0, 1.6, 0);
    }
    
    onExitVR() {
        this.camera.position.set(0, 1.6, 5);
    }
    
    onWindowResize() {
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(window.innerWidth, window.innerHeight);
    }
}

// Initialize VR experiment when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    // Always initialize the experiment - desktop mode works regardless of WebXR
    const experiment = new VRExperiment();
    
    // Check for WebXR support and update UI accordingly
    if (navigator.xr) {
        navigator.xr.isSessionSupported('immersive-vr').then((supported) => {
            if (supported) {
                // WebXR is supported - update info message
                const info = document.getElementById('info');
                info.innerHTML = 
                    '<h1>Cherry VR Experiment</h1><p>Click "Enter VR" to start the VR experience</p><p class="warning">Desktop mode: Drag cherries to move, click to push them</p>';
            } else {
                // WebXR not supported but scene still works
                const info = document.getElementById('info');
                info.innerHTML = 
                    '<h1>Cherry VR Experiment</h1><p>Drag cherries to move, click to push them</p>';
            }
        }).catch(() => {
            // Error checking WebXR - still show desktop mode
            const info = document.getElementById('info');
            info.innerHTML = 
                '<h1>Cherry VR Experiment</h1><p>Drag cherries to move, click to push them</p>';
        });
    } else {
        // No WebXR API available - show desktop mode message
        const info = document.getElementById('info');
        info.innerHTML = 
            '<h1>Cherry VR Experiment</h1><p>Drag cherries to move, click to push them</p>';
    }
});

