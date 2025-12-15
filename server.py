#!/usr/bin/env python3
"""
Simple HTTP server for running the VR demo.
WebXR requires HTTPS or localhost to work properly.
"""

import http.server
import socketserver
import webbrowser
import os
import sys
import socket

PORT = 8000

def get_local_ip():
    """Get the local IP address of this machine."""
    try:
        # Connect to a remote address to determine local IP
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        # Doesn't actually connect, just determines the local IP
        s.connect(("8.8.8.8", 80))
        ip = s.getsockname()[0]
        s.close()
        return ip
    except Exception:
        # Fallback: try to get hostname IP
        try:
            hostname = socket.gethostname()
            ip = socket.gethostbyname(hostname)
            if ip.startswith("127."):
                return None
            return ip
        except Exception:
            return None

class MyHTTPRequestHandler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        # Add CORS headers for WebXR
        self.send_header('Cross-Origin-Opener-Policy', 'same-origin')
        self.send_header('Cross-Origin-Embedder-Policy', 'require-corp')
        super().end_headers()

def main():
    # Change to the directory where the script is located
    os.chdir(os.path.dirname(os.path.abspath(__file__)))
    
    Handler = MyHTTPRequestHandler
    
    try:
        # Bind to 0.0.0.0 to listen on all network interfaces
        with socketserver.TCPServer(("0.0.0.0", PORT), Handler) as httpd:
            local_ip = get_local_ip()
            
            print("=" * 60)
            print("VR Demo Server Started")
            print("=" * 60)
            print(f"\nLocal access:    http://localhost:{PORT}/")
            if local_ip:
                print(f"Network access:  http://{local_ip}:{PORT}/")
                print(f"\nOther machines on your network can access:")
                print(f"  http://{local_ip}:{PORT}/")
            else:
                print("Network access:  (Could not determine IP address)")
            print("\nPress Ctrl+C to stop the server")
            print("=" * 60)
            print("\nOpening browser...")
            
            # Try to open browser automatically
            try:
                webbrowser.open(f'http://localhost:{PORT}')
            except:
                pass
            
            httpd.serve_forever()
    except KeyboardInterrupt:
        print("\n\nServer stopped.")
        sys.exit(0)
    except OSError as e:
        if e.errno == 48:  # Address already in use
            print(f"Error: Port {PORT} is already in use.")
            print(f"Try a different port or stop the process using port {PORT}")
        else:
            print(f"Error starting server: {e}")
        sys.exit(1)

if __name__ == "__main__":
    main()

