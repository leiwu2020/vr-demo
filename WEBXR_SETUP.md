# WebXR Browser Setup Guide

**Important**: WebXR does NOT require any plugins. It's a built-in browser feature that needs to be enabled.

## Supported Browsers

### ✅ Fully Supported (Recommended)
- **Google Chrome** (version 79+) - Desktop & Android
- **Microsoft Edge** (version 79+) - Desktop & Android  
- **Opera** (version 66+) - Desktop & Mobile

### ⚠️ Partial Support
- **Firefox** - Requires experimental features enabled
- **Samsung Internet** (version 12+) - Mobile only

### ❌ Not Supported
- **Safari** - No WebXR support (including iOS Safari)
- **Internet Explorer** - Not supported

## How to Enable WebXR

### Chrome / Edge (Recommended)

**Good News**: WebXR is **enabled by default** in Chrome 79+ (released 2019) and Edge 79+. You don't need to enable any flags!

1. **Verify your browser version**:
   - Chrome: Menu → Help → About Google Chrome
   - Edge: Menu → Help and feedback → About Microsoft Edge
   - Make sure you're on version 79 or higher

2. **If WebXR flags don't appear**:
   - This is **normal** - WebXR is already enabled by default
   - Flags may only appear if you need experimental features
   - Try searching for "WebXR" or "VR" in flags - if nothing appears, WebXR is already active

3. **For VR Headsets on Windows**:
   - Install OpenXR runtime for your headset:
     - **Oculus**: Install Oculus software (includes OpenXR)
     - **SteamVR**: Install SteamVR (includes OpenXR)
     - **Windows Mixed Reality**: Built into Windows 10/11
   - **Important**: WebXR will only work if a VR headset is connected and detected

### Firefox

1. **Enable WebXR**:
   - Open `about:config` in Firefox
   - Search for `dom.vr.webxr.enabled`
   - Set it to `true`
   - Search for `dom.vr.webxr.oculus.enabled` (for Oculus)
   - Set it to `true` if you have an Oculus headset
   - Restart Firefox

2. **Note**: Firefox WebXR support is experimental and may be less stable

## Testing WebXR Support

1. **Make sure you're accessing the demo via**:
   - `http://localhost:8000` (local)
   - `http://[network-ip]:8000` (network)
   - **NOT** `file://` protocol (WebXR won't work with file://)

2. **Test WebXR API availability**:
   - Open browser console (F12 or Right-click → Inspect → Console)
   - Type: `navigator.xr`
   - Should return an object (like `XRSystem {}`), not `undefined`
   - If it returns `undefined`, WebXR is not available

3. **Check VR headset support**:
   - In console, type: `navigator.xr.isSessionSupported('immersive-vr')`
   - This returns a Promise - click the result to see the value
   - `true` = VR headset detected and ready
   - `false` = WebXR works but no VR headset connected

4. **What to expect**:
   - **With VR headset**: "Enter VR" button will be active
   - **Without VR headset**: Button may be disabled, but desktop mode works perfectly
   - **Desktop mode always works** - you can drag and push cherries without VR!

## Common Issues

### "WebXR not available" or "WebXR VR mode not available"
- **This is normal if you don't have a VR headset!**
- WebXR API is available, but VR mode requires a connected headset
- **Desktop mode works perfectly** - you can still drag and push cherries
- To test VR: Connect a VR headset (Oculus, HTC Vive, etc.)

### "Can't find WebXR in chrome://flags/"
- **This is normal!** WebXR is enabled by default in Chrome 79+
- You don't need to enable any flags
- If you can't find WebXR flags, it means WebXR is already active

### "VR headset not detected"
- **Windows**: Install OpenXR runtime for your headset
  - **Oculus**: Install Oculus software (includes OpenXR)
  - **SteamVR**: Install SteamVR (includes OpenXR)
  - **Windows Mixed Reality**: Built into Windows 10/11
- **Oculus Quest**: Enable Developer Mode, connect via USB, or use Quest Link
- **SteamVR**: Make sure SteamVR is running
- Check that your headset is powered on and connected

### Desktop Mode Works, But VR Button is Disabled
- **This is normal!** The VR button is disabled when no headset is detected
- Desktop mode (drag cherries, push them, orbit camera) works without VR
- To enable VR button: Connect a compatible VR headset

## Quick Test (No Flags Needed!)

1. Open Chrome or Edge (version 79+)
2. Access `http://localhost:8000` (make sure server is running)
3. Open browser console (F12) and type: `navigator.xr`
4. If you see an object (not `undefined`), WebXR is working!
5. **Note**: VR mode requires a connected VR headset
6. **Desktop mode works without VR** - try dragging and pushing cherries!

## No VR Headset?

**No problem!** The demo works perfectly in desktop mode:
- Use mouse to drag and orbit around the scene
- Scroll to zoom in/out
- Click on floating shapes to interact
- All animations and effects work without VR

VR mode is optional - the 3D scene is fully interactive in desktop mode.

