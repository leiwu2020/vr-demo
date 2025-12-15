# Virtual Reality Experiment Demo

A modern WebXR-based virtual reality experiment built with JavaScript and CSS.

## Features

- **WebXR Support**: Compatible with VR headsets (Oculus Quest, HTC Vive, etc.)
- **Interactive 3D Scene**: Floating geometric shapes with animations
- **Particle System**: Dynamic particle effects
- **Responsive Design**: Works on desktop and mobile devices
- **Modern UI**: Beautiful gradient design with smooth animations

## Requirements

- A modern web browser with WebXR support (Chrome, Edge, Firefox)
- For VR mode: A compatible VR headset
- A local web server (required for WebXR to work)

## Setup

1. **Start the web server** (required for WebXR):

   **Recommended - Using the included server script:**
   ```bash
   python3 server.py
   ```
   This will:
   - Start the server on port 8000
   - Display both localhost and network IP addresses
   - Automatically open your browser
   - Allow access from other machines on your local network

   **Alternative methods:**
   
   Using Python 3 directly:
   ```bash
   python3 -m http.server 8000 --bind 0.0.0.0
   ```

   Using Node.js (http-server):
   ```bash
   npx http-server -p 8000 -a 0.0.0.0
   ```

2. **Access the demo**:
   - **Local access**: Navigate to `http://localhost:8000` 
   - **Network access**: Other machines on your network can access `http://[YOUR_IP]:8000`
     - The server will display your network IP when it starts
     - Example: `http://192.168.1.100:8000`

3. **Enter VR mode**:
   - Click the "Enter VR" button
   - Put on your VR headset
   - Use controllers to interact with the scene

## Desktop Mode

Even without a VR headset, you can:
- View the 3D scene in your browser
- Use mouse/touch to orbit around the scene
- Click on objects to interact with them
- Experience the animations and particle effects

## Technologies Used

- **Three.js**: 3D graphics library
- **WebXR API**: Virtual reality support
- **CSS3**: Modern styling and animations
- **JavaScript ES6+**: Modern JavaScript features

## Browser Compatibility

- Chrome/Edge (recommended for WebXR)
- Firefox (with WebXR support)
- Safari (limited WebXR support)

## Network Access

The server is configured to accept connections from other machines on your local network:
- Make sure your firewall allows incoming connections on port 8000
- Other devices (phones, tablets, VR headsets) can access the demo using your machine's IP address
- The server displays the network IP address when it starts

## WebXR Browser Setup

**No plugins required!** WebXR is a built-in browser feature.

**Important**: WebXR is **enabled by default** in Chrome 79+ and Edge 79+. You don't need to enable any flags!

For detailed instructions, see **[WEBXR_SETUP.md](WEBXR_SETUP.md)**

### Quick Setup:
1. Use **Chrome** or **Edge** (version 79+)
2. **No flags needed** - WebXR is already enabled!
3. Access the demo via `http://localhost:8000`
4. **Test WebXR**: Visit `http://localhost:8000/test-webxr.html` to check WebXR status

### Note:
- **Desktop mode works without VR** - you can drag and push cherries right away!
- **VR mode requires a connected VR headset** - if you don't have one, desktop mode is fully functional

## Notes

- WebXR requires HTTPS or localhost/network IP to function (not `file://`)
- Some browsers may require enabling WebXR flags (see WEBXR_SETUP.md)
- VR controllers can be used to interact with objects in VR mode
- For network access, ensure devices are on the same local network
- **Desktop mode works without WebXR** - no VR headset needed to explore the scene!

